import { query, withTransaction } from '@/lib/db';
import { hashToken, validTokenShape } from '@/lib/familyLink';
import { deleteContribution } from '@/lib/deleteContribution';

// DELETE {deleteToken} — public, no sign-in: the speaker deletes one of
// their own recordings. The link alone isn't enough, as anyone it was
// forwarded to has it: each clip has its own secret, given once to the
// phone that sent it (POST ../route.js) and stored here only as a hash.
// Works whatever the clip's status, and after the link has ended.
const HEADERS = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

export async function DELETE(req, { params }) {
  try {
    const { token, cid } = await params;
    const { deleteToken } = await req.json().catch(() => ({}));
    const notFound = () => Response.json({ error: 'Not found' }, { status: 404, headers: HEADERS });
    if (!validTokenShape(token) || !validTokenShape(deleteToken) || !/^\d{1,9}$/.test(cid)) return notFound();
    const found = await query(
      `SELECT c.id FROM contributions c JOIN family_links fl ON fl.id = c.family_link_id
        WHERE c.id = $1 AND fl.token_hash = $2 AND c.payload->>'deleteHash' = $3`,
      [cid, hashToken(token), hashToken(deleteToken)]
    );
    if (!found.rows.length) return notFound();
    await withTransaction(client => deleteContribution(client, found.rows[0].id));
    return Response.json({ deleted: true }, { headers: HEADERS });
  } catch (err) {
    console.error('Error deleting family clip:', err);
    return Response.json({ error: 'Failed to delete' }, { status: 500, headers: HEADERS });
  }
}
