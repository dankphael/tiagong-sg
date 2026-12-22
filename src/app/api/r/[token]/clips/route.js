import { withTransaction } from '@/lib/db';
import { validateAudioFields, normalizeAudioMimeType } from '@/lib/audioUpload';
import { findLink, heldCount, newToken, hashToken, cleanNickname, creditFor, withNickname, HELD_CAP, UPLOAD_GAP_MS, FAMILY_CONSENT_VERSION } from '@/lib/familyLink';
import { insertVariant } from '@/lib/variants';

// POST {wordId, voicePublic, nickname, audioData, audioMimeType, durationMs} — public, no sign-in:
// one recording for one word on the link, saved as a pronunciation_audio
// contribution owned by the link's maker.
// - Speaker said Yes to learners hearing it: public at once, like a
//   member's own recording, with the link's credit. The maker earns XP when
//   another member upvotes it (api/recordings/vote).
// - Speaker said No: held ('pending') for checkers, and never public.
// Limits (ops/tech/family-link.md): open link, consent given, a word on the
// link not yet recorded, 40 clips per link, one clip every 3 seconds, and
// 300 held clips waiting for review site-wide ("No" clips only).
export async function POST(req, { params }) {
  try {
    const { token } = await params;
    const link = await findLink(token);
    if (!link || link.state !== 'open') return Response.json({ state: 'ended' }, { status: 410 });
    if (!link.consent_at) return Response.json({ error: 'Please agree first' }, { status: 428 });

    const body = await req.json().catch(() => ({}));
    const { wordId, audioData, audioMimeType, durationMs } = body;
    if (!link.word_ids.includes(wordId)) return Response.json({ error: 'That word isn\'t on this link' }, { status: 400 });
    const audioError = validateAudioFields(audioData, audioMimeType, durationMs);
    if (audioError) return Response.json({ error: audioError }, { status: 400 });

    const result = await withTransaction(async (client) => {
      // Lock the link so two phones can't pass the limits at once, and use
      // the speaker's answer as it is now. An answer given under the older
      // wording ("a checker listens first") doesn't publish.
      const now = (await client.query(
        `SELECT closed_at, voice_public, consent_version FROM family_links WHERE id = $1 FOR UPDATE`, [link.id]
      )).rows[0];
      if (!now || now.closed_at) return { status: 410, body: { state: 'ended' } };
      // This phone's own answer must be Yes too: with two phones on one
      // link, one speaker's Yes never publishes the other's recordings.
      const yes = body.voicePublic === true && now.voice_public === true;
      const publish = yes && now.consent_version === FAMILY_CONSENT_VERSION;
      if (!publish && await heldCount((q, p) => client.query(q, p)) >= HELD_CAP) return { status: 503, body: { state: 'full' } };
      const stats = (await client.query(
        `SELECT COUNT(*)::int AS n,
                COUNT(*) FILTER (WHERE word_id = $2)::int AS this_word,
                -- Measured in SQL: created_at has no time zone, so comparing
                -- it with the server clock would depend on both settings.
                EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - MAX(created_at))) * 1000 AS since_ms
           FROM contributions WHERE family_link_id = $1`,
        [link.id, wordId]
      )).rows[0];
      if (stats.n >= link.max_clips) return { status: 410, body: { state: 'ended' } };
      if (stats.this_word > 0) return { status: 409, body: { error: 'Already recorded', duplicate: true } };
      if (stats.since_ms != null && Number(stats.since_ms) < UPLOAD_GAP_MS) {
        return { status: 429, body: { error: 'Please wait a moment and try again' } };
      }

      const nickname = cleanNickname(body.nickname);
      const deleteToken = newToken(); // given once to this phone, see [cid]/route.js
      const c = await client.query(
        `INSERT INTO contributions (user_id, type, word_id, dialect, payload, status, family_link_id)
         VALUES ($1, 'pronunciation_audio', $2, $3, $4, $6, $5) RETURNING id`,
        [link.maker_id, wordId, link.dialect, JSON.stringify({ source: 'family_link', nickname, voicePublic: yes, deleteHash: hashToken(deleteToken) }), link.id, publish ? 'published' : 'pending']
      );
      const contributionId = c.rows[0].id;
      const clip = await client.query(
        `INSERT INTO audio_clips (contribution_id, mime_type, data, duration_ms) VALUES ($1, $2, $3, $4) RETURNING id`,
        [contributionId, normalizeAudioMimeType(audioMimeType), audioData, Math.round(durationMs)]
      );
      await client.query(
        `UPDATE contributions SET payload = payload || $1::jsonb WHERE id = $2`,
        [JSON.stringify({ audioClipId: clip.rows[0].id }), contributionId]
      );
      if (publish) {
        // The public row gets only the clip id and the credit.
        await insertVariant(
          { id: contributionId, word_id: wordId, dialect: link.dialect, type: 'pronunciation_audio', payload: { audioClipId: clip.rows[0].id, source: 'family_link' } },
          withNickname(await creditFor(link, client), nickname), {}, client
        );
      }
      return { status: 201, body: { ok: true, id: contributionId, deleteToken, public: publish, done: stats.n + 1, max: link.max_clips } };
    });
    return Response.json(result.body, { status: result.status, headers: { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
  } catch (err) {
    console.error('Error saving family clip:', err);
    return Response.json({ error: 'Not saved' }, { status: 500 });
  }
}
