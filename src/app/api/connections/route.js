import { query } from '@/lib/db';
import { requireAuth, requireActiveAuth } from '@/lib/auth';
import { ageSql, ADULT_AGE } from '@/lib/age';
import { blockedEitherWay, notBlockedSql, requireGuidelines, guidelinesResponse } from '@/lib/safety';

const RESEND_AFTER_DECLINE_DAYS = 30;

// POST: Send a connection request
export async function POST(req) {
  try {
    const auth = await requireActiveAuth(req);
    if (auth.error) {
      return Response.json({ error: auth.error }, { status: auth.status });
    }

    const { receiverId, message } = await req.json();
    // requesterId always comes from the authenticated caller, never the
    // request body — accepting a client-supplied requesterId let any
    // signed-in user send connection requests that appeared to come from
    // someone else.
    const requesterId = auth.decoded.userId;

    if (!receiverId) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (requesterId === receiverId) {
      return Response.json({ error: 'Cannot connect with yourself' }, { status: 400 });
    }

    // Age rules (owner decision via the GM, 2026-12-20): members under 18,
    // or who haven't answered the age question, can't be sent requests; an
    // under-18 can send one only to a verified Sin Seh.
    const ages = await query(
      `SELECT id, ${ageSql()} AS age, verified, role FROM users WHERE id = ANY($1::int[])`,
      [[requesterId, Number(receiverId)]]
    );
    const requester = ages.rows.find(r => r.id === requesterId);
    const receiver = ages.rows.find(r => r.id === Number(receiverId));
    if (!receiver) {
      return Response.json({ error: 'Member not found' }, { status: 404 });
    }
    if (requester?.age == null) {
      return Response.json({ error: 'Please answer the age question first.' }, { status: 403 });
    }
    if (receiver.age == null || receiver.age < ADULT_AGE) {
      return Response.json({ error: "This member can't receive connection requests." }, { status: 403 });
    }
    if (requester.age < ADULT_AGE && !(receiver.verified && ['mentor', 'both'].includes(receiver.role))) {
      return Response.json({ error: 'Members under 18 can connect only with verified Sin Sehs.' }, { status: 403 });
    }

    const g = await requireGuidelines(requesterId);
    if (g) return guidelinesResponse(g);

    // Same answer whichever side blocked, so a blocked member can't tell.
    if (await blockedEitherWay(requesterId, receiverId)) {
      return Response.json({ error: "You can't send a request to this member" }, { status: 403 });
    }

    // Check if connection already exists
    const existingConnection = await query(
      `SELECT id, status, requester_id, updated_at FROM connections
       WHERE (requester_id = $1 AND receiver_id = $2)
       OR (requester_id = $2 AND receiver_id = $1)`,
      [requesterId, receiverId]
    );

    if (existingConnection.rows.length > 0) {
      const existing = existingConnection.rows[0];
      if (existing.status === 'pending') {
        return Response.json({ error: 'Connection request already pending' }, { status: 409 });
      }
      if (existing.status === 'accepted') {
        return Response.json({ error: 'Already connected' }, { status: 409 });
      }
      // Rejected — flip back to pending so the unique constraint doesn't block resend
      if (existing.status === 'rejected') {
        // Someone who declined isn't asked again for 30 days.
        const declinedAt = new Date(existing.updated_at).getTime();
        if (existing.requester_id === requesterId && Date.now() - declinedAt < RESEND_AFTER_DECLINE_DAYS * 86400000) {
          return Response.json({ error: 'This member declined your request recently. Please give them some space.' }, { status: 409 });
        }
        const updated = await query(
          `UPDATE connections SET status='pending', message=$1, updated_at=CURRENT_TIMESTAMP
           WHERE id=$2
           RETURNING id, requester_id, receiver_id, status, message, created_at`,
          [message || null, existing.id]
        );
        return Response.json(updated.rows[0], { status: 200 });
      }
    }

    // Create new connection request
    const result = await query(
      `INSERT INTO connections (requester_id, receiver_id, status, message)
       VALUES ($1, $2, 'pending', $3)
       RETURNING id, requester_id, receiver_id, status, message, created_at`,
      [requesterId, receiverId, message || null]
    );

    return Response.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Error creating connection:', error);
    return Response.json({ error: 'Failed to create connection' }, { status: 500 });
  }
}

// GET: Fetch user's connections
export async function GET(req) {
  try {
    const auth = requireAuth(req);
    if (auth.error) {
      return Response.json({ error: auth.error }, { status: auth.status });
    }

    const userId = auth.decoded.userId;

    // Get all connections for this user (both as requester and receiver)
    const result = await query(
      `SELECT
        c.id, c.requester_id, c.receiver_id, c.status, c.message, c.created_at,
        CASE
          WHEN c.requester_id = $1 THEN u2.first_name || ' ' || u2.last_name
          ELSE u1.first_name || ' ' || u1.last_name
        END as connected_user_name,
        CASE
          WHEN c.requester_id = $1 THEN u2.id
          ELSE u1.id
        END as connected_user_id,
        CASE
          WHEN c.requester_id = $1 THEN u2.role
          ELSE u1.role
        END as connected_user_role,
        CASE
          WHEN c.requester_id = $1 THEN u2.dialect_group
          ELSE u1.dialect_group
        END as connected_user_dialect,
        CASE
          WHEN c.requester_id = $1 THEN u2.verified
          ELSE u1.verified
        END as connected_user_verified,
        (SELECT body FROM messages WHERE connection_id = c.id ORDER BY id DESC LIMIT 1) as last_message_body,
        (SELECT created_at FROM messages WHERE connection_id = c.id ORDER BY id DESC LIMIT 1) as last_message_at
       FROM connections c
       JOIN users u1 ON c.requester_id = u1.id
       JOIN users u2 ON c.receiver_id = u2.id
       WHERE (c.requester_id = $1 OR c.receiver_id = $1)
         AND ${notBlockedSql('CASE WHEN c.requester_id = $1 THEN c.receiver_id ELSE c.requester_id END', '$1')}
       ORDER BY c.updated_at DESC`,
      [userId]
    );

    return Response.json(result.rows, { status: 200 });
  } catch (error) {
    console.error('Error fetching connections:', error);
    return Response.json({ error: 'Failed to fetch connections' }, { status: 500 });
  }
}
