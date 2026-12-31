// Server side of push notifications. Needs three environment variables
// (Vercel → Settings → Environment Variables):
//   NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY  (a pair, from
//     `npx web-push generate-vapid-keys`; never change once members subscribe)
//   VAPID_SUBJECT  (optional; defaults to the site's URL)
// Without the keys everything here quietly does nothing, so the site works
// the same as before.
import { setVapidDetails, sendNotification } from "web-push";
import { query } from "@/lib/db";

let configured = null;
export function pushConfigured() {
  if (configured !== null) return configured;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return (configured = false);
  try {
    setVapidDetails(process.env.VAPID_SUBJECT || process.env.NEXT_PUBLIC_SITE_URL || "https://tiagongsg.com", pub, priv);
    configured = true;
  } catch (err) {
    console.error("Push keys are set but invalid:", err.message);
    configured = false;
  }
  return configured;
}

// kind: "streak" | "message" — checked against the member's own switches.
// payload: { title, body, url, tag }. Returns how many devices it reached
// (across both Web Push subscriptions and native Expo push tokens).
export async function sendToUser(userId, kind, payload, { ttl = 60 * 60 * 6, urgency = "normal" } = {}) {
  const column = kind === "streak" ? "notify_streak" : "notify_messages";
  let sent = 0;

  // 1. Web Push (if VAPID keys are configured)
  if (pushConfigured()) {
    const { rows } = await query(
      `SELECT ps.id, ps.endpoint, ps.p256dh, ps.auth
         FROM push_subscriptions ps JOIN users u ON u.id = ps.user_id
        WHERE ps.user_id = $1 AND u.${column} AND NOT COALESCE(u.deactivated, false)`,
      [userId]
    );
    const body = JSON.stringify(payload);
    await Promise.all(rows.map(async row => {
      try {
        await sendNotification(
          { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
          body,
          { TTL: ttl, urgency }
        );
        sent++;
        await query(`UPDATE push_subscriptions SET last_success_at = now() WHERE id = $1`, [row.id]);
      } catch (err) {
        // 404/410: the device unsubscribed or the app was removed. Forget it.
        if (err?.statusCode === 404 || err?.statusCode === 410) {
          await query(`DELETE FROM push_subscriptions WHERE id = $1`, [row.id]).catch(() => {});
        } else {
          console.error("Push send failed", { status: err?.statusCode, message: err?.message });
        }
      }
    }));
  }

  // 2. Native iOS / Android via Expo Push Service (APNs & FCM)
  try {
    const { rows: expoRows } = await query(
      `SELECT ep.id, ep.token
         FROM expo_push_tokens ep JOIN users u ON u.id = ep.user_id
        WHERE ep.user_id = $1 AND u.${column} AND NOT COALESCE(u.deactivated, false)`,
      [userId]
    );
    if (expoRows.length > 0) {
      const messages = expoRows.map(row => ({
        to: row.token,
        sound: "default",
        title: payload.title,
        body: payload.body,
        data: { url: payload.url || "/", tag: payload.tag || kind },
        ttl,
        priority: urgency === "high" ? "high" : "default",
      }));
      const res = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "Accept-Encoding": "gzip, deflate",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(messages),
      });
      if (res.ok) {
        const json = await res.json();
        const tickets = Array.isArray(json?.data) ? json.data : [];
        await Promise.all(tickets.map(async (ticket, idx) => {
          const row = expoRows[idx];
          if (!row) return;
          if (ticket.status === "ok") {
            sent++;
            await query(`UPDATE expo_push_tokens SET last_success_at = now() WHERE id = $1`, [row.id]).catch(() => {});
          } else if (ticket.details?.error === "DeviceNotRegistered") {
            await query(`DELETE FROM expo_push_tokens WHERE id = $1`, [row.id]).catch(() => {});
          }
        }));
      }
    }
  } catch (err) {
    console.error("Expo push send failed:", err?.message);
  }

  return sent;
}
