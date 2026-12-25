import { withTransaction, query } from '@/lib/db';
import { recordableEntry } from '@/lib/recordable';
import { isSprintId, sprintCard, SPRINT_PREFIX } from '@/lib/sprint';
import { validateAudioFields, normalizeAudioMimeType } from '@/lib/audioUpload';
import {
  heldCount, guestKey, dropOldGuestKeys, cleanNickname, HELD_CAP, CONSENT_VERSION, GUEST_PER_DAY, GUEST_SITE_PER_DAY, GUEST_PER_WORD,
  newToken, hashToken, validTokenShape,
} from '@/lib/familyLink';
import { guestRecordingOn } from '@/lib/guestRecording';

// POST — "Record 1 word" without signing in (elder-first plan item 3;
// ops/tech/family-link.md "Guest recordings"). Body: {adult: true,
// voicePublic, audioData, audioMimeType, durationMs}. Saved as a held
// ('pending') recording with no owner; public only after an admin or that
// dialect's custodian approves it, and only if voicePublic. Each one keeps
// its own consent record: 18+, the answer, the wording's version, the time.
// Returns the delete code for the guest's visit, made here and stored only
// as a hash. Sending it back as `visitCode` puts the next word under the
// same code.
// Refused unless guest recording is on (lib/guestRecording.js).
// Limits: 5 a day per phone/network, 100 a day site-wide, 3 held guest
// clips per word, and the shared 300 held-clip cap.
export async function POST(req, { params }) {
  const headers = { 'Cache-Control': 'no-store' };
  if (!guestRecordingOn()) return Response.json({ error: 'Sign in to record' }, { status: 403, headers });
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    // A dictionary word, a lesson phrase, or a sprint word ('sprint:<concept id>' + dialect).
    const decoded = decodeURIComponent(id);
    let entry = null;
    if (isSprintId(decoded)) {
      const card = sprintCard(String(body.dialect || ''), decoded.slice(SPRINT_PREFIX.length));
      if (card) entry = { id: card.id, dialect: card.dialect };
    } else {
      entry = recordableEntry(decoded);
    }
    if (!entry) return Response.json({ error: 'Word not found' }, { status: 404, headers });
    if (body.adult !== true) return Response.json({ error: 'The speaker must be 18 or older' }, { status: 400, headers });
    if (typeof body.voicePublic !== 'boolean') return Response.json({ error: 'voicePublic is required' }, { status: 400, headers });
    const audioError = validateAudioFields(body.audioData, body.audioMimeType, body.durationMs);
    if (audioError) return Response.json({ error: audioError }, { status: 400, headers });

    if (await heldCount() >= HELD_CAP) return Response.json({ state: 'full' }, { status: 503, headers });
    const key = guestKey(req);
    const counts = (await query(
      `SELECT
         COUNT(*) FILTER (WHERE payload->>'guestKey' = $1)::int AS mine,
         COUNT(*) FILTER (WHERE word_id = $2 AND dialect = $3 AND status = 'pending')::int AS this_word,
         COUNT(*)::int AS site
       FROM contributions
      WHERE payload->>'source' = 'guest' AND created_at > CURRENT_TIMESTAMP - INTERVAL '1 day'`,
      [key, entry.id, entry.dialect]
    )).rows[0];
    if (counts.mine >= GUEST_PER_DAY || counts.site >= GUEST_SITE_PER_DAY) {
      return Response.json({ state: 'limit' }, { status: 429, headers });
    }
    if (counts.this_word >= GUEST_PER_WORD) return Response.json({ state: 'enough' }, { status: 409, headers });

    const { contributionId, deleteToken } = await withTransaction(async (client) => {
      // Only a code we gave out and still know is reused, so a page can't
      // choose a weak one.
      const known = validTokenShape(body.visitCode) && (await client.query(
        `SELECT 1 FROM contributions
          WHERE user_id IS NULL AND payload->>'source' = 'guest' AND payload->>'deleteHash' = $1 LIMIT 1`,
        [hashToken(body.visitCode)]
      )).rows.length > 0;
      const code = known ? body.visitCode : newToken();
      const c = await client.query(
        `INSERT INTO contributions (user_id, type, word_id, dialect, payload, status)
         VALUES (NULL, 'pronunciation_audio', $1, $2, $3, 'pending') RETURNING id`,
        [entry.id, entry.dialect, JSON.stringify({
          source: 'guest', adult: true, voicePublic: body.voicePublic, nickname: cleanNickname(body.nickname), consentVersion: CONSENT_VERSION,
          consentAt: new Date().toISOString(), guestKey: key,
          deleteHash: hashToken(code),
        })]
      );
      const cid = c.rows[0].id;
      const clip = await client.query(
        `INSERT INTO audio_clips (contribution_id, mime_type, data, duration_ms) VALUES ($1, $2, $3, $4) RETURNING id`,
        [cid, normalizeAudioMimeType(body.audioMimeType), body.audioData, Math.round(body.durationMs)]
      );
      await client.query(`UPDATE contributions SET payload = payload || $1::jsonb WHERE id = $2`,
        [JSON.stringify({ audioClipId: clip.rows[0].id }), cid]);
      return { contributionId: cid, deleteToken: code };
    });
    await dropOldGuestKeys().catch(err => console.error('Removing guest codes failed:', err));
    return Response.json({ id: contributionId, deleteToken, left: GUEST_PER_DAY - counts.mine - 1 }, { status: 201, headers });
  } catch (err) {
    console.error('Error saving guest recording:', err);
    return Response.json({ error: 'Not saved' }, { status: 500, headers });
  }
}
