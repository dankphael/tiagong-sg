import { query } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';
import { ageFromBirth, validBirth, MIN_ACCOUNT_AGE } from '@/lib/age';
import { VOICE_COLUMNS, voicePrivateBecause } from '@/lib/voice';

// POST {birthYear, birthMonth}: a member who signed up before the age
// screen answers it once. Under 13 isn't saved (we keep nothing more about
// them); the client signs them out, and the owner follows up by email.
export async function POST(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });

  const { birthYear, birthMonth } = await req.json().catch(() => ({}));
  if (!validBirth(birthYear, birthMonth)) {
    return Response.json({ error: 'Please pick a month and year' }, { status: 400 });
  }
  if (ageFromBirth(birthYear, birthMonth) < MIN_ACCOUNT_AGE) {
    console.warn(`Member ${decoded.userId} answered under ${MIN_ACCOUNT_AGE} on the age screen`);
    return Response.json({ error: 'too_young' }, { status: 403 });
  }
  await query(
    `UPDATE users SET birth_year = $1, birth_month = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND birth_year IS NULL`,
    [Number(birthYear), Number(birthMonth), decoded.userId]
  );
  const me = (await query(`SELECT ${VOICE_COLUMNS} FROM users WHERE id = $1`, [decoded.userId])).rows[0];
  return Response.json({ ok: true, voicePrivate: voicePrivateBecause(me) });
}
