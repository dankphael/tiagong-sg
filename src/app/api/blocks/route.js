import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

// Block another member. Either direction stops connection requests and
// messages between the two and hides each from the other in Find people.
// The chat itself is hidden, not deleted, so a report about it can still
// be read by the admin.
//
// GET → { blocked: [userId, ...] } (people I've blocked)
// POST {userId} → block. DELETE ?userId= → unblock.
// Plain requireAuth: a deactivated member may still block or unblock.
export async function GET(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { rows } = await query(`SELECT blocked_id FROM blocks WHERE blocker_id = $1`, [decoded.userId]);
    return Response.json({ blocked: rows.map(r => r.blocked_id) });
  } catch (err) {
    console.error('Error listing blocks:', err);
    return Response.json({ error: 'Failed to load blocks' }, { status: 500 });
  }
}

export async function POST(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const body = await req.json().catch(() => ({}));
    const target = Number(body?.userId);
    if (!Number.isInteger(target) || target <= 0) {
      return Response.json({ error: 'userId is required' }, { status: 400 });
    }
    if (target === decoded.userId) {
      return Response.json({ error: "You can't block yourself" }, { status: 400 });
    }
    const exists = await query(`SELECT 1 FROM users WHERE id = $1`, [target]);
    if (exists.rows.length === 0) return Response.json({ error: 'Member not found' }, { status: 404 });

    await query(
      `INSERT INTO blocks (blocker_id, blocked_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [decoded.userId, target]
    );
    // A pending request between them is withdrawn; an accepted chat stays
    // in the database (hidden) for any report.
    await query(
      `DELETE FROM connections
        WHERE status <> 'accepted'
          AND ((requester_id = $1 AND receiver_id = $2) OR (requester_id = $2 AND receiver_id = $1))`,
      [decoded.userId, target]
    );
    return Response.json({ blocked: true });
  } catch (err) {
    console.error('Error blocking member:', err);
    return Response.json({ error: 'Failed to block' }, { status: 500 });
  }
}

export async function DELETE(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const target = Number(new URL(req.url).searchParams.get('userId'));
    if (!Number.isInteger(target) || target <= 0) {
      return Response.json({ error: 'userId is required' }, { status: 400 });
    }
    await query(`DELETE FROM blocks WHERE blocker_id = $1 AND blocked_id = $2`, [decoded.userId, target]);
    return Response.json({ blocked: false });
  } catch (err) {
    console.error('Error unblocking member:', err);
    return Response.json({ error: 'Failed to unblock' }, { status: 500 });
  }
}
