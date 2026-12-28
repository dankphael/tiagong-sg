import { query } from '@/lib/db';
import { requireAuth, requireActiveAuth } from '@/lib/auth';
import { ageSql, ADULT_AGE } from '@/lib/age';
import { assertUnderLimit } from '@/lib/rateLimit';
import { after } from 'next/server';
import { sendToUser } from '@/lib/push';
import { blockedEitherWay, requireGuidelines, guidelinesResponse } from '@/lib/safety';

const VALID_TYPES = ['text', 'meetup_proposal'];

async function getConnectionIfParticipant(connectionId, userId) {
  const result = await query(
    `SELECT id, requester_id, receiver_id, status FROM connections WHERE id = $1`,
    [connectionId]
  );
  if (result.rows.length === 0) return null;
  const connection = result.rows[0];
  if (connection.requester_id !== userId && connection.receiver_id !== userId) return null;
  return connection;
}

// GET ?connectionId&sinceId — fetch messages for a connection's thread,
// optionally only those after sinceId (for polling). Marks the other
// participant's messages as read.
export async function GET(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const { searchParams } = new URL(req.url);
    const connectionId = searchParams.get('connectionId');
    const sinceId = searchParams.get('sinceId');

    if (!connectionId) {
      return Response.json({ error: 'connectionId is required' }, { status: 400 });
    }

    const connection = await getConnectionIfParticipant(connectionId, decoded.userId);
    if (!connection) {
      return Response.json({ error: 'Connection not found or not authorized' }, { status: 404 });
    }
    if (connection.status !== 'accepted') {
      return Response.json({ error: 'Chat is only available for accepted connections' }, { status: 403 });
    }
    if (await blockedEitherWay(connection.requester_id, connection.receiver_id)) {
      return Response.json({ error: 'This chat is closed' }, { status: 403 });
    }

    // A message an admin removed after a report keeps its place in the
    // thread but loses its text.
    let sql = `SELECT id, connection_id, sender_id, type,
      CASE WHEN removed_at IS NULL THEN body END AS body,
      CASE WHEN removed_at IS NULL THEN metadata ELSE '{}'::jsonb END AS metadata,
      created_at, read_at, removed_at IS NOT NULL AS removed
      FROM messages WHERE connection_id = $1`;
    const params = [connectionId];
    if (sinceId) {
      sql += ` AND id > $2`;
      params.push(sinceId);
    }
    sql += ` ORDER BY id ASC`;

    const result = await query(sql, params);

    await query(
      `UPDATE messages SET read_at = CURRENT_TIMESTAMP
       WHERE connection_id = $1 AND sender_id != $2 AND read_at IS NULL`,
      [connectionId, decoded.userId]
    );

    return Response.json(result.rows, { status: 200 });
  } catch (err) {
    console.error('Error fetching messages:', err);
    return Response.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

// POST {connectionId, type, body, metadata} — send a message or meetup proposal.
export async function POST(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const { connectionId, type = 'text', body, metadata } = await req.json();

    if (!connectionId) {
      return Response.json({ error: 'connectionId is required' }, { status: 400 });
    }
    if (!VALID_TYPES.includes(type)) {
      return Response.json({ error: 'Invalid message type' }, { status: 400 });
    }
    if (body != null && body.length > 1000) {
      return Response.json({ error: 'Message body too long (max 1000 characters)' }, { status: 400 });
    }

    const g = await requireGuidelines(decoded.userId);
    if (g) return guidelinesResponse(g);

    const rateLimited = await assertUnderLimit({
      userId: decoded.userId, table: 'messages', windowMs: 60 * 60 * 1000, max: 200, userColumn: 'sender_id',
    });
    if (rateLimited) return Response.json({ error: rateLimited.error }, { status: rateLimited.status });

    const connection = await getConnectionIfParticipant(connectionId, decoded.userId);
    if (!connection) {
      return Response.json({ error: 'Connection not found or not authorized' }, { status: 404 });
    }
    if (connection.status !== 'accepted') {
      return Response.json({ error: 'Chat is only available for accepted connections' }, { status: 403 });
    }
    if (await blockedEitherWay(connection.requester_id, connection.receiver_id)) {
      return Response.json({ error: 'This chat is closed' }, { status: 403 });
    }

    let finalMetadata = metadata || {};
    if (type === 'meetup_proposal') {
      // Meetup suggestions only between two adults (known age 18+).
      const { rows: [ages] } = await query(
        `SELECT MIN(${ageSql()}) AS youngest, COUNT(*) FILTER (WHERE ${ageSql()} IS NULL) AS unknown
           FROM users WHERE id IN ($1, $2)`,
        [connection.requester_id, connection.receiver_id]
      );
      if (Number(ages.unknown) > 0 || Number(ages.youngest) < ADULT_AGE) {
        return Response.json({ error: 'Meetup suggestions are only between adults.' }, { status: 403 });
      }
      if (!metadata?.date || !metadata?.place) {
        return Response.json({ error: 'Meetup proposals require a date and place' }, { status: 400 });
      }
      finalMetadata = { ...metadata, status: 'proposed' };
    }

    const result = await query(
      `INSERT INTO messages (connection_id, sender_id, type, body, metadata)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, connection_id, sender_id, type, body, metadata, created_at, read_at`,
      [connectionId, decoded.userId, type, body || null, JSON.stringify(finalMetadata)]
    );

    // Tell the other person, after the response has gone out. One
    // notification per chat (tag), replaced as new messages arrive.
    const recipientId = connection.requester_id === decoded.userId ? connection.receiver_id : connection.requester_id;
    after(async () => {
      try {
        const { rows } = await query(`SELECT first_name FROM users WHERE id = $1`, [decoded.userId]);
        const name = rows[0]?.first_name || 'Someone';
        // Never the message text: it would show on a lock screen, which
        // could be a child's phone or carry something abusive.
        const text = type === 'meetup_proposal'
          ? `${name} suggested meeting up. Open the chat to see where.`
          : `${name} sent you a message.`;
        await sendToUser(recipientId, 'message', {
          title: type === 'meetup_proposal' ? 'Meetup suggestion' : `Message from ${name}`,
          body: text,
          url: `/messages?view=chats&c=${connectionId}`,
          tag: `chat-${connectionId}`,
        }, { ttl: 60 * 60 * 24, urgency: 'high' });
      } catch (err) {
        console.error('Message alert failed:', err);
      }
    });

    return Response.json(result.rows[0], { status: 201 });
  } catch (err) {
    console.error('Error sending message:', err);
    return Response.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
