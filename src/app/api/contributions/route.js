import { query, withTransaction } from '@/lib/db';
import { requireAuth, requireActiveAuth } from '@/lib/auth';
import { assertUnderLimit } from '@/lib/rateLimit';
import { dialects } from '@/data/staticData';
import { insertVariant, resolveContributorName } from '@/lib/variants';
import { awardSubmitXp, xpByContribution } from '@/lib/contribXp';
import { CONTRIB_XP, RECORDINGS_PER_HOUR, RECORDINGS_PER_DAY, CONTRIBUTIONS_PER_HOUR } from '@/data/contribRules';
import { safely } from '@/lib/savepoint';
import { keepStreak } from '@/lib/streak';
import { requireGuidelines, guidelinesResponse } from '@/lib/safety';
import { recordableEntry } from '@/lib/recordable';
import { sprintCard, isSprintId, SPRINT_PREFIX } from '@/lib/sprint';
import { ownVoice } from '@/lib/ownVoice';
import { VOICE_COLUMNS, voicePrivateBecause } from '@/lib/voice';
import { normalizeAudioMimeType, validateAudioFields } from '@/lib/audioUpload';
import { normalizePhotoMimeType, validatePhotoFields } from '@/lib/photoUpload';
import { findExistingRecording, ALREADY_RECORDED_MESSAGE } from '@/lib/oneRecording';

const VALID_DIALECTS = dialects.map(d => d.id);
const VALID_TYPES = ['correction', 'new_word', 'usage_example', 'error_flag', 'pronunciation_audio', 'interpretation'];
const VALID_CORRECTION_FIELDS = ['spelling', 'romanisation', 'definition', 'usage_context'];
// These four are additive — they coexist with the entry rather than
// replacing it — so the community's votes decide their fate instead of a
// custodian queue: they publish (word_variants + status='published')
// immediately on submit. 'new_word' mints a brand-new dictionary card and
// 'error_flag' is a takedown report, so both still need a human at
// api/contributions/[id]/review/route.js.
const INSTANT_PUBLISH_TYPES = ['correction', 'usage_example', 'pronunciation_audio', 'interpretation'];
function validatePayload(type, payload) {
  if (!payload || typeof payload !== 'object') return 'Missing payload';
  if (type === 'correction') {
    if (!VALID_CORRECTION_FIELDS.includes(payload.field)) return 'Invalid correction field';
    if (!payload.proposedValue) return 'proposedValue is required';
  } else if (type === 'new_word') {
    if (!payload.romanized && !payload.traditional) return 'A new word needs at least a romanized or traditional form';
  } else if (type === 'usage_example') {
    if (!payload.exampleText) return 'exampleText is required';
  } else if (type === 'error_flag') {
    if (!payload.description) return 'description is required';
  } else if (type === 'interpretation') {
    if (!payload.meaning) return 'meaning is required';
  }
  // pronunciation_audio: payload only carries an optional contextNote —
  // the actual audio is validated separately in POST (audioData/
  // audioMimeType/durationMs are top-level fields, not part of payload).
  return null;
}

// POST — submit a contribution (correction, new word, usage example, error
// flag, pronunciation, or interpretation)
// Contributing counts as a streak day (see src/lib/streak.js). Optional:
// if it fails, the contribution still saves.
function keepStreakSafely(client, userId) {
  return safely(client, 'streak', () => keepStreak((text, params) => client.query(text, params), userId), null);
}

