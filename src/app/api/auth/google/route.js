import { query } from '@/lib/db';
import { JUST_JOINED_SQL } from '@/lib/auth';
import jwt from 'jsonwebtoken';
import { getAvatar } from '@/lib/avatar';
import { voicePrivateBecause } from '@/lib/voice';
import { countReferral } from '@/lib/referral';
import { ageFromBirth, validBirth, MIN_ACCOUNT_AGE } from '@/lib/age';

// Verify the Google ID token against Google's tokeninfo endpoint rather than
// trusting a local base64 decode — an unverified credential is forgeable by
// anyone, which would allow signing in as an arbitrary email. tokeninfo
// checks the signature, expiry, and issuer for us; we additionally pin the
// audience to OUR client id so tokens minted for other apps are rejected.
async function verifyGoogleCredential(credential) {
  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
    { cache: 'no-store' }
  );
  if (!res.ok) return null;
  const payload = await res.json();
  const allowedAudiences = [
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    process.env.GOOGLE_IOS_CLIENT_ID,
    process.env.GOOGLE_ANDROID_CLIENT_ID,
  ].filter(Boolean);
  if (allowedAudiences.length === 0 || !allowedAudiences.includes(payload.aud)) return null;
  if (!payload.email || payload.email_verified !== 'true') return null;
  // Never split the full name: in "Tan Ah Hock" the first word is the family
  // name, which would then show in public next to recordings. No given name
  // from Google means the person types it themself.
  return {
    email: payload.email,
    firstName: payload.given_name || '',
    lastName: payload.family_name || '',
    picture: payload.picture || null,
  };
}

function signToken(userId, email) {
  if (!process.env.JWT_SECRET) {
    // Refuse to mint tokens with a guessable secret — a hardcoded fallback
    // here would make every session forgeable.
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign(
    { userId, email },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
}

function userResponse(row, picture) {
  return {
    id: row.id,
    email: row.email,
    username: row.username,
    firstName: row.first_name,
    lastName: row.last_name,
    birthYear: row.birth_year,
    voicePrivate: voicePrivateBecause(row),
    occupation: row.occupation,
    role: row.role || 'mentee',
    gender: row.gender,
    languageInterest: row.dialect_group || 'Hokkien',
    dialectPicked: !!row.dialect_group,
    justJoined: !!row.just_joined,
    avatar: getAvatar(row.gender, row.role || 'mentee'),
    dialectsKnown: row.dialects_known || [],
    intent: row.intent,
    offerings: row.offerings || [],
    availability: row.availability || [],
    formats: row.formats || [],
    region: row.region,
    interests: row.interests || [],
    proficiency: row.proficiency,
    bio: row.bio,
    huayKuan: row.huay_kuan,
    verified: !!row.verified,
    custodianDialects: row.custodian_dialects || [],
    accountType: row.account_type || 'user',
    // The app saves these back, so leaving one out here would erase it.
    progress: row.progress || {},
    heritageStory: row.heritage_story || '',
    leaderboardOptOut: !!row.leaderboard_opt_out,
  };
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { credential, profileData, from } = body;
    // The neutral age screen's answer (month + year). The sign-in button is
    // only shown after a 13+ answer; the server checks again.
    const birth = validBirth(body.birth?.birthYear, body.birth?.birthMonth)
      ? { year: Number(body.birth.birthYear), month: Number(body.birth.birthMonth) }
      : null;
    if (birth && ageFromBirth(birth.year, birth.month) < MIN_ACCOUNT_AGE) {
      return Response.json({ error: 'too_young' }, { status: 403 });
    }

    if (!credential) {
      return Response.json({ error: 'Missing Google credential' }, { status: 400 });
    }

    let googleData = null;
    try {
      googleData = await verifyGoogleCredential(credential);
    } catch (e) {
      console.error('Google tokeninfo verification failed:', e);
    }
    if (!googleData) {
      return Response.json({ error: 'Invalid Google credential' }, { status: 401 });
    }

    const existing = await query(
      `SELECT id, email, username, first_name, last_name, birth_year, birth_month, voice_public, occupation, dialect_group, role, gender, dialects_known,
       intent, offerings, availability, formats, region, interests, proficiency, bio, huay_kuan, verified,
       custodian_dialects, account_type, deactivated, progress, heritage_story, leaderboard_opt_out, ${JUST_JOINED_SQL} AS just_joined
       FROM users WHERE email = $1`,
      [googleData.email]
    );

    if (existing.rows.length > 0) {
      const row = existing.rows[0];
      if (row.deactivated) {
        return Response.json({ error: 'This account has been deactivated' }, { status: 403 });
      }
      // A member from before the age screen: keep the answer they just gave.
      if (row.birth_year == null && birth) {
        await query('UPDATE users SET birth_year = $1, birth_month = $2 WHERE id = $3', [birth.year, birth.month, row.id]);
        row.birth_year = birth.year;
        row.birth_month = birth.month;
      }
      const token = signToken(row.id, row.email);
      return Response.json({ token, user: userResponse(row, googleData.picture) }, { status: 200 });
    }

    // New accounts need the age screen's answer (13 and over, checked above).
    if (!birth) {
      return Response.json({ error: 'Please answer the age question first, then sign in again.' }, { status: 400 });
    }

    if (!profileData) {
      return Response.json({ needsProfile: true, googleData }, { status: 200 });
    }

    const {
      username, occupation, languageInterest, role, gender, firstName, lastName, dialectsKnown,
      intent, offerings, availability, formats, region, interests, proficiency, bio, huayKuan,
    } = profileData;
    const result = await query(
      `INSERT INTO users (email, username, first_name, last_name, occupation, dialect_group, role, gender, dialects_known, password_hash,
       intent, offerings, availability, formats, region, interests, proficiency, bio, huay_kuan, verified, birth_year, birth_month)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
       RETURNING id, email, username, first_name, last_name, birth_year, birth_month, voice_public, occupation, dialect_group, role, gender, dialects_known,
       intent, offerings, availability, formats, region, interests, proficiency, bio, huay_kuan, verified,
       custodian_dialects, account_type, progress, heritage_story, leaderboard_opt_out, true AS just_joined`,
      [
        googleData.email,
        username || null,
        firstName || googleData.firstName,
        // Blank means they left it out; don't fill it in from Google.
        lastName ?? googleData.lastName,
        occupation || null,
        languageInterest || 'Hokkien',
        role || 'mentee',
        gender || null,
        JSON.stringify(dialectsKnown || []),
        'google-oauth',
        intent || null,
        JSON.stringify(offerings || []),
        JSON.stringify(availability || []),
        JSON.stringify(formats || []),
        region || null,
        JSON.stringify(interests || []),
        proficiency || null,
        bio || null,
        huayKuan || null,
        false,
        birth.year,
        birth.month,
      ]
    );

    const row = result.rows[0];
    // A new account from one of our own links: add one to that link's
    // sign-up total for today. The label is not stored with the account.
    await countReferral(from, 'signup');
    const token = signToken(row.id, row.email);
    return Response.json({ token, user: userResponse(row, googleData.picture) }, { status: 201 });
  } catch (error) {
    console.error('Google OAuth error:', error);
    if (error.message === 'JWT_SECRET is not configured') {
      return Response.json({ error: 'Sign-in is not configured on the server' }, { status: 500 });
    }
    return Response.json({ error: 'Authentication failed', detail: error.message }, { status: 500 });
  }
}
