import { query } from '@/lib/db';
import { JUST_JOINED_SQL } from '@/lib/auth';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { getAvatar } from '@/lib/avatar';
import { voicePrivateBecause } from '@/lib/voice';
import { countReferral } from '@/lib/referral';
import { ageFromBirth, validBirth, MIN_ACCOUNT_AGE } from '@/lib/age';

let appleKeysCache = { keys: null, fetchedAt: 0 };
const KEYS_TTL_MS = 60 * 60 * 1000;

async function getApplePublicKeys() {
  if (appleKeysCache.keys && Date.now() - appleKeysCache.fetchedAt < KEYS_TTL_MS) {
    return appleKeysCache.keys;
  }
  const res = await fetch('https://appleid.apple.com/auth/keys', { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch Apple public keys');
  const { keys } = await res.json();
  appleKeysCache = { keys, fetchedAt: Date.now() };
  return keys;
}

async function verifyAppleIdentityToken(identityToken) {
  const decodedHeader = jwt.decode(identityToken, { complete: true });
  if (!decodedHeader?.header?.kid) return null;

  const keys = await getApplePublicKeys();
  const jwk = keys.find((k) => k.kid === decodedHeader.header.kid);
  if (!jwk) return null;

  const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
  const allowedAudiences = [
    process.env.APPLE_CLIENT_ID,
    process.env.APPLE_BUNDLE_ID || 'sg.tiagong.app',
  ].filter(Boolean);

  const payload = jwt.verify(identityToken, publicKey, {
    algorithms: ['RS256'],
    issuer: 'https://appleid.apple.com',
    audience: allowedAudiences,
  });

  if (!payload?.sub) return null;
  return {
    sub: payload.sub,
    email: payload.email || null,
    emailVerified: payload.email_verified === true || payload.email_verified === 'true',
  };
}

function signToken(userId, email) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign({ userId, email }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

function userResponse(row) {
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
    progress: row.progress || {},
    heritageStory: row.heritage_story || '',
    leaderboardOptOut: !!row.leaderboard_opt_out,
  };
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { identityToken, fullName, profileData, from } = body;

    const birth = validBirth(body.birth?.birthYear, body.birth?.birthMonth)
      ? { year: Number(body.birth.birthYear), month: Number(body.birth.birthMonth) }
      : null;
    if (birth && ageFromBirth(birth.year, birth.month) < MIN_ACCOUNT_AGE) {
      return Response.json({ error: 'too_young' }, { status: 403 });
    }

    if (!identityToken) {
      return Response.json({ error: 'Missing Apple identity token' }, { status: 400 });
    }

    let appleData = null;
    try {
      appleData = await verifyAppleIdentityToken(identityToken);
    } catch (e) {
      console.error('Apple token verification failed:', e.message);
    }
    if (!appleData) {
      return Response.json({ error: 'Invalid Apple identity token' }, { status: 401 });
    }

    // Match by apple_sub first, then by email (linking existing Google user seamlessly)
    let existing = await query(
      `SELECT id, email, username, first_name, last_name, birth_year, birth_month, voice_public, occupation, dialect_group, role, gender, dialects_known,
       intent, offerings, availability, formats, region, interests, proficiency, bio, huay_kuan, verified,
       custodian_dialects, account_type, deactivated, apple_sub, progress, heritage_story, leaderboard_opt_out, ${JUST_JOINED_SQL} AS just_joined
       FROM users WHERE apple_sub = $1`,
      [appleData.sub]
    );

    if (existing.rows.length === 0 && appleData.email) {
      existing = await query(
        `SELECT id, email, username, first_name, last_name, birth_year, birth_month, voice_public, occupation, dialect_group, role, gender, dialects_known,
         intent, offerings, availability, formats, region, interests, proficiency, bio, huay_kuan, verified,
         custodian_dialects, account_type, deactivated, apple_sub, progress, heritage_story, leaderboard_opt_out, ${JUST_JOINED_SQL} AS just_joined
         FROM users WHERE email = $1`,
        [appleData.email]
      );
      if (existing.rows.length > 0 && !existing.rows[0].apple_sub) {
        await query(`UPDATE users SET apple_sub = $1 WHERE id = $2`, [appleData.sub, existing.rows[0].id]);
      }
    }

    if (existing.rows.length > 0) {
      const row = existing.rows[0];
      if (row.deactivated) {
        return Response.json({ error: 'This account has been deactivated' }, { status: 403 });
      }
      if (row.birth_year == null && birth) {
        await query('UPDATE users SET birth_year = $1, birth_month = $2 WHERE id = $3', [birth.year, birth.month, row.id]);
        row.birth_year = birth.year;
        row.birth_month = birth.month;
      }
      const token = signToken(row.id, row.email);
      return Response.json({ token, user: userResponse(row) }, { status: 200 });
    }

    if (!birth) {
      return Response.json({ error: 'Please answer the age question first, then sign in again.' }, { status: 400 });
    }

    const firstNameHint = fullName?.givenName || '';
    const lastNameHint = fullName?.familyName || '';
    const resolvedEmail = appleData.email || `${appleData.sub}@privaterelay.appleid.com`;

    if (!profileData) {
      return Response.json(
        {
          needsProfile: true,
          appleData: {
            email: resolvedEmail,
            firstName: firstNameHint,
            lastName: lastNameHint,
          },
        },
        { status: 200 }
      );
    }

    const {
      username, occupation, languageInterest, role, gender, firstName, lastName, dialectsKnown,
      intent, offerings, availability, formats, region, interests, proficiency, bio, huayKuan,
    } = profileData;

    const result = await query(
      `INSERT INTO users (email, apple_sub, username, first_name, last_name, occupation, dialect_group, role, gender, dialects_known, password_hash,
       intent, offerings, availability, formats, region, interests, proficiency, bio, huay_kuan, verified, birth_year, birth_month)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)
       RETURNING id, email, username, first_name, last_name, birth_year, birth_month, voice_public, occupation, dialect_group, role, gender, dialects_known,
       intent, offerings, availability, formats, region, interests, proficiency, bio, huay_kuan, verified,
       custodian_dialects, account_type, progress, heritage_story, leaderboard_opt_out, true AS just_joined`,
      [
        resolvedEmail,
        appleData.sub,
        username || null,
        firstName || firstNameHint,
        lastName ?? lastNameHint,
        occupation || null,
        languageInterest || 'Hokkien',
        role || 'mentee',
        gender || null,
        JSON.stringify(dialectsKnown || []),
        'apple-oauth',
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
    await countReferral(from, 'signup');
    const token = signToken(row.id, row.email);
    return Response.json({ token, user: userResponse(row) }, { status: 201 });
  } catch (error) {
    console.error('Apple OAuth error:', error);
    if (error.message === 'JWT_SECRET is not configured') {
      return Response.json({ error: 'Sign-in is not configured on the server' }, { status: 500 });
    }
    return Response.json({ error: 'Authentication failed', detail: error.message }, { status: 500 });
  }
}
