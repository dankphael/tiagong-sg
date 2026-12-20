import { query } from '@/lib/db';
import { requireAuth, requireActiveAuth } from '@/lib/auth';

// "可以让其他学习的人听到您的声音吗？ / Can learners hear your voice?"
// Asked once on /check (changeable later). GET → { voicePublic: true|false|null }.
// POST {voicePublic: boolean}. Under-18s' recordings stay review-only
// whatever they answer (api/review/answer).
export async function GET(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { rows } = await query(`SELECT voice_public FROM users WHERE id = $1`, [decoded.userId]);
    return Response.json({ voicePublic: rows[0]?.voice_public ?? null });
  } catch (err) {
    console.error('Error reading voice consent:', err);
    return Response.json({ error: 'Failed to load' }, { status: 500 });
  }
}

export async function POST(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const body = await req.json().catch(() => ({}));
    if (typeof body?.voicePublic !== 'boolean') {
      return Response.json({ error: 'voicePublic must be true or false' }, { status: 400 });
    }
    await query(
      `UPDATE users SET voice_public = $1, voice_consent_at = now() WHERE id = $2`,
      [body.voicePublic, decoded.userId]
    );
    return Response.json({ voicePublic: body.voicePublic });
  } catch (err) {
    console.error('Error saving voice consent:', err);
    return Response.json({ error: 'Failed to save' }, { status: 500 });
  }
}
