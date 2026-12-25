import { query } from '@/lib/db';
import { memberRef } from '@/lib/memberCode';
import { hasActiveSession, requireAuth, sessionCacheHeaders } from '@/lib/auth';
import { weekStartUtc } from '@/lib/sgWeek';
import { dialects } from '@/data/staticData';
import { creditColumns, publicName, linksToProfile } from '@/lib/publicName';

// The Builders board counts contribution XP (xp_events whose source starts
// with "contrib", see src/lib/contribXp.js), so it weighs a recorded new
// word above a one-letter fix and drops anything a custodian removed.
// Learners counts every other XP event (lessons and games).
// Gender and family names are for signed-in members only (it picks the avatar).
function rowToEntry(row, signedIn) {
  return {
    userId: memberRef(row.id, signedIn),
    name: publicName(row, undefined, { signedIn }),
    // false when the member shows a nickname or no name.
    linkable: linksToProfile(row),
    ...(signedIn ? { gender: row.gender } : {}),
    role: row.role,
    verified: !!row.verified,
    score: Number(row.score),
    rank: Number(row.rank),
    // Learners: the dialect they chose. Builders: the one they add most to.
    dialect: DIALECT_ID_BY_NAME[row.dialect] || row.dialect || null,
  };
}

const DIALECT_ID_BY_NAME = Object.fromEntries(dialects.map(d => [d.name, d.id]));
const ACTIVE_MEMBER = `NOT COALESCE(u.leaderboard_opt_out, false) AND NOT COALESCE(u.deactivated, false)`;
// The contribution an XP row belongs to, as text (NULL for older rows that
// don't name one) — compared as text so no cast can fail.
const CONTRIB_ID_OF_SOURCE = `substring(xe.source from '^contrib_[a-z]+:([0-9]+)$')`;
// Each XP row's dialect: a word check's own, or its contribution's.
const DIALECT_OF_SOURCE = `CASE WHEN xe.source LIKE 'contrib_check:%'
  THEN (SELECT r.dialect FROM entry_reviews r WHERE r.id::text = split_part(xe.source, ':', 2))
  ELSE (SELECT c.dialect FROM contributions c WHERE c.id::text = ${CONTRIB_ID_OF_SOURCE}) END`;

// One board for the window [from, to). `dialect` is a display name
// ("Hokkien"): Learners filters by the member's own dialect, Builders by
// the dialect of the work they contributed.
async function fetchBoard(board, dialect, from, to = null, limit = null) {
  const params = [from];
  let windowClause = '';
  if (to) { params.push(to); windowClause = `AND xe.created_at < $${params.length}`; }
  const limitClause = limit ? `LIMIT ${Number(limit)}` : '';

  if (board === 'builders') {
    let dialectClause = '';
    if (dialect) {
      params.push(DIALECT_ID_BY_NAME[dialect] || dialect);
      dialectClause = `AND ${DIALECT_OF_SOURCE} = $${params.length}`;
    }
    const result = await query(
      `SELECT u.id, u.first_name, u.last_name, ${creditColumns('u', { grouped: true })}, u.gender, u.role, u.verified,
              MODE() WITHIN GROUP (ORDER BY ${DIALECT_OF_SOURCE}) AS dialect,
              SUM(xe.amount) AS score, RANK() OVER (ORDER BY SUM(xe.amount) DESC) AS rank
       FROM xp_events xe
       JOIN users u ON u.id = xe.user_id
       WHERE xe.source LIKE 'contrib%' AND xe.created_at >= $1 ${windowClause} AND ${ACTIVE_MEMBER} ${dialectClause}
       GROUP BY u.id
       HAVING SUM(xe.amount) > 0
       ORDER BY score DESC ${limitClause}`,
      params
    );
    return result.rows;
  }

  let dialectClause = '';
  if (dialect) { params.push(dialect); dialectClause = `AND u.dialect_group = $${params.length}`; }
  const result = await query(
    `SELECT u.id, u.first_name, u.last_name, ${creditColumns('u', { grouped: true })}, u.gender, u.role, u.verified, u.dialect_group AS dialect,
            COALESCE(SUM(xe.amount), 0) AS score,
            RANK() OVER (ORDER BY COALESCE(SUM(xe.amount), 0) DESC) AS rank
     FROM users u
     LEFT JOIN xp_events xe ON xe.user_id = u.id AND xe.created_at >= $1 ${windowClause}
       AND (xe.source IS NULL OR xe.source NOT LIKE 'contrib%')
     WHERE ${ACTIVE_MEMBER} ${dialectClause}
     GROUP BY u.id
     HAVING COALESCE(SUM(xe.amount), 0) > 0
     ORDER BY score DESC ${limitClause}`,
    params
  );
  return result.rows;
}

// Last week's top builder in each dialect: the "Voice of Hokkien" and so on.
async function fetchVoices(from, to, signedIn) {
  const result = await query(
    `SELECT DISTINCT ON (d.dialect) d.dialect, u.id, u.first_name, u.last_name, ${creditColumns('u', { grouped: true })}, u.gender, u.role, u.verified,
            SUM(xe.amount) AS score, 1 AS rank
     FROM xp_events xe
     JOIN users u ON u.id = xe.user_id
     JOIN LATERAL (SELECT ${DIALECT_OF_SOURCE} AS dialect) d ON d.dialect IS NOT NULL
     WHERE xe.source LIKE 'contrib%' AND xe.created_at >= $1 AND xe.created_at < $2 AND ${ACTIVE_MEMBER}
     GROUP BY d.dialect, u.id
     HAVING SUM(xe.amount) > 0
     ORDER BY d.dialect, score DESC`,
    [from, to]
  );
  return result.rows.map(r => rowToEntry(r, signedIn));
}

// GET ?board=learners|builders&dialect=<display name, optional> — public
// weekly leaderboard; &period=all counts every week instead of this one. If an auth token is present, includes the caller's
// own rank even when outside the top 10.
export async function GET(req) {
  try {
    const signedIn = await hasActiveSession(req);
    const { searchParams } = new URL(req.url);
    const board = searchParams.get('board') === 'builders' ? 'builders' : 'learners';
    const dialect = searchParams.get('dialect') || null;

    const currentWeekStart = weekStartUtc(0).toISOString();
    const prevWeekStart = weekStartUtc(1).toISOString();

    const allTime = searchParams.get('period') === 'all';
    const currentRows = await fetchBoard(board, dialect, allTime ? '1970-01-01T00:00:00Z' : currentWeekStart);

    // Last week's champions use the closed window [prevWeekStart, currentWeekStart).
    const [champRows, voices] = await Promise.all([
      fetchBoard(board, dialect, prevWeekStart, currentWeekStart, 3),
      board === 'builders' && !dialect ? fetchVoices(prevWeekStart, currentWeekStart, signedIn) : Promise.resolve([]),
    ]);

    const { decoded } = signedIn ? requireAuth(req) : { decoded: null };
    const meRow = decoded ? currentRows.find(r => r.id === decoded.userId) : null;

    return Response.json({
      top: currentRows.slice(0, 10).map(r => rowToEntry(r, signedIn)),
      me: meRow ? rowToEntry(meRow, signedIn) : null,
      champions: champRows.map(r => rowToEntry(r, signedIn)),
      voices,
    }, {
      status: 200,
      headers: sessionCacheHeaders(signedIn),
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return Response.json({ error: 'Failed to fetch leaderboard' }, { status: 500 });
  }
}
