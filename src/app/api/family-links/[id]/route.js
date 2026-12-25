import { query } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';

// DELETE — the member closes one of their family links. Recordings already
// made stay (the member can delete each one).
export async function DELETE(req, { params }) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { id } = await params;
    const { rowCount } = await query(
      `UPDATE family_links SET closed_at = COALESCE(closed_at, NOW()) WHERE id = $1 AND maker_id = $2`,
      [id, decoded.userId]
    );
    if (!rowCount) return Response.json({ error: 'Link not found' }, { status: 404 });
    return Response.json({ closed: true });
  } catch (err) {
    console.error('Error closing family link:', err);
    return Response.json({ error: 'Failed to close the link' }, { status: 500 });
  }
}
