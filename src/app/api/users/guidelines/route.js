import { query } from '@/lib/db';
import { requireAuth, requireActiveAuth } from '@/lib/auth';
import { TERMS_VERSION } from '@/lib/terms';

// GET → { accepted: boolean, version }. POST → records that the member
// agreed to the community guidelines, safety reminder and the current terms
// of use (asked before their first comment, contribution, connection
// request or message, and again whenever TERMS_VERSION changes).
export async function GET(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { rows } = await query(`SELECT terms_version FROM users WHERE id = $1`, [decoded.userId]);
    return Response.json({ accepted: rows[0]?.terms_version === TERMS_VERSION, version: TERMS_VERSION });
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
      `UPDATE users
          SET guidelines_accepted_at = COALESCE(guidelines_accepted_at, CURRENT_TIMESTAMP),
              terms_version = $2, terms_accepted_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
      [decoded.userId, TERMS_VERSION]
    );
    return Response.json({ accepted: true, version: TERMS_VERSION });
  } catch (err) {
    console.error('Error saving guidelines agreement:', err);
    return Response.json({ error: 'Failed to save' }, { status: 500 });
  }
}
