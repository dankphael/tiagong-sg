import { query, withTransaction } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';
import { deleteContribution } from '@/lib/deleteContribution';

// DELETE — a member deletes one of their own contributions, whatever its
// status (held for review, checking only, public, or turned down): its
// public variant, its audio and the contribution itself go, and any XP it
// earned is taken back. Used for family-link recordings (the member who
// made the link owns them) and the member's own recordings.
export async function DELETE(req, { params }) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { id } = await params;
    const owned = await query(`SELECT id FROM contributions WHERE id = $1 AND user_id = $2`, [id, decoded.userId]);
    if (!owned.rows.length) return Response.json({ error: 'Not found' }, { status: 404 });
    await withTransaction(client => deleteContribution(client, owned.rows[0].id));
    return Response.json({ deleted: true });
  } catch (err) {
    console.error('Error deleting contribution:', err);
    return Response.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
