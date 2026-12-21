import { query } from '@/lib/db';
import { getAvatar } from '@/lib/avatar';
import { requireActiveAuth, sessionCacheHeaders } from '@/lib/auth';
import { ageSql, ADULT_AGE } from '@/lib/age';
import { notBlockedSql } from '@/lib/safety';

function ageBand(age) {
  const n = Number(age);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (n < 18) return null; // never listed (see the query)
  if (n <= 24) return '18–24';
  if (n <= 34) return '25–34';
  if (n <= 44) return '35–44';
  return '45+';
}

// Directory of members for the mentor-matching network. Requires a signed-in
// session — an age bracket and occupation are shown here (unlike the public profile at
// /api/users/[id]/public) because they're what the mentor filters match on,
// but that's still member-to-member info, not something anyone on the
// internet should be able to scrape without an account.
export async function GET(req) {
  try {
    const auth = await requireActiveAuth(req);
    if (auth.error) {
      return Response.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(req.url);
    const role = searchParams.get('role');
    const dialectGroup = searchParams.get('dialect');

    let sql = `SELECT id, username, first_name, last_name, ${ageSql()} AS age, occupation, dialect_group, dialects_known,
      role, gender, intent, offerings, availability, formats, region, interests, proficiency,
      bio, huay_kuan, verified, created_at,
      (SELECT COUNT(*) FROM connections c WHERE (c.requester_id = users.id OR c.receiver_id = users.id) AND c.status = 'accepted') AS mentee_count,
      (SELECT COALESCE(SUM(xe.amount), 0) FROM xp_events xe WHERE xe.user_id = users.id AND xe.source LIKE 'contrib%') AS contrib_xp
      FROM users WHERE 1=1 AND NOT COALESCE(deactivated, false)
      AND ${ageSql()} >= ${ADULT_AGE}
        AND ${notBlockedSql('users.id', '$1')}`; // under-18s, unknown ages and blocked members are never listed
    const params = [auth.decoded.userId];
    let paramCount = 2;

    if (role && role !== 'All') {
      sql += ` AND role = $${paramCount}`;
      params.push(role);
      paramCount++;
    }

    if (dialectGroup && dialectGroup !== 'All') {
      sql += ` AND dialect_group = $${paramCount}`;
      params.push(dialectGroup);
      paramCount++;
    }

    sql += ' ORDER BY created_at DESC LIMIT 100';

    const result = await query(sql, params);

    // Note: email is intentionally NOT returned here — this endpoint is
    // unauthenticated. Contact happens via in-app chat (see /api/messages),
    // not by exposing addresses to anyone who loads the network directory.
    const users = result.rows.map(u => ({
      id: u.id,
      username: u.username,
      firstName: u.first_name,
      lastName: u.last_name,
      // An age bracket, never the exact age: enough for the network page's
      // age filters without publishing a birth-year-level detail.
      ageBand: ageBand(u.age),
      occupation: u.occupation,
      languageInterest: u.dialect_group,
      dialectsKnown: u.dialects_known || [],
      role: u.role,
      gender: u.gender,
      intent: u.intent,
      offerings: u.offerings || [],
      availability: u.availability || [],
      formats: u.formats || [],
      region: u.region,
      interests: u.interests || [],
      proficiency: u.proficiency,
      bio: u.bio,
      huayKuan: u.huay_kuan,
      verified: !!u.verified,
      menteeCount: Number(u.mentee_count) || 0,
      contribXp: Number(u.contrib_xp) || 0,
      avatar: getAvatar(u.gender, u.role)
    }));

    return Response.json(users, { status: 200, headers: sessionCacheHeaders(true) });
  } catch (error) {
    console.error('Error fetching profiles:', error);
    return Response.json({ error: 'Failed to fetch profiles' }, { status: 500 });
  }
}
