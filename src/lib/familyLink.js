import { ageSql, ADULT_AGE } from '@/lib/age';
import { creditColumns, publicName } from '@/lib/publicName';
import { createHash, randomBytes } from 'node:crypto';
import dictionary from '../../public/dictionary.json';
import { query } from '@/lib/db';
import { getEntry, entryCard, priorityList, GROUP_TAGS } from '@/lib/review';
import { recordableEntry } from '@/lib/recordable';
import { isSprintId, sprintCard, sprintCards, SPRINT_PREFIX } from '@/lib/sprint';
import { withSameWords } from '@/lib/sprintVoices';

// Family Recording Link: server helpers. Design: ops/tech/family-link.md.

export const LINK_DAYS = 14;
export const MAX_CLIPS = 40;
export const OPEN_LINKS_PER_MAKER = 3;
export const LINKS_PER_DAY = 30;
export const HELD_CAP = 300;             // held clips waiting for review, site-wide
export const UPLOAD_GAP_MS = 3000;       // one clip every 3 seconds per link
// Guests (/record). 2026-12-22: the question says "everyone", not "learners".
// 2026-12-23: agreeing covers every word of the visit, and each word shows
// the answer with a way to change it.
export const CONSENT_VERSION = '2026-12-23-visit';
// Family links: from this version, Yes means public as soon as it's sent.
export const FAMILY_CONSENT_VERSION = '2026-12-21-instant';
export const NEUTRAL_CREDIT = 'A tiagongSG family';
export const GUEST_CREDIT = 'A tiagongSG visitor';
export const NICKNAME_MAX = 30;
export const PLACE_MAX = 60;
export const GUEST_PER_DAY = 5;          // per phone/network, see guestKey()
export const GUEST_SITE_PER_DAY = 100;   // all guests together
export const GUEST_PER_WORD = 3;         // held guest clips per word

// 128 random bits, base64url (22 characters). Only its hash is stored.
export function newToken() {
  return randomBytes(16).toString('base64url');
}
export function hashToken(token) {
  return createHash('sha256').update(String(token)).digest('hex');
}
export function validTokenShape(token) {
  return typeof token === 'string' && /^[A-Za-z0-9_-]{22}$/.test(token);
}

// The link for a token, with its state: 'open' | 'ended'.
export async function findLink(token) {
  if (!validTokenShape(token)) return null;
  const { rows } = await query(
    `SELECT fl.*,
            (SELECT COUNT(*)::int FROM contributions c WHERE c.family_link_id = fl.id) AS clips,
            u.deactivated AS maker_deactivated
       FROM family_links fl
       JOIN users u ON u.id = fl.maker_id
      WHERE fl.token_hash = $1`,
    [hashToken(token)]
  );
  const link = rows[0];
  if (!link) return null;
  // A deactivated maker's links stop working at once.
  const ended = !!link.maker_deactivated || !!link.closed_at || new Date(link.expires_at) <= new Date() || link.clips >= link.max_clips;
  return { ...link, state: ended ? 'ended' : 'open' };
}

// Held recordings from people without their own account (family links
// and guests) count against one site-wide cap.
export async function heldCount(run = query) {
  const { rows } = await run(
    `SELECT COUNT(*)::int AS n FROM contributions
      WHERE status = 'pending' AND (family_link_id IS NOT NULL OR payload->>'source' = 'guest')`
  );
  return rows[0].n;
}

// A guest's daily key: a hash of their IP address and today's date with a
// server secret, so it changes every day (midnight UTC) and is no use after
// that. dropOldGuestKeys() then removes it from the clip.
export function guestKey(req) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const day = new Date().toISOString().slice(0, 10);
  return createHash('sha256').update(`${process.env.JWT_SECRET || ''}|${day}|${ip}`).digest('hex').slice(0, 32);
}

// Removes guestKey from clips made before today (UTC). Run by the daily cron
// job (api/cron/streak-reminders), so a code is gone within two days, and by
// each guest recording. /privacy promises the two days.
export async function dropOldGuestKeys() {
  const { rowCount } = await query(
    `UPDATE contributions SET payload = payload - 'guestKey'
      WHERE payload->>'source' = 'guest' AND payload ? 'guestKey'
        AND COALESCE(payload->>'consentAt', '') < $1`,
    [new Date().toISOString().slice(0, 10)]
  );
  return rowCount;
}

