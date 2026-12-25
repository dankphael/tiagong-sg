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
      `SELECT c.id, c.word_id, c.dialect, c.created_at, c.payload, c.family_link_id, fl.maker_id,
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

    // Up to 3 approved clips from the same maker's OTHER links, so the
    // reviewer can hear whether a "new" family voice is the maker again.
    const makers = [...new Set(rows.map(r => r.maker_id).filter(Boolean))];
    const earlier = {};
    if (makers.length) {
      const prev = await query(
        `SELECT fl.maker_id, c.family_link_id, (c.payload->>'audioClipId')::int AS clip_id
           FROM contributions c JOIN family_links fl ON fl.id = c.family_link_id
          WHERE fl.maker_id = ANY($1::int[]) AND c.status IN ('accepted', 'published', 'review_only')
          ORDER BY c.reviewed_at DESC NULLS LAST`,
        [makers]
      );
      for (const p of prev.rows) (earlier[p.maker_id] ||= []).push(p);
    }
    const otherLinkClips = r => {
      const seen = new Set();
      const out = [];
      for (const p of earlier[r.maker_id] || []) {
        if (p.family_link_id === r.family_link_id || seen.has(p.family_link_id) || !p.clip_id) continue;
        seen.add(p.family_link_id); // one per link: one per voice
        out.push(p.clip_id);
        if (out.length === 3) break;
      }
      return out;
    };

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
        voicePublic: guest ? r.payload?.voicePublic === true : r.payload?.voicePublic !== false && r.link_voice_public === true,
        nickname: r.payload?.nickname || null,
        linkClips: guest ? null : r.link_clips,
        otherVoices: guest ? [] : otherLinkClips(r),
        word: card ? { characters: card.characters, english: card.english, romanisation: card.romanisation, unconfirmed: !!card.unconfirmed } : { characters: r.word_id, english: '', romanisation: '' },
      };
    });
    return Response.json({ items, held, cap: HELD_CAP }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('Error loading held recordings:', err);
    return Response.json({ error: 'Failed to load' }, { status: 500 });
  }
}
