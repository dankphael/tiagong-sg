import { query, withTransaction } from '@/lib/db';
import { requireAdmin } from '@/lib/adminAuth';
import { clawbackXp } from '@/lib/contribXp';

// GET — for a chat report, the chat's latest 100 messages with ids, so the
// admin can pick one to remove. Other report types return no messages.
export async function GET(req, { params }) {
  const { error, status } = await requireAdmin(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { id } = await params;
    const found = await query(`SELECT target_type, target_id FROM reports WHERE id = $1`, [id]);
    const report = found.rows[0];
    if (!report) return Response.json({ error: 'Report not found' }, { status: 404 });
    if (report.target_type !== 'chat') return Response.json({ messages: [] });
    const { rows } = await query(
      `SELECT m.id, m.sender_id, m.type, m.body, m.metadata, m.created_at, m.removed_at, u.first_name, u.last_name
         FROM messages m JOIN users u ON u.id = m.sender_id
        WHERE m.connection_id = $1 ORDER BY m.id DESC LIMIT 100`,
      [report.target_id]
    );
    return Response.json({
      messages: rows.reverse().map(m => ({
        id: m.id,
        senderId: m.sender_id,
        senderName: [m.first_name, m.last_name].filter(Boolean).join(' '),
        type: m.type,
        body: m.body,
        metadata: m.metadata,
        createdAt: m.created_at,
        removed: !!m.removed_at,
      })),
    });
  } catch (err) {
    console.error('Error loading reported chat:', err);
    return Response.json({ error: 'Failed to load the chat' }, { status: 500 });
  }
}

// PATCH {action, messageId?} — an admin resolves a report.
// - dismiss: nothing wrong; the report is closed.
// - remove: takes the reported content down. A comment is hidden (same soft
//   delete as the author's own Delete); a contribution is removed the same
//   way a custodian's Remove does it (variant deleted, contribution marked
//   'removed' so its audio stops being served, XP taken back); in a chat, the
//   one message `messageId` shows as "Message removed". Other open reports
//   on the same item close with it.
// - deactivate: the reported member can no longer sign in or post (the
//   existing admin deactivate). Reversible from the Users tab.
export async function PATCH(req, { params }) {
  const { error, status, decoded } = await requireAdmin(req);
  if (error) return Response.json({ error }, { status });

  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const action = body?.action;
    if (!['dismiss', 'remove', 'deactivate'].includes(action)) {
      return Response.json({ error: 'Invalid action' }, { status: 400 });
    }

    const found = await query(`SELECT * FROM reports WHERE id = $1`, [id]);
    const report = found.rows[0];
    if (!report) return Response.json({ error: 'Report not found' }, { status: 404 });

    if (action === 'dismiss') {
      await query(
        `UPDATE reports SET status = 'dismissed', resolved_by = $1, resolved_at = CURRENT_TIMESTAMP WHERE id = $2`,
        [decoded.userId, id]
      );
      return Response.json({ status: 'dismissed' });
    }

    if (action === 'deactivate') {
      if (!report.target_user_id) return Response.json({ error: 'No member to deactivate' }, { status: 400 });
      if (report.target_user_id === decoded.userId) {
        return Response.json({ error: 'You cannot deactivate your own account' }, { status: 400 });
      }
      await withTransaction(async (client) => {
        await client.query(`UPDATE users SET deactivated = true WHERE id = $1`, [report.target_user_id]);
        await client.query(
          `UPDATE reports SET status = 'actioned', resolved_by = $1, resolved_at = CURRENT_TIMESTAMP WHERE id = $2`,
          [decoded.userId, id]
        );
      });
      return Response.json({ status: 'actioned' });
    }

    // remove
    let removed = false;
    await withTransaction(async (client) => {
      if (report.target_type === 'comment') {
        const r = await client.query(`UPDATE word_comments SET deleted = true WHERE id = $1`, [report.target_id]);
        removed = r.rowCount > 0;
      } else if (report.target_type === 'variant') {
        const v = await client.query(`DELETE FROM word_variants WHERE id = $1 RETURNING contribution_id`, [report.target_id]);
        const contributionId = v.rows[0]?.contribution_id;
        if (contributionId != null) {
          await client.query(`UPDATE contributions SET status = 'removed', updated_at = CURRENT_TIMESTAMP WHERE id = $1`, [contributionId]);
          await clawbackXp(client, contributionId);
        }
        removed = v.rowCount > 0;
      } else if (report.target_type === 'chat') {
        const messageId = Number(body?.messageId);
        if (!Number.isInteger(messageId)) return;
        const r = await client.query(
          `UPDATE messages SET removed_at = CURRENT_TIMESTAMP WHERE id = $1 AND connection_id = $2`,
          [messageId, report.target_id]
        );
        removed = r.rowCount > 0;
      }
      if (removed) {
        await client.query(
          `UPDATE reports SET status = 'actioned', resolved_by = $1, resolved_at = CURRENT_TIMESTAMP
            WHERE status = 'open' AND target_type = $2 AND target_id = $3 AND (target_type <> 'chat' OR id = $4)`,
          [decoded.userId, report.target_type, report.target_id, id]
        );
      }
    });
    if (!removed) {
      const why = report.target_type === 'user'
        ? 'A member report has nothing to remove. Deactivate the member, or dismiss.'
        : report.target_type === 'chat'
          ? 'Pick the message to remove.'
          : 'It was already removed.';
      return Response.json({ error: why }, { status: 400 });
    }
    return Response.json({ status: 'actioned' });
  } catch (err) {
    console.error('Error resolving report:', err);
    return Response.json({ error: 'Failed to resolve report' }, { status: 500 });
  }
}
