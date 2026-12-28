import { query, withTransaction } from '@/lib/db';
import { createHash } from 'node:crypto';

// DELETE {token} — a guest deletes their own "Record 1 word" clip with the
// one-time token their phone kept. Works whatever its status: the public
// variant, the audio and the clip all go.
export async function DELETE(req, { params }) {
  try {
    const { cid } = await params;
    const { token } = await req.json().catch(() => ({}));
    if (typeof token !== 'string' || token.length < 16) return Response.json({ error: 'Not found' }, { status: 404 });
    const hash = createHash('sha256').update(token).digest('hex');
    const found = await query(
      `SELECT id FROM contributions WHERE id = $1 AND user_id IS NULL AND payload->>'source' = 'guest' AND payload->>'deleteHash' = $2`,
      [cid, hash]
    );
    if (!found.rows.length) return Response.json({ error: 'Not found' }, { status: 404 });
    await withTransaction(async (client) => {
      await client.query(`DELETE FROM word_variants WHERE contribution_id = $1`, [cid]);
      await client.query(`DELETE FROM audio_clips WHERE contribution_id = $1`, [cid]);
      await client.query(`DELETE FROM contributions WHERE id = $1`, [cid]);
    });
    return Response.json({ deleted: true });
  } catch (err) {
    console.error('Error deleting guest recording:', err);
    return Response.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
