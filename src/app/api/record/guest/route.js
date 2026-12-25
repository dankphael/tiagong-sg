import { withTransaction } from '@/lib/db';
import { hashToken, validTokenShape } from '@/lib/familyLink';

// DELETE {code}: a guest deletes every recording from their visit with the
// visit's delete code, whatever each one's status. For one recording, see
// ./[cid].
export async function DELETE(req) {
  try {
    const { code } = await req.json().catch(() => ({}));
    if (!validTokenShape(code)) return Response.json({ error: 'Not found' }, { status: 404 });
    const deleted = await withTransaction(async (client) => {
      const { rows } = await client.query(
        `SELECT id FROM contributions
          WHERE user_id IS NULL AND payload->>'source' = 'guest' AND payload->>'deleteHash' = $1 FOR UPDATE`,
        [hashToken(code)]
      );
      const ids = rows.map(r => r.id);
      if (!ids.length) return 0;
      await client.query(`DELETE FROM word_variants WHERE contribution_id = ANY($1::int[])`, [ids]);
      await client.query(`DELETE FROM audio_clips WHERE contribution_id = ANY($1::int[])`, [ids]);
      await client.query(`DELETE FROM contributions WHERE id = ANY($1::int[])`, [ids]);
      return ids.length;
    });
    if (!deleted) return Response.json({ error: 'Not found' }, { status: 404 });
    return Response.json({ deleted });
  } catch (err) {
    console.error('Error deleting guest recordings:', err);
    return Response.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
