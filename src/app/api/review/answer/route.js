import { query, withTransaction } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';
import { VOICE_COLUMNS, isAdult } from '@/lib/voice';
import { assertUnderLimit } from '@/lib/rateLimit';
import { safely } from '@/lib/savepoint';
import { keepStreak } from '@/lib/streak';
import { insertVariant, resolveContributorName } from '@/lib/variants';
import { awardSubmitXp, awardCheckXp } from '@/lib/contribXp';
import { normalizeAudioMimeType, validateAudioFields } from '@/lib/audioUpload';
import { ANSWERS, PROBLEMS, REVIEW_XP, REVIEWS_PER_DAY, getEntry, entryHash } from '@/lib/review';
import { findExistingRecording, ALREADY_RECORDED_MESSAGE } from '@/lib/oneRecording';

// POST — save one answer from /check, with an optional recording.
// { entryId, answer: correct|not_quite|dont_know, problem?: word|sound|meaning,
//   othersSayItToo?: boolean, heardContributionId?: number,
//   audioData?, audioMimeType?, durationMs? }
//
// - counted: true only when the checker is a custodian of the entry's
//   dialect (GM decision on the owner's behalf: only custodians move the
//   "Checked by…" label; members' answers flag words and supply recordings).
// - A recording is public (a word_variants row, as today) only if the
//   checker said learners may hear their voice AND is known to be 18+.
//   Otherwise it's saved 'review_only': custodians of that dialect can hear
//   it, the public never can.
// - REVIEW_XP per check, as Builder points, up to DAILY_CHECK_XP_CAP a day, and the day counts for the streak.
export async function POST(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  const userId = decoded.userId;

  try {
    const body = await req.json().catch(() => ({}));
    const entry = getEntry(body?.entryId);
    if (!entry) return Response.json({ error: 'That word is no longer in the dictionary' }, { status: 404 });
    if (!ANSWERS.includes(body.answer)) return Response.json({ error: 'Invalid answer' }, { status: 400 });
    const problem = body.answer === 'not_quite' && PROBLEMS.includes(body.problem) ? body.problem : null;
    const othersSayItToo = body.answer === 'not_quite' && typeof body.othersSayItToo === 'boolean' ? body.othersSayItToo : null;

    const hasAudio = body.audioData != null;
    if (hasAudio) {
      const audioError = validateAudioFields(body.audioData, body.audioMimeType, body.durationMs);
      if (audioError) return Response.json({ error: audioError }, { status: 400 });
    }

    const limited = await assertUnderLimit({
      userId, table: 'entry_reviews', windowMs: 24 * 60 * 60 * 1000, max: REVIEWS_PER_DAY, userColumn: 'reviewer_id',
    });
    if (limited) return Response.json({ error: "That's a lot for one day. Thank you! Please come back tomorrow." }, { status: 429 });

    const me = (await query(`SELECT account_type, custodian_dialects, ${VOICE_COLUMNS} FROM users WHERE id = $1`, [userId])).rows[0];
    const counted = me?.account_type === 'admin' || (me?.custodian_dialects || []).includes(entry.dialect);
    // Known adult only (from the age screen's birth month and year).
    const publicVoice = me?.voice_public === true && isAdult(me);

    // The recording they listened to, if any, must be a recording of this word.
    let heardId = null;
    let heardOther = false;
    if (Number.isInteger(body.heardContributionId)) {
      const heard = await query(
        `SELECT id, user_id FROM contributions WHERE id = $1 AND word_id = $2 AND type = 'pronunciation_audio'`,
        [body.heardContributionId, entry.id]
      );
      if (heard.rows[0]) { heardId = heard.rows[0].id; heardOther = heard.rows[0].user_id !== userId; }
    }

    const covers = body.answer === 'correct' ? ['word', 'meaning', ...(heardOther ? ['sound'] : [])] : [];

    const saved = await withTransaction(async (client) => {
      let recordingId = null;
      let recordingPublic = false;
      if (hasAudio) {
        await client.query(`SELECT id FROM users WHERE id = $1 FOR UPDATE`, [userId]);
        const existing = await findExistingRecording((t, p) => client.query(t, p), userId, entry.dialect, entry.id);
        if (existing) {
          return { conflict: true, existing };
        }
        const note = body.answer === 'not_quite' && othersSayItToo ? 'Also said this way' : null;
        const c = await client.query(
          `INSERT INTO contributions (user_id, type, word_id, dialect, payload, reason, status)
           VALUES ($1, 'pronunciation_audio', $2, $3, $4, 'word check', $5)
           RETURNING id`,
          [userId, entry.id, entry.dialect, JSON.stringify({ contextNote: note, fromCheck: true }), publicVoice ? 'published' : 'review_only']
        );
        recordingId = c.rows[0].id;
        const clip = await client.query(
          `INSERT INTO audio_clips (contribution_id, mime_type, data, duration_ms) VALUES ($1, $2, $3, $4) RETURNING id`,
          [recordingId, normalizeAudioMimeType(body.audioMimeType), body.audioData, Math.round(body.durationMs)]
        );
        const upd = await client.query(
          `UPDATE contributions SET payload = payload || $1::jsonb WHERE id = $2
           RETURNING id, user_id, type, word_id, dialect, payload, status`,
          [JSON.stringify({ audioClipId: clip.rows[0].id }), recordingId]
        );
        const contribution = upd.rows[0];
        if (publicVoice) {
          await insertVariant(contribution, await resolveContributorName(userId, client), {}, client);
          recordingPublic = true;
        }
        await awardSubmitXp(client, userId, contribution);
      }

      const r = await client.query(
        `INSERT INTO entry_reviews (entry_id, entry_hash, dialect, reviewer_id, screen, counted, heard_contribution_id, heard_other,
                                    answer, problem, others_say_it_too, recording_id, covers)
         VALUES ($1, $2, $3, $4, 'family', $5, $6, $7, $8, $9, $10, $11, $12)
         RETURNING id, created_at`,
        [entry.id, entryHash(entry), entry.dialect, userId, counted, heardId, heardOther,
          body.answer, problem, othersSayItToo, recordingId, covers]
      );
      const reviewId = r.rows[0].id;

      const xpAwarded = await awardCheckXp(client, userId, reviewId, REVIEW_XP);
      await safely(client, 'streak', () => keepStreak((t, p) => client.query(t, p), userId), null);

      return { id: reviewId, counted, recordingId, recordingPublic, xpAwarded };
    });

    if (saved.conflict) {
      return Response.json(
        { error: ALREADY_RECORDED_MESSAGE, code: 'ALREADY_RECORDED', existing: saved.existing },
        { status: 409 }
      );
    }

    return Response.json(saved, { status: 201 });
  } catch (err) {
    console.error('Error saving a check:', err);
    return Response.json({ error: "Couldn't save that. Please try again." }, { status: 500 });
  }
}
