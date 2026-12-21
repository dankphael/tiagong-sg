import { query } from '@/lib/db';
import { requireAuth, requireActiveAuth } from '@/lib/auth';

// GET → { accepted: boolean }. POST → records that the member agreed to the
// community guidelines and safety reminder (asked once, before their first
// comment, contribution, connection request or message).
export async function GET(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { rows } = await query(`SELECT guidelines_accepted_at FROM users WHERE id = $1`, [decoded.userId]);
    return Response.json({ accepted: !!rows[0]?.guidelines_accepted_at });
  } catch (err) {
    console.error('Error reading guidelines status:', err);
    return Response.json({ error: 'Failed to check' }, { status: 500 });
  }
}

export async function POST(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    await query(
      `UPDATE users SET guidelines_accepted_at = COALESCE(guidelines_accepted_at, CURRENT_TIMESTAMP) WHERE id = $1`,
      [decoded.userId]
    );
    return Response.json({ accepted: true });
  } catch (err) {
    console.error('Error saving guidelines agreement:', err);
    return Response.json({ error: 'Failed to save' }, { status: 500 });
  }
}
