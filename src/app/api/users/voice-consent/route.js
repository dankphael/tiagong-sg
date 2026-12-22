import { query, withTransaction } from '@/lib/db';
import { requireAuth, requireActiveAuth } from '@/lib/auth';
import { hideRecordings } from '@/lib/hideRecordings';
import { VOICE_COLUMNS, voicePrivateBecause } from '@/lib/voice';

// "可以让大家听到您的声音吗？ / Can everyone hear your voice?"
// Asked once on /check, changed in Profile. No also hides the member's
// recordings that are already public. GET → { voicePublic: true|false|null }.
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
    const { rows } = await withTransaction(async (client) => {
      const saved = await client.query(
        `UPDATE users SET voice_public = $1, voice_consent_at = now() WHERE id = $2 RETURNING ${VOICE_COLUMNS}`,
        [body.voicePublic, decoded.userId]
      );
      if (!body.voicePublic) await hideRecordings(client, decoded.userId);
      return saved;
    });
    return Response.json({ voicePublic: body.voicePublic, voicePrivate: voicePrivateBecause(rows[0]) });
  } catch (err) {
    console.error('Error saving voice consent:', err);
    return Response.json({ error: 'Failed to save' }, { status: 500 });
  }
}
