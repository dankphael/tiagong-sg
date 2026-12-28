import { query, withTransaction } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';
import { ageSql, ADULT_AGE } from '@/lib/age';
import {
  newToken, hashToken, pickWords, chosenWords, wordCard, PLACE_MAX, creditFor, LINK_DAYS, MAX_CLIPS, OPEN_LINKS_PER_MAKER, LINKS_PER_DAY,
} from '@/lib/familyLink';

// Family Recording Links (ops/tech/family-link.md).
// POST {dialect, label?, creditMaker?, wordIds? | wordCount?} → makes a link;
//   the token is returned once and only its hash is stored. wordIds are the
//   words to ask for; without them we pick wordCount words (default 40).
// POST {replaces: <link id>, label?} → "Next person": closes that link and
//   opens a new one with the same dialect and credit choice. The label,
//   nickname and answers belong to the last speaker, so none carry over.
//   A short link keeps its words; a full one gets a fresh pick.
//   If a new link can't be made, the old one stays open.
// GET → the member's links and every clip recorded through them.

const DIALECTS = ['hokkien', 'teochew', 'cantonese', 'hakka', 'hainanese'];

export async function POST(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const body = await req.json().catch(() => ({}));
    let old = null;
    if (body.replaces != null) {
      old = Number.isInteger(body.replaces) ? (await query(
        `SELECT id, dialect, credit_maker, credit_place, word_ids FROM family_links
          WHERE id = $1 AND maker_id = $2 AND closed_at IS NULL`,
        [body.replaces, decoded.userId]
      )).rows[0] : null;
      if (!old) return Response.json({ error: 'That link is already closed. Make a new family link instead.' }, { status: 409 });
    }
    const wanted = old ? { dialect: old.dialect, place: old.credit_place, creditMaker: old.credit_maker } : body;
    const dialect = String(wanted.dialect || '').toLowerCase();
    if (!DIALECTS.includes(dialect)) return Response.json({ error: 'Choose a dialect' }, { status: 400 });
    const label = typeof body.label === 'string' ? body.label.trim().slice(0, 40) || null : null;

    const me = (await query(`SELECT ${ageSql()} AS age FROM users WHERE id = $1`, [decoded.userId])).rows[0];
    const age = Number(me?.age);
    if (Number.isFinite(age) && age > 0 && age < 13) {
      return Response.json({ error: 'Accounts are for people 13 and over.' }, { status: 403 });
    }
    // Only an adult maker can be named, or credit a place (centre sessions).
    const place = age >= ADULT_AGE && typeof wanted.place === 'string'
      ? wanted.place.replace(/\s+/g, ' ').trim().slice(0, PLACE_MAX) || null
      : null;
    const creditMaker = !place && wanted.creditMaker === true && age >= ADULT_AGE;

    const counts = (await query(
      `SELECT
         COUNT(*) FILTER (WHERE fl.id IS DISTINCT FROM $2::int AND fl.closed_at IS NULL AND fl.expires_at > NOW()
                            AND (SELECT COUNT(*) FROM contributions c WHERE c.family_link_id = fl.id) < fl.max_clips)::int AS open,
         COUNT(*) FILTER (WHERE fl.created_at > NOW() - INTERVAL '1 day')::int AS today
       FROM family_links fl WHERE fl.maker_id = $1`,
      [decoded.userId, old?.id ?? null]
    )).rows[0];
    if (counts.open >= OPEN_LINKS_PER_MAKER) {
      return Response.json({
        error: old
          ? `You already have ${OPEN_LINKS_PER_MAKER} other open links, which is the most at one time. Close one of those, then try again.`
          : `You can have ${OPEN_LINKS_PER_MAKER} open links at a time. Close one first.`,
      }, { status: 429 });
    }
    if (counts.today >= LINKS_PER_DAY) {
      return Response.json({
        error: old
          ? `You've made ${LINKS_PER_DAY} links today, which is the most for one day. Please try again tomorrow. This link hasn't been closed.`
          : 'That\'s enough links for today. Please try again tomorrow.',
      }, { status: 429 });
    }

    const count = Number.isInteger(body.wordCount) ? Math.min(MAX_CLIPS, Math.max(1, body.wordCount)) : MAX_CLIPS;
    const chosen = old ? (old.word_ids.length < MAX_CLIPS ? old.word_ids : null) : body.wordIds;
    const words = chosen != null ? chosenWords(chosen, dialect) : await pickWords(dialect, count);
    if (!words) return Response.json({ error: 'One of those words isn\'t in the dictionary for this dialect. Choose the words again.' }, { status: 400 });
    if (words.length === 0) {
      return Response.json({ error: 'Every word in this dialect already has a recording. Thank you!' }, { status: 409 });
    }

    const token = newToken();
    const rows = await withTransaction(async (client) => {
      if (old) {
        // Two taps can't make two links: only the one that closes it goes on.
        const { rowCount } = await client.query(
          `UPDATE family_links SET closed_at = NOW() WHERE id = $1 AND closed_at IS NULL`, [old.id]
        );
        if (!rowCount) return null;
      }
      return (await client.query(
        `INSERT INTO family_links (token_hash, maker_id, dialect, label, word_ids, max_clips, credit_maker, credit_place, expires_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW() + ($9 || ' days')::interval)
         RETURNING id, dialect, label, credit_maker, credit_place, expires_at, max_clips`,
        [hashToken(token), decoded.userId, dialect, label, words, Math.min(MAX_CLIPS, words.length), creditMaker, place, String(LINK_DAYS)]
      )).rows;
    });
    if (!rows) return Response.json({ error: 'That link is already closed. Make a new family link instead.' }, { status: 409 });
    const credit = await creditFor({ ...rows[0], maker_id: decoded.userId });
    return Response.json({ ...rows[0], credit, token, path: `/r/${token}`, words: words.length }, { status: 201 });
  } catch (err) {
    console.error('Error making family link:', err);
    return Response.json({ error: 'Failed to make the link' }, { status: 500 });
  }
}

export async function GET(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const links = (await query(
      `SELECT id, dialect, label, credit_maker, credit_place, max_clips, created_at, expires_at, closed_at, voice_public
         FROM family_links WHERE maker_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [decoded.userId]
    )).rows;
    const clips = links.length ? (await query(
      `SELECT id, family_link_id, word_id, status, (payload->>'audioClipId')::int AS clip_id, created_at
         FROM contributions
        WHERE user_id = $1 AND family_link_id = ANY($2::int[])
        ORDER BY created_at ASC`,
      [decoded.userId, links.map(l => l.id)]
    )).rows : [];

    const now = new Date();
    const out = links.map(l => {
      const mine = clips.filter(c => c.family_link_id === l.id).map(c => {
        const card = wordCard(c.word_id, l.dialect);
        return {
          id: c.id, wordId: c.word_id, status: c.status, clipId: c.clip_id, createdAt: c.created_at,
          characters: card?.characters || '', english: card?.english || '',
        };
      });
      const open = !l.closed_at && new Date(l.expires_at) > now && mine.length < l.max_clips;
      return { ...l, open, recorded: mine.length, clips: mine };
    });
    return Response.json(out, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('Error listing family links:', err);
    return Response.json({ error: 'Failed to load your links' }, { status: 500 });
  }
}
