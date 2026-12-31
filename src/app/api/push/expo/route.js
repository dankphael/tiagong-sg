import { query } from '@/lib/db';
import { requireAuth, requireActiveAuth } from '@/lib/auth';

const MAX_DEVICES = 10;
const EXPO_TOKEN_RE = /^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]{10,120}\]$/;

// POST { token, platform?, deviceName? } — register a native iOS/Android Expo
// Push Token for the signed-in member.
export async function POST(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { token, platform, deviceName } = await req.json();
    if (typeof token !== 'string' || !EXPO_TOKEN_RE.test(token.trim())) {
      return Response.json({ error: 'Invalid Expo push token' }, { status: 400 });
    }
    const cleanToken = token.trim();
    const cleanPlatform = typeof platform === 'string' ? platform.slice(0, 20) : null;
    const cleanDevice = typeof deviceName === 'string' ? deviceName.slice(0, 200) : null;

    await query(
      `INSERT INTO expo_push_tokens (user_id, token, platform, device_name)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (token) DO UPDATE
         SET user_id = EXCLUDED.user_id,
             platform = COALESCE(EXCLUDED.platform, expo_push_tokens.platform),
             device_name = COALESCE(EXCLUDED.device_name, expo_push_tokens.device_name)`,
      [decoded.userId, cleanToken, cleanPlatform, cleanDevice]
    );

    await query(
      `DELETE FROM expo_push_tokens WHERE user_id = $1 AND id NOT IN (
         SELECT id FROM expo_push_tokens WHERE user_id = $1 ORDER BY id DESC LIMIT ${MAX_DEVICES})`,
      [decoded.userId]
    );
    return Response.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error('Error saving Expo push token:', err);
    return Response.json({ error: 'Failed to save push token' }, { status: 500 });
  }
}

// DELETE { token } — unregister a native device token (e.g. on sign-out).
export async function DELETE(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { token } = await req.json();
    if (typeof token !== 'string') {
      return Response.json({ error: 'token is required' }, { status: 400 });
    }
    await query(`DELETE FROM expo_push_tokens WHERE token = $1 AND user_id = $2`, [token.trim(), decoded.userId]);
    return Response.json({ ok: true });
  } catch (err) {
    console.error('Error removing Expo push token:', err);
    return Response.json({ error: 'Failed to remove push token' }, { status: 500 });
  }
}