// The words already recorded through this link.
export async function doneWordIds(linkId) {
  const { rows } = await query(
    `SELECT DISTINCT word_id FROM contributions WHERE family_link_id = $1`,
    [linkId]
  );
  return new Set(rows.map(r => r.word_id));
}


// The words a new link asks for: the 100-word sprint for this dialect
// (unconfirmed words first: those most need a speaker), then the
// check-priority list, then family and food words. Words that already
// have a public recording are left out.
export async function pickWords(dialect, max = MAX_CLIPS) {
  const recorded = await query(
    `SELECT DISTINCT word_id FROM word_variants WHERE dialect = $1 AND variant_type = 'pronunciation'`,
    [dialect]
  );
  const skip = withSameWords(dialect, recorded.rows.map(r => r.word_id));
  const ok = w => w && w.dialect === dialect && (w.headword?.traditional || w.headword?.simplified) && !skip.has(w.id);

  const out = [];
  const seen = new Set();
  const add = w => { if (ok(w) && !seen.has(w.id)) { seen.add(w.id); out.push(w.id); } };
  const sprint = sprintCards(dialect).filter(c => !skip.has(c.id));
  for (const c of [...sprint.filter(c => c.unconfirmed), ...sprint.filter(c => !c.unconfirmed)]) {
    if (!seen.has(c.id)) { seen.add(c.id); out.push(c.id); }
  }
  for (const id of await priorityList(dialect)) add(getEntry(id));
  const words = dictionary.words || [];
  for (const tags of GROUP_TAGS) {
    for (const w of words) {
      if ((w.tags || []).some(t => tags.includes(String(t).toLowerCase()))) add(w);
    }
  }
  for (const w of words) if (w.frequency === 'very_common') add(w);
  return out.slice(0, max);
}

// Cards for a link's words: sprint ids ('sprint:<concept>') use that
// dialect's own characters from the sprint list; others are dictionary ids.
export function wordCard(id, dialect) {
  if (isSprintId(id)) return sprintCard(dialect, id.slice(SPRINT_PREFIX.length));
  const e = recordableEntry(id);
  return e ? entryCard(e) : null;
}
export function wordCards(ids, dialect) {
  return ids.map(id => wordCard(id, dialect)).filter(Boolean);
}

// Words a member chose for a link (/family?words=…): real, recordable words
// in that dialect, in the order given, no repeats. Null if any of them isn't.
export function chosenWords(ids, dialect) {
  if (!Array.isArray(ids) || !ids.length || ids.length > MAX_CLIPS) return null;
  const out = [...new Set(ids)];
  const ok = id => typeof id === 'string' && !!wordCard(id, dialect) && (isSprintId(id) || getEntry(id)?.dialect === dialect);
  return out.every(ok) ? out : null;
}

// A speaker's optional nickname (ops/community/review-queue-rules.md):
// up to 30 characters, no line breaks or control characters, and nothing
// that looks like a phone number. On family links it's public as soon as
// the clip is, with no reviewer. Returns the cleaned nickname or null.
export function cleanNickname(raw) {
  if (typeof raw !== 'string') return null;
  // NFKC turns full-width digits into plain ones, so they count below;
  // \p{C} covers control, invisible and direction-changing characters.
  const s = raw.normalize('NFKC').replace(/\p{C}/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!s || s.length > NICKNAME_MAX) return null;
  if ((s.match(/\d/g) || []).length >= 6) return null;
  return s;
}

// The public credit line: the speaker's nickname (if any) with the
// base credit in brackets, e.g. "Ah Huat (Recorded at Bedok AAC)".
export function withNickname(base, nickname) {
  return nickname ? `${nickname} (${base})` : base;
}

