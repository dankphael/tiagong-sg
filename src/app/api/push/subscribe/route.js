import { query } from '@/lib/db';
import { requireAuth, requireActiveAuth } from '@/lib/auth';

const MAX_DEVICES = 10;

function validSubscription(sub) {
  if (!sub || typeof sub !== 'object') return null;
  const { endpoint, keys } = sub;
  if (typeof endpoint !== 'string' || endpoint.length > 1000) return null;
  try { if (new URL(endpoint).protocol !== 'https:') return null; } catch { return null; }
  if (typeof keys?.p256dh !== 'string' || typeof keys?.auth !== 'string') return null;
  if (keys.p256dh.length > 200 || keys.auth.length > 100) return null;
  return { endpoint, p256dh: keys.p256dh, auth: keys.auth };
}

// POST { subscription } — this device wants notifications for the signed-in
// member. If the device was registered to someone else, it moves to them.
export async function POST(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { subscription } = await req.json();
    const sub = validSubscription(subscription);
    if (!sub) return Response.json({ error: 'Invalid subscription' }, { status: 400 });
    const userAgent = (req.headers.get('user-agent') || '').slice(0, 300);
    await query(
      `INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth, user_agent)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (endpoint) DO UPDATE
         SET user_id = EXCLUDED.user_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, user_agent = EXCLUDED.user_agent`,
      [decoded.userId, sub.endpoint, sub.p256dh, sub.auth, userAgent]
    );
    // Keep the newest few devices per member.
    await query(
      `DELETE FROM push_subscriptions WHERE user_id = $1 AND id NOT IN (
         SELECT id FROM push_subscriptions WHERE user_id = $1 ORDER BY id DESC LIMIT ${MAX_DEVICES})`,
      [decoded.userId]
    );
    return Response.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error('Error saving push subscription:', err);
    return Response.json({ error: 'Failed to save subscription' }, { status: 500 });
  }
}

// DELETE { endpoint } — stop notifications on this device.
export async function DELETE(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { endpoint } = await req.json();
    if (typeof endpoint !== 'string') return Response.json({ error: 'endpoint is required' }, { status: 400 });
    await query(`DELETE FROM push_subscriptions WHERE endpoint = $1 AND user_id = $2`, [endpoint, decoded.userId]);
    return Response.json({ ok: true });
  } catch (err) {
    console.error('Error removing push subscription:', err);
    return Response.json({ error: 'Failed to remove subscription' }, { status: 500 });
  }
}