export async function POST(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const body = await req.json();
    const { type, wordId, dialect, reason, audioData, audioMimeType, durationMs, photoData, photoMimeType } = body;
    // audioClipId and photoId are only ever set by the server, after it stores
    // the media; never accept them from the client.
    const payload = body.payload && typeof body.payload === 'object' ? { ...body.payload } : body.payload;
    if (payload && typeof payload === 'object') {
      delete payload.audioClipId;
      delete payload.photoId;
      delete payload.audioPrivate; // set below, from the member's age and voice answer
      delete payload.fix; // only api/review/fix may mark a custodian's fix
    }

    if (!VALID_TYPES.includes(type)) {
      return Response.json({ error: 'Invalid contribution type' }, { status: 400 });
    }
    // Anything that can go public needs the guidelines first. A flag on a
    // word only reaches custodians, so it doesn't.
    if (type !== 'error_flag') {
      const g = await requireGuidelines(decoded.userId);
      if (g) return guidelinesResponse(g);
    }
    if (!VALID_DIALECTS.includes(dialect)) {
      return Response.json({ error: 'Invalid dialect' }, { status: 400 });
    }
    if (type !== 'new_word' && type !== 'error_flag' && !wordId) {
      return Response.json({ error: 'wordId is required for this contribution type' }, { status: 400 });
    }
    const payloadError = validatePayload(type, payload);
    if (payloadError) {
      return Response.json({ error: payloadError }, { status: 400 });
    }

    const rateLimited = await assertUnderLimit({
      userId: decoded.userId, table: 'contributions', windowMs: 60 * 60 * 1000, max: CONTRIBUTIONS_PER_HOUR,
    });
    if (rateLimited) return Response.json({ error: rateLimited.error }, { status: rateLimited.status });

    // A new word may arrive with its own recording and/or photo; both are held
    // with the pending word and published alongside it if a custodian approves.
    const newWordAudio = type === 'new_word' && audioData != null;
    if (newWordAudio) {
      const audioError = validateAudioFields(audioData, audioMimeType, durationMs);
      if (audioError) return Response.json({ error: audioError }, { status: 400 });
    }
    const newWordPhoto = type === 'new_word' && photoData != null;
    if (newWordPhoto) {
      const photoError = validatePhotoFields(photoData, photoMimeType);
      if (photoError) return Response.json({ error: photoError }, { status: 400 });
    }

    // Their own voice: public, or only for the people checking words.
    const voicePrivate = (type === 'pronunciation_audio' || newWordAudio)
      ? voicePrivateBecause((await query(`SELECT ${VOICE_COLUMNS} FROM users WHERE id = $1`, [decoded.userId])).rows[0])
      : null;

    if (type === 'pronunciation_audio') {
      const audioRateLimited = await assertUnderLimit({
        userId: decoded.userId, table: 'contributions', windowMs: 60 * 60 * 1000, max: RECORDINGS_PER_HOUR,
        extraWhere: 'AND type = $3', extraParams: ['pronunciation_audio'],
      }) || await assertUnderLimit({
        userId: decoded.userId, table: 'contributions', windowMs: 24 * 60 * 60 * 1000, max: RECORDINGS_PER_DAY,
        extraWhere: 'AND type = $3', extraParams: ['pronunciation_audio'],
      });
      if (audioRateLimited) return Response.json({ error: audioRateLimited.error }, { status: audioRateLimited.status });

      const audioError = validateAudioFields(audioData, audioMimeType, durationMs);
      if (audioError) {
        return Response.json({ error: audioError }, { status: 400 });
      }

      // Server builds the payload itself — only contextNote comes from the
      // client; audioClipId is set after the clip is inserted, never trusted
      // from the request. A public recording publishes instantly, so its
      // word_variants row is created in the same transaction as the
      // contribution + clip, never orphaned. A private one (lib/voice.js) is
      // 'review_only' and never gets one.
      // Lock the user row first so each member can submit at most one active
      // audio recording per word listing (across equivalent sprint/dictionary IDs).
      const result = await withTransaction(async (client) => {
        const q = (text, params) => client.query(text, params);
        const userRow = (await client.query(`SELECT ${VOICE_COLUMNS} FROM users WHERE id = $1 FOR UPDATE`, [decoded.userId])).rows[0];
        const existing = await findExistingRecording(q, decoded.userId, dialect, wordId);
        if (existing) {
          return { conflict: true, existing };
        }

        const now = voicePrivateBecause(userRow);
        const isPrivate = !!(voicePrivate || now);

        const contributionResult = await client.query(
          `INSERT INTO contributions (user_id, type, word_id, dialect, payload, reason, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING id`,
          [decoded.userId, type, wordId, dialect, JSON.stringify({ contextNote: payload?.contextNote || null }), reason || null, isPrivate ? 'review_only' : 'published']
        );
        const contributionId = contributionResult.rows[0].id;

        const clipResult = await client.query(
          `INSERT INTO audio_clips (contribution_id, mime_type, data, duration_ms) VALUES ($1, $2, $3, $4) RETURNING id`,
          [contributionId, normalizeAudioMimeType(audioMimeType), audioData, Math.round(durationMs)]
        );
        const audioClipId = clipResult.rows[0].id;

        const updated = await client.query(
          `UPDATE contributions SET payload = payload || $1::jsonb WHERE id = $2
           RETURNING id, user_id, type, word_id, dialect, payload, reason, status, review_note, reviewed_at, created_at`,
          [JSON.stringify({ audioClipId }), contributionId]
        );
        const contribution = updated.rows[0];

        if (!isPrivate) {
          const contributorName = await resolveContributorName(decoded.userId, client);
          await insertVariant(contribution, contributorName, {}, client);
        }

        const xpAwarded = await awardSubmitXp(client, decoded.userId, contribution);
        const streak = await keepStreakSafely(client, decoded.userId);
        return { contribution: { ...contribution, xpAwarded, xpOnConfirm: contribution.status === 'review_only' ? 0 : CONTRIB_XP[type].confirmed, streak } };
      });

      if (result.conflict) {
        return Response.json(
          { error: ALREADY_RECORDED_MESSAGE, code: 'ALREADY_RECORDED', existing: result.existing },
          { status: 409 }
        );
      }

      return Response.json(result.contribution, { status: 201 });
    }

    const isInstant = INSTANT_PUBLISH_TYPES.includes(type);

    // Wrapped in a transaction so an instant-publish contribution never
    // exists without its word_variants row (mirrors the audio branch above).
    const contribution = await withTransaction(async (client) => {
      const result = await client.query(
        `INSERT INTO contributions (user_id, type, word_id, dialect, payload, reason, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, user_id, type, word_id, dialect, payload, reason, status, review_note, reviewed_at, created_at`,
        [decoded.userId, type, wordId || null, dialect, JSON.stringify(payload || {}), reason || null, isInstant ? 'published' : 'pending']
      );
      let contribution = result.rows[0];

      if (newWordAudio) {
        const clip = await client.query(
          `INSERT INTO audio_clips (contribution_id, mime_type, data, duration_ms) VALUES ($1, $2, $3, $4) RETURNING id`,
          [contribution.id, normalizeAudioMimeType(audioMimeType), audioData, Math.round(durationMs)]
        );
        const updated = await client.query(
          `UPDATE contributions SET payload = payload || $1::jsonb WHERE id = $2
           RETURNING id, user_id, type, word_id, dialect, payload, reason, status, review_note, reviewed_at, created_at`,
          // audioPrivate: approving the word never publishes this recording.
          [JSON.stringify({ audioClipId: clip.rows[0].id, ...(voicePrivate ? { audioPrivate: true } : {}) }), contribution.id]
        );
        contribution = updated.rows[0];
      }

      if (newWordPhoto) {
        const photoRow = await client.query(
          `INSERT INTO word_photos (contribution_id, mime_type, data) VALUES ($1, $2, $3) RETURNING id`,
          [contribution.id, normalizePhotoMimeType(photoMimeType), photoData]
        );
        const updated = await client.query(
          `UPDATE contributions SET payload = payload || $1::jsonb WHERE id = $2
           RETURNING id, user_id, type, word_id, dialect, payload, reason, status, review_note, reviewed_at, created_at`,
          [JSON.stringify({ photoId: photoRow.rows[0].id }), contribution.id]
        );
        contribution = updated.rows[0];
      }

      if (isInstant) {
        const contributorName = await resolveContributorName(decoded.userId, client);
        await insertVariant(contribution, contributorName, {}, client);
      }

      const rules = CONTRIB_XP[type];
      const xpAwarded = await awardSubmitXp(client, decoded.userId, contribution);
      const streak = await keepStreakSafely(client, decoded.userId);
      return { ...contribution, xpAwarded, xpOnConfirm: rules.confirmed + (newWordAudio && rules.audioBonus ? rules.audioBonus : 0), streak };
    });

    return Response.json(contribution, { status: 201 });
  } catch (err) {
    console.error('Error creating contribution:', err);
    return Response.json({ error: 'Failed to submit contribution' }, { status: 500 });
  }
}

