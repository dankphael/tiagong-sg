import { query } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';
import { wordCard, HELD_CAP } from '@/lib/familyLink';

// GET — the held recordings (family links and guests) waiting for review,
// oldest first, for the fast review screen (/custodian/listen). Admins see
// every dialect; custodians their own. Includes what the reviewer needs to
// judge consent: when it was given, the 18+ answer, whether learners may
// hear it, the speaker's nickname, and how many clips the link has (a
// forwarded link shows up as many voices).
export async function GET(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const me = (await query(`SELECT custodian_dialects, account_type FROM users WHERE id = $1`, [decoded.userId])).rows[0];
    const isAdmin = me?.account_type === 'admin';
    const mine = Array.isArray(me?.custodian_dialects) ? me.custodian_dialects : [];
    if (!isAdmin && !mine.length) return Response.json({ error: 'Not a Language Custodian' }, { status: 403 });

    const { rows } = await query(
      `SELECT c.id, c.word_id, c.dialect, c.created_at, c.payload,
              (c.payload->>'audioClipId')::int AS clip_id,
              ac.duration_ms,
              fl.consent_at AS link_consent_at, fl.voice_public AS link_voice_public,
              (SELECT COUNT(*)::int FROM contributions x WHERE x.family_link_id = c.family_link_id) AS link_clips
         FROM contributions c
         LEFT JOIN audio_clips ac ON ac.contribution_id = c.id
         LEFT JOIN family_links fl ON fl.id = c.family_link_id
        WHERE c.status = 'pending' AND c.type = 'pronunciation_audio'
          AND (c.family_link_id IS NOT NULL OR c.payload->>'source' = 'guest')
          AND ($1 OR c.dialect = ANY($2::text[]))
        ORDER BY c.created_at ASC
        LIMIT 100`,
      [isAdmin, mine]
    );
    const held = (await query(
      `SELECT COUNT(*)::int AS n FROM contributions
        WHERE status = 'pending' AND (family_link_id IS NOT NULL OR payload->>'source' = 'guest')`
    )).rows[0].n;

    const items = rows.map(r => {
      const guest = r.payload?.source === 'guest';
      const card = wordCard(r.word_id, r.dialect);
      return {
        id: r.id,
        clipId: r.clip_id,
        dialect: r.dialect,
        source: guest ? 'guest' : 'family_link',
        createdAt: r.created_at,
        durationMs: r.duration_ms,
        consentAt: guest ? r.payload?.consentAt || null : r.link_consent_at,
        adult: true, // nothing is saved without the 18+ answer
        voicePublic: guest ? r.payload?.voicePublic === true : r.link_voice_public === true,
        nickname: r.payload?.nickname || null,
        linkClips: guest ? null : r.link_clips,
        word: card ? { characters: card.characters, english: card.english, romanisation: card.romanisation, unconfirmed: !!card.unconfirmed } : { characters: r.word_id, english: '', romanisation: '' },
      };
    });
    return Response.json({ items, held, cap: HELD_CAP }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('Error loading held recordings:', err);
    return Response.json({ error: 'Failed to load' }, { status: 500 });
  }
}