// The base credit for a link's public clips: "Recorded at {place}", then
// "{name}'s family" (both adult makers only), else "A tiagongSG family".
export async function creditFor(link, client) {
  if (!link?.credit_maker && !link?.credit_place) return NEUTRAL_CREDIT;
  const run = client ? client.query.bind(client) : query;
  const { rows } = await run(
    `SELECT u.first_name, u.last_name, ${ageSql('u')} AS age, ${creditColumns('u')} FROM users u WHERE u.id = $1`,
    [link.maker_id]
  );
  const u = rows[0];
  // Only adults can be named; check again when a clip goes public.
  if (!u || !(Number(u.age) >= ADULT_AGE)) return NEUTRAL_CREDIT;
  if (link.credit_place) return `Recorded at ${link.credit_place}`;
  // Follows the maker's public-credit choice: nickname, or no name at all.
  const name = publicName(u, '');
  return name ? `${name}'s family` : NEUTRAL_CREDIT;
}

// "Record with your family" quest (elder-first plan): a one-time bonus when
// a member's links have brought in 3 family voices. A voice is a link with
// at least one public recording that has earned its XP, i.e. another member
// upvoted it (the same rule as members' own recordings); each link's
// consent is one speaker's, so 3 links = 3 people. "No" clips don't count. Kept when a speaker or maker deletes a clip;
// taken back only when an admin removes a clip as abuse and that leaves
// fewer than 3 voices (GM, 2026-12-21). It can be earned again after.
export const FAMILY_QUEST = { goal: 3, xp: 100, source: 'quest_family_voices', back: 'quest_family_voices_clawback' };

export async function familyVoices(run, makerId) {
  const { rows } = await run(
    `SELECT COUNT(DISTINCT c.family_link_id)::int AS n
       FROM contributions c
       JOIN family_links fl ON fl.id = c.family_link_id
       JOIN word_variants wv ON wv.contribution_id = c.id
      WHERE fl.maker_id = $1 AND wv.xp_awarded`,
    [makerId]
  );
  return rows[0].n;
}

// Paid and not taken back: the net of the bonus and its clawbacks.
export async function questDone(run, makerId) {
  const { rows } = await run(
    `SELECT COALESCE(SUM(amount), 0)::int AS net FROM xp_events WHERE user_id = $1 AND source IN ($2, $3)`,
    [makerId, FAMILY_QUEST.source, FAMILY_QUEST.back]
  );
  return rows[0].net > 0;
}

// An admin removed one of this maker's family clips as abuse: if that
// leaves fewer than 3 voices, take the bonus back. Returns XP taken.
export async function takeBackFamilyQuest(client, makerId) {
  await client.query(`SELECT id FROM users WHERE id = $1 FOR UPDATE`, [makerId]);
  const run = (q, p) => client.query(q, p);
  if (!(await questDone(run, makerId))) return 0;
  if ((await familyVoices(run, makerId)) >= FAMILY_QUEST.goal) return 0;
  await client.query(`UPDATE users SET xp = GREATEST(0, xp - $1) WHERE id = $2`, [FAMILY_QUEST.xp, makerId]);
  await client.query(`INSERT INTO xp_events (user_id, amount, source) VALUES ($1, $2, $3)`, [makerId, -FAMILY_QUEST.xp, FAMILY_QUEST.back]);
  return FAMILY_QUEST.xp;
}

// Pays the bonus once, inside the transaction of the vote (or approval), when the goal is
// reached. Returns the XP paid (0 if not yet, or already paid).
export async function awardFamilyQuest(client, makerId) {
  // Serialise two votes confirming the 3rd voice at the same moment.
  await client.query(`SELECT id FROM users WHERE id = $1 FOR UPDATE`, [makerId]);
  if (await questDone((q, p) => client.query(q, p), makerId)) return 0;
  if ((await familyVoices((q, p) => client.query(q, p), makerId)) < FAMILY_QUEST.goal) return 0;
  await client.query(`UPDATE users SET xp = xp + $1 WHERE id = $2`, [FAMILY_QUEST.xp, makerId]);
  await client.query(`INSERT INTO xp_events (user_id, amount, source) VALUES ($1, $2, $3)`, [makerId, FAMILY_QUEST.xp, FAMILY_QUEST.source]);
  return FAMILY_QUEST.xp;
}
