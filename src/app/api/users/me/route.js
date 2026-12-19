import { query, withTransaction } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

// DELETE {confirm: "delete"}: the signed-in member deletes their own account
// and everything in it (Google Play requires this in the app; the web route
// is /delete-account). Plain requireAuth, not requireActiveAuth: a
// deactivated member may still delete their data.
//
// What goes:
// - their published words, corrections, examples and recordings
//   (word_variants rows of their contributions are deleted explicitly,
//   because that link is ON DELETE SET NULL and would otherwise leave them
//   public under their name);
// - then the users row, which cascades to contributions (+ audio clips),
//   connections (+ every message in those chats, for both people),
//   comments, votes, bookmarks, XP history, custodian application and
//   push subscriptions.
// Custodian reviews they made of other people's contributions stay, with
// the reviewer cleared (migration 20261220000000_reviewer_on_delete.sql).
export async function DELETE(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });

  let body = {};
  try { body = await req.json(); } catch { /* no body */ }
  if (body?.confirm !== 'delete') {
    return Response.json({ error: 'Missing confirmation' }, { status: 400 });
  }

  try {
    const me = await query('SELECT id, account_type FROM users WHERE id = $1', [decoded.userId]);
    if (me.rows.length === 0) return Response.json({ deleted: true });
    if (me.rows[0].account_type === 'admin') {
      const admins = await query(`SELECT COUNT(*) AS n FROM users WHERE account_type = 'admin'`);
      if (Number(admins.rows[0].n) <= 1) {
        return Response.json(
          { error: "You're the only admin. Make someone else an admin first." },
          { status: 409 }
        );
      }
    }

    await withTransaction(async (client) => {
      await client.query(
        `DELETE FROM word_variants
          WHERE contribution_id IN (SELECT id FROM contributions WHERE user_id = $1)`,
        [decoded.userId]
      );
      await client.query('DELETE FROM users WHERE id = $1', [decoded.userId]);
    });

    return Response.json({ deleted: true });
  } catch (err) {
    console.error('Account deletion failed:', err);
    return Response.json({ error: 'Could not delete the account. Please try again.' }, { status: 500 });
  }
}
