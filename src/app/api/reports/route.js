import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { assertUnderLimit } from '@/lib/rateLimit';
import { REPORT_REASONS, REPORT_TARGETS } from '@/lib/reportReasons';

const REASON_IDS = REPORT_REASONS.map(r => r.id);
const MAX_SNAPSHOT = 4000;

// Who the reported thing belongs to and what it said, kept with the report
// so the admin sees it even if it's later edited or deleted.
async function describeTarget(type, id, reporterId) {
  if (type === 'comment') {
    const { rows } = await query(`SELECT user_id, word_id, body FROM word_comments WHERE id = $1`, [id]);
    if (!rows[0]) return null;
    return { userId: rows[0].user_id, snapshot: `Comment on word ${rows[0].word_id}: ${rows[0].body}` };
  }
  if (type === 'variant') {
    const { rows } = await query(
      `SELECT wv.word_id, wv.variant_type, wv.payload, wv.context_note, wv.contributor_name, c.user_id
         FROM word_variants wv LEFT JOIN contributions c ON c.id = wv.contribution_id
        WHERE wv.id = $1`,
      [id]
    );
    if (!rows[0]) return null;
    const r = rows[0];
    return {
      userId: r.user_id ?? null,
      snapshot: `${r.variant_type} on word ${r.word_id}: ${JSON.stringify(r.payload || {})}${r.contributor_name ? ` (credit shown: ${r.contributor_name})` : ''}${r.context_note ? ` (note: ${r.context_note})` : ''}`,
    };
  }
  if (type === 'chat') {
    const { rows } = await query(`SELECT requester_id, receiver_id FROM connections WHERE id = $1`, [id]);
    const c = rows[0];
    if (!c || (c.requester_id !== reporterId && c.receiver_id !== reporterId)) return null;
    const other = c.requester_id === reporterId ? c.receiver_id : c.requester_id;
    const msgs = await query(
      `SELECT m.sender_id, m.type, m.body, m.metadata, m.created_at, u.first_name
         FROM messages m JOIN users u ON u.id = m.sender_id
        WHERE m.connection_id = $1 ORDER BY m.id DESC LIMIT 30`,
      [id]
    );
    const lines = msgs.rows.reverse().map(m => {
      const who = m.sender_id === reporterId ? 'Reporter' : (m.first_name || 'Other member');
      const text = m.type === 'meetup_proposal'
        ? `[meetup suggestion: ${m.metadata?.date || ''} ${m.metadata?.time || ''} at ${m.metadata?.place || ''}]`
        : (m.body || '');
      return `${new Date(m.created_at).toISOString().slice(0, 16).replace('T', ' ')} ${who}: ${text}`;
    });
    return { userId: other, snapshot: lines.join('\n') || '(no messages)' };
  }
  if (type === 'user') {
    if (id === reporterId) return null;
    const { rows } = await query(`SELECT id, username, first_name, last_name, bio, heritage_story FROM users WHERE id = $1`, [id]);
    if (!rows[0]) return null;
    const u = rows[0];
    return {
      userId: u.id,
      snapshot: `Member ${[u.first_name, u.last_name].filter(Boolean).join(' ')}${u.username ? ` (@${u.username})` : ''}\nBio: ${u.bio || ''}\nStory: ${u.heritage_story || ''}`,
    };
  }
  return null;
}

// POST {targetType, targetId, reason, note?} — a signed-in member reports a
// comment, a published contribution, a chat they're in, or another member.
// Goes to the admin Reports tab. At most 20 reports a day per member.
export async function POST(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const body = await req.json().catch(() => ({}));
    const targetType = body?.targetType;
    const targetId = Number(body?.targetId);
    const reason = body?.reason;
    const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 500) : '';

    if (!REPORT_TARGETS.includes(targetType) || !Number.isInteger(targetId) || targetId <= 0) {
      return Response.json({ error: 'Nothing to report' }, { status: 400 });
    }
    if (!REASON_IDS.includes(reason)) {
      return Response.json({ error: 'Please choose a reason' }, { status: 400 });
    }

    const limited = await assertUnderLimit({
      userId: decoded.userId, table: 'reports', windowMs: 24 * 60 * 60 * 1000, max: 20, userColumn: 'reporter_id',
    });
    if (limited) return Response.json({ error: "You've sent a lot of reports today. Please email us instead." }, { status: 429 });

    const target = await describeTarget(targetType, targetId, decoded.userId);
    if (!target) return Response.json({ error: 'That item is no longer available' }, { status: 404 });

    // One open report per member per item is enough.
    const dup = await query(
      `SELECT id FROM reports WHERE reporter_id = $1 AND target_type = $2 AND target_id = $3 AND status = 'open'`,
      [decoded.userId, targetType, targetId]
    );
    if (dup.rows.length === 0) {
      await query(
        `INSERT INTO reports (reporter_id, target_type, target_id, target_user_id, reason, note, snapshot)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [decoded.userId, targetType, targetId, target.userId, reason, note || null, (target.snapshot || '').slice(0, MAX_SNAPSHOT)]
      );
      if (reason === 'child_safety') {
        console.warn(`Child-safety report filed (${targetType} ${targetId}). Check /admin → Reports today.`);
      }
    }
    return Response.json({ reported: true }, { status: 201 });
  } catch (err) {
    console.error('Error filing report:', err);
    return Response.json({ error: 'Could not send the report. Please try again.' }, { status: 500 });
  }
}
