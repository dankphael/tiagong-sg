import { query } from '@/lib/db';
import { memberCode, memberIdFromCode } from '@/lib/memberCode';
import { creditColumns, creditMode, publicName } from '@/lib/publicName';
import { hasActiveSession, sessionCacheHeaders } from '@/lib/auth';

// GET — public member profile. Deliberately excludes contact/private fields
// (email, age, occupation) that the network directory cards already keep
// private-ish but a dedicated public URL shouldn't leak at all.
// Gender, bio and family story go to signed-in members only: visitors get
// `signInForMore` instead, whether or not the member filled them in.
// [id] is the member's code. A plain number works for signed-in members only:
// for visitors every number gets the same answer, member or not.
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const signedIn = await hasActiveSession(req);
    const isNumber = /^\d{1,9}$/.test(id);
    if (isNumber && !signedIn) {
      return Response.json({ signInToSee: true }, { status: 401, headers: sessionCacheHeaders(true) });
    }
    const userId = isNumber ? Number(id) : memberIdFromCode(id);
    if (!userId) return Response.json({ error: 'Member not found' }, { status: 404 });
    const result = await query(
      `SELECT u.id, u.first_name, u.last_name, u.gender, u.role, u.dialect_group, u.verified,
              u.custodian_dialects, u.heritage_story, u.bio, u.xp, u.streak, u.created_at, u.deactivated,
              ${creditColumns('u')}
       FROM users u WHERE u.id = $1`,
      [userId]
    );
    if (result.rows.length === 0 || result.rows[0].deactivated) {
      return Response.json({ error: 'Member not found' }, { status: 404 });
    }
    const u = result.rows[0];

    // 'accepted' = a custodian approved it (new_word/error_flag); 'published'
    // = it went live instantly and the community is voting on it (every
    // other type) — both count as a real contribution for badges/profile.
    const contribResult = await query(
      `SELECT type, COUNT(*) AS n FROM contributions WHERE user_id = $1 AND status IN ('accepted', 'published') GROUP BY type`,
      [userId]
    );
    const contributions = {};
    for (const row of contribResult.rows) contributions[row.type] = Number(row.n);

    // Lifetime contribution XP, for the contributor rank.
    const contribXpResult = await query(
      `SELECT COALESCE(SUM(amount), 0)::int AS xp FROM xp_events WHERE user_id = $1 AND source LIKE 'contrib%'`,
      [userId]
    );

    return Response.json({
      ...(signedIn ? { id: u.id } : {}),
      code: memberCode(u.id),
      // The public page follows the member's credit-name choice: first
      // name, a nickname or no name; a full name for signed-in members only.
      firstName: creditMode(u) === 'full' ? u.first_name : publicName(u),
      lastName: signedIn && creditMode(u) === 'full' ? u.last_name : '',
      role: u.role || 'mentee',
      languageInterest: u.dialect_group,
      verified: !!u.verified,
      custodianDialects: u.custodian_dialects || [],
      ...(signedIn
        ? { gender: u.gender, heritageStory: u.heritage_story || '', bio: u.bio || '' }
        : { signInForMore: true }),
      xp: u.xp || 0,
      streak: u.streak || 0,
      memberSince: u.created_at,
      contributions,
      contribXp: contribXpResult.rows[0].xp,
    }, {
      status: 200,
      headers: sessionCacheHeaders(signedIn),
    });
  } catch (error) {
    console.error('Error fetching public profile:', error);
    return Response.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}
