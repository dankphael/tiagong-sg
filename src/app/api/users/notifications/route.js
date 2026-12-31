import { query } from '@/lib/db';
import { requireAuth, requireActiveAuth } from '@/lib/auth';
import { pushConfigured } from '@/lib/push';

// GET — the member's notification switches, how many devices are set up,
// and whether the site can send notifications at all.
export async function GET(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { rows } = await query(
      `SELECT notify_streak, notify_messages,
              (SELECT COUNT(*)::int FROM push_subscriptions WHERE user_id = users.id)
              + (SELECT COUNT(*)::int FROM expo_push_tokens WHERE user_id = users.id) AS devices
         FROM users WHERE id = $1`,
      [decoded.userId]
    );
    if (!rows.length) return Response.json({ error: 'Not found' }, { status: 404 });
    const r = rows[0];
    return Response.json({ streak: r.notify_streak, messages: r.notify_messages, devices: r.devices, available: pushConfigured() });
  } catch (err) {
    console.error('Error reading notification settings:', err);
    return Response.json({ error: 'Failed to load settings' }, { status: 500 });
  }
}

// PATCH { streak?, messages? } — flip either switch.
export async function PATCH(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const body = await req.json();
    const streak = typeof body.streak === 'boolean' ? body.streak : null;
    const messages = typeof body.messages === 'boolean' ? body.messages : null;
    if (streak === null && messages === null) return Response.json({ error: 'Nothing to change' }, { status: 400 });
    const { rows } = await query(
      `UPDATE users SET notify_streak = COALESCE($2, notify_streak), notify_messages = COALESCE($3, notify_messages)
        WHERE id = $1 RETURNING notify_streak, notify_messages`,
      [decoded.userId, streak, messages]
    );
    return Response.json({ streak: rows[0].notify_streak, messages: rows[0].notify_messages });
  } catch (err) {
    console.error('Error saving notification settings:', err);
    return Response.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}
