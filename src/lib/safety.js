import { query } from '@/lib/db';
import { TERMS_VERSION } from '@/lib/terms';

// Server-side helpers for block and the community-guidelines step
// (migration 20261220020000_reports_blocks_guidelines.sql).

// SQL condition: no block either way between the user in column `idCol`
// and the user in parameter `userParam` (e.g. '$1').
export function notBlockedSql(idCol, userParam) {
  return `NOT EXISTS (SELECT 1 FROM blocks bl
    WHERE (bl.blocker_id = ${userParam} AND bl.blocked_id = ${idCol})
       OR (bl.blocker_id = ${idCol} AND bl.blocked_id = ${userParam}))`;
}

export async function blockedEitherWay(a, b) {
  const { rows } = await query(
    `SELECT 1 FROM blocks WHERE (blocker_id = $1 AND blocked_id = $2) OR (blocker_id = $2 AND blocked_id = $1) LIMIT 1`,
    [a, b]
  );
  return rows.length > 0;
}

// Before a member's first comment, contribution, connection request or
// message they must have agreed to the guidelines, safety reminder and the
// current terms of use (asked again when TERMS_VERSION changes).
// Returns null when they have, or { error, status, code } for the route
// to send (the client shows the guidelines and retries).
export async function requireGuidelines(userId) {
  const { rows } = await query(`SELECT terms_version FROM users WHERE id = $1`, [userId]);
  if (rows[0]?.terms_version === TERMS_VERSION) return null;
  return {
    error: 'Please read and agree to the terms of use first.',
    status: 428,
    code: 'guidelines_required',
  };
}

export function guidelinesResponse(g) {
  return Response.json({ error: g.error, code: g.code }, { status: g.status });
}
