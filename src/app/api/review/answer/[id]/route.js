import { query, withTransaction } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';
import { clawbackXp } from '@/lib/contribXp';
import { UNDO_WINDOW_MS } from '@/lib/review';

// DELETE — "上一个 Back": the checker undoes their own answer within 30
// minutes. Its recording (if any) goes too, and the XP comes back off.
export async function DELETE(req, { params }) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const { id } = await params;
    const found = await query(
      `SELECT id, reviewer_id, recording_id, created_at FROM entry_reviews WHERE id = $1`,
      [id]
    );
    const review = found.rows[0];
    if (!review || review.reviewer_id !== decoded.userId) {
      return Response.json({ error: 'Not found' }, { status: 404 });
    }
    if (Date.now() - new Date(review.created_at).getTime() > UNDO_WINDOW_MS) {
      return Response.json({ error: 'That answer is too old to undo' }, { status: 409 });
    }

    await withTransaction(async (client) => {
      if (review.recording_id) {
        await clawbackXp(client, review.recording_id);
        await client.query(`DELETE FROM word_variants WHERE contribution_id = $1`, [review.recording_id]);
        await client.query(`DELETE FROM audio_clips WHERE contribution_id = $1`, [review.recording_id]);
        await client.query(`DELETE FROM contributions WHERE id = $1 AND user_id = $2`, [review.recording_id, decoded.userId]);
      }
      await client.query(`DELETE FROM entry_reviews WHERE id = $1`, [review.id]);
      // What this check really paid, in case the amount has changed since.
      const paid = (await client.query(`SELECT COALESCE(SUM(amount), 0)::int AS n FROM xp_events WHERE user_id = $1 AND source = $2`, [decoded.userId, `review:${review.id}`])).rows[0].n;
      await client.query(`UPDATE users SET xp = GREATEST(0, xp - $1) WHERE id = $2`, [paid, decoded.userId]);
      await client.query(`INSERT INTO xp_events (user_id, amount, source) VALUES ($1, $2, $3)`, [decoded.userId, -paid, `review_undo:${review.id}`]);
    });
    return Response.json({ undone: true });
  } catch (err) {
    console.error('Error undoing a check:', err);
    return Response.json({ error: "Couldn't undo that" }, { status: 500 });
  }
}
