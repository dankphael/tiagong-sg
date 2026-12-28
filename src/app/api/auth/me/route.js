import { query } from '@/lib/db';
import { CHALLENGE_DONE_TODAY_SQL } from '@/lib/streak';
import { JUST_JOINED_SQL, requireAuth } from '@/lib/auth';
import { getAvatar } from '@/lib/avatar';
import { voicePrivateBecause } from '@/lib/voice';

export async function GET(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const result = await query(
      `SELECT id, email, username, first_name, last_name, birth_year, birth_month, voice_public, occupation, dialect_group, role, gender, progress, dialects_known, xp, streak, to_char(last_daily_date, 'YYYY-MM-DD') AS last_daily_date,
       intent, offerings, availability, formats, region, interests, proficiency, bio, huay_kuan, verified, custodian_dialects, account_type, deactivated,
       heritage_story, leaderboard_opt_out, ${CHALLENGE_DONE_TODAY_SQL} AS challenge_done, ${JUST_JOINED_SQL} AS just_joined
       FROM users WHERE id = $1`,
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const u = result.rows[0];
    if (u.deactivated) {
      return Response.json({ error: 'This account has been deactivated' }, { status: 403 });
    }
    return Response.json({
      user: {
        id: u.id,
        email: u.email,
        username: u.username,
        firstName: u.first_name,
        lastName: u.last_name,
        birthYear: u.birth_year,
        voicePrivate: voicePrivateBecause(u), // null | 'age' | 'said_no'
        occupation: u.occupation,
        role: u.role || 'mentee',
        gender: u.gender,
        languageInterest: u.dialect_group || 'Hokkien',
        dialectPicked: !!u.dialect_group,
        justJoined: !!u.just_joined,
        avatar: getAvatar(u.gender, u.role || 'mentee'),
        progress: u.progress || {},
        dialectsKnown: u.dialects_known || [],
        xp: u.xp || 0,
        streak: u.streak || 0,
        lastDailyDate: u.last_daily_date || null,
        challengeDoneToday: !!u.challenge_done,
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
        custodianDialects: u.custodian_dialects || [],
        accountType: u.account_type || 'user',
        heritageStory: u.heritage_story || '',
        leaderboardOptOut: !!u.leaderboard_opt_out,
      },
    }, { status: 200 });
  } catch (err) {
    console.error('Error fetching user:', err);
    return Response.json({ error: 'Failed to fetch user' }, { status: 500 });
  }
}
