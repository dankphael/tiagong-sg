import { query } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';
import { INTENTS, AVAILABILITY_SLOTS, FORMATS, REGIONS, PROFICIENCY_LEVELS } from '@/lib/matching';

const VALID_INTENTS = INTENTS.map(i => i.id);
const VALID_AVAILABILITY = AVAILABILITY_SLOTS.map(s => s.id);
const VALID_FORMATS = FORMATS.map(f => f.id);
const VALID_REGIONS = REGIONS.map(r => r.id);
const VALID_PROFICIENCY = PROFICIENCY_LEVELS.map(p => p.id);

export async function PATCH(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const {
      username, firstName, lastName, occupation, languageInterest, role, gender, dialectsKnown,
      intent, offerings, availability, formats, region, interests, proficiency, bio, huayKuan,
      heritageStory, leaderboardOptOut,
    } = await req.json();

    // Optional: empty means not given.
    if (gender && !['male', 'female'].includes(gender)) {
      return Response.json({ error: 'Invalid gender' }, { status: 400 });
    }

    if (username) {
      const existingUsername = await query(
        'SELECT id FROM users WHERE username = $1 AND id != $2',
        [username, decoded.userId]
      );
      if (existingUsername.rows.length > 0) {
        return Response.json({ error: 'Username already taken' }, { status: 409 });
      }
    }

    // The form sends "" for anything left unanswered; that's saved as NULL.
    if (intent && !VALID_INTENTS.includes(intent)) {
      return Response.json({ error: 'Invalid intent' }, { status: 400 });
    }
    if (region && !VALID_REGIONS.includes(region)) {
      return Response.json({ error: 'Invalid region' }, { status: 400 });
    }
    if (proficiency && !VALID_PROFICIENCY.includes(proficiency)) {
      return Response.json({ error: 'Invalid proficiency' }, { status: 400 });
    }
    for (const o of offerings || []) {
      if (!VALID_INTENTS.includes(o)) return Response.json({ error: 'Invalid offering' }, { status: 400 });
    }
    for (const a of availability || []) {
      if (!VALID_AVAILABILITY.includes(a)) return Response.json({ error: 'Invalid availability slot' }, { status: 400 });
    }
    for (const f of formats || []) {
      if (!VALID_FORMATS.includes(f)) return Response.json({ error: 'Invalid format' }, { status: 400 });
    }

    // `age` is never saved: only the age screen's birth month and year count,
    // so nobody can type themselves into being an adult (lib/age.js).
    await query(
      `UPDATE users SET username=$1, first_name=$2, last_name=$3, occupation=$4,
       dialect_group=$5, role=$6, gender=$7, dialects_known=$8,
       intent=$9, offerings=$10, availability=$11, formats=$12, region=$13,
       interests=$14, proficiency=$15, bio=$16, huay_kuan=$17,
       heritage_story=$18, leaderboard_opt_out=$19,
       updated_at=CURRENT_TIMESTAMP WHERE id=$20`,
      [
        username || null,
        firstName || null,
        lastName || null,
        occupation || null,
        languageInterest || null,
        role || 'mentee',
        gender || null,
        JSON.stringify(dialectsKnown || []),
        intent || null,
        JSON.stringify(offerings || []),
        JSON.stringify(availability || []),
        JSON.stringify(formats || []),
        region || null,
        JSON.stringify(interests || []),
        proficiency || null,
        bio || null,
        huayKuan || null,
        heritageStory || null,
        !!leaderboardOptOut,
        decoded.userId,
      ]
    );

    return Response.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error('Error updating profile:', err);
    return Response.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