// GET — the caller's own submissions, newest first.
// With ?wordId=...&dialect=..., returns { existing } for fast one-recording checks.
export async function GET(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const { searchParams } = new URL(req.url);
    const checkWordId = searchParams.get('wordId');
    const checkDialect = searchParams.get('dialect');
    if (checkWordId && checkDialect) {
      const existing = await findExistingRecording(query, decoded.userId, checkDialect, checkWordId);
      return Response.json({ existing }, { status: 200 });
    }
    // wv.xp_awarded/score: a 'published' contribution doesn't earn XP until
    // the community upvotes it to net +1 (api/recordings/vote/route.js), so
    // the caller's own submissions list needs this to show real status
    // rather than assuming "published" means "paid out".
    const result = await query(
      `SELECT c.id, c.type, c.word_id, c.dialect, c.payload, c.reason, c.status, c.review_note, c.reviewed_at, c.created_at, ac.duration_ms, ac.id AS clip_id, c.family_link_id IS NOT NULL AS family,
              wv.xp_awarded, COALESCE(rv.up, 0) - COALESCE(rv.down, 0) AS score
       FROM contributions c
       LEFT JOIN audio_clips ac ON ac.contribution_id = c.id
       LEFT JOIN word_variants wv ON wv.contribution_id = c.id
       LEFT JOIN (
         SELECT variant_id,
                COUNT(*) FILTER (WHERE value = 1) AS up,
                COUNT(*) FILTER (WHERE value = -1) AS down
         FROM recording_votes GROUP BY variant_id
       ) rv ON rv.variant_id = wv.id
       WHERE c.user_id = $1 ORDER BY c.created_at DESC`,
      [decoded.userId]
    );

    // Net XP each submission has earned so far (both shares, minus any
    // clawback), so the list can say exactly what each one paid.
    const earned = await xpByContribution(query, result.rows.map(r => r.id));
    // The word's name for the member's list: lesson phrases and sprint words
    // aren't in the dictionary the page loads, so name them here.
    const wordLabel = r => {
      if (!r.word_id) return null;
      if (isSprintId(r.word_id)) {
        const c = sprintCard(r.dialect, r.word_id.slice(SPRINT_PREFIX.length));
        return c ? [c.characters, c.romanisation || c.english].filter(Boolean).join(' ') : null;
      }
      const w = recordableEntry(r.word_id);
      return w ? [w.headword?.traditional, w.headword?.romanized].filter(Boolean).join(' ') : null;
    };
    const voice = await ownVoice(query, result.rows);
    const rows = result.rows.map(({ clip_id, ...r }) => ({ ...r, xp_earned: earned[r.id] || 0, word_label: wordLabel(r), voice: voice.get(r.id) || null }));
    return Response.json(rows, { status: 200 });
  } catch (err) {
    console.error('Error fetching contributions:', err);
    return Response.json({ error: 'Failed to fetch contributions' }, { status: 500 });
  }
}
