import { CHECK_POINTS } from '@/data/contribRules';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import dictionary from '../../public/dictionary.json';
import { query } from '@/lib/db';

// Server helpers for the word-check screen (/check).
// Plan: ops/tech/review-screen-plan.md (PR #40). Spec: the CLO's
// ops/linguistics/review-screen.md and vetting.md.

export const ANSWERS = ['correct', 'not_quite', 'dont_know'];
export const PROBLEMS = ['word', 'sound', 'meaning'];
export const QUEUE_SIZE = 10;
export const REVIEW_XP = CHECK_POINTS;           // per check (vetting.md)
export const REVIEWS_PER_DAY = 200;
export const UNDO_WINDOW_MS = 30 * 60 * 1000;

let byId = null;
function index() {
  if (!byId) byId = new Map((dictionary.words || []).map(w => [w.id, w]));
  return byId;
}
export function getEntry(id) {
  return typeof id === 'string' ? index().get(id) || null : null;
}

// A short fingerprint of what a checker is asked about: characters,
// spelling and meaning. When the CLO's fixes change any of them, the hash
// changes and older answers stop counting ("needs fresh checks").
export function entryHash(entry) {
  const parts = [
    entry?.headword?.traditional || '',
    entry?.headword?.romanized || '',
    entry?.definitions?.[0]?.english || '',
  ];
  return createHash('sha256').update(parts.join('\u0001')).digest('hex').slice(0, 16);
}

// What the screen shows for one entry. Romanisation is included for the
// small "拼音 / spelling" link only.
export function entryCard(entry) {
  const def = entry.definitions?.[0] || {};
  return {
    id: entry.id,
    dialect: entry.dialect,
    characters: entry.headword?.traditional || entry.headword?.simplified || '',
    romanisation: entry.headword?.romanized || '',
    english: def.english || '',
    mandarin: def.mandarin || '',
  };
}

// A CLO-kept list of ids to check first: data-intake/review-priority/<dialect>.json
// (a JSON array of ids). Optional.
export async function priorityList(dialect) {
  try {
    const raw = await readFile(join(process.cwd(), 'data-intake', 'review-priority', `${dialect}.json`), 'utf8');
    const ids = JSON.parse(raw);
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

// Counted "correct" answers per entry that still match the entry as it is
// today. Returns Map(entryId → { speakers, soundConfirmed }).
export async function countedChecks(dialect) {
  const { rows } = await query(
    `SELECT entry_id, entry_hash, reviewer_id, bool_or(heard_other) AS heard_other
       FROM entry_reviews
      WHERE counted AND answer = 'correct' AND ($1::text IS NULL OR dialect = $1)
      GROUP BY entry_id, entry_hash, reviewer_id`,
    [dialect || null]
  );
  const out = new Map();
  for (const r of rows) {
    const entry = getEntry(r.entry_id);
    if (!entry || entryHash(entry) !== String(r.entry_hash).trim()) continue;
    const cur = out.get(r.entry_id) || { speakers: 0, soundConfirmed: false };
    cur.speakers += 1;
    cur.soundConfirmed = cur.soundConfirmed || r.heard_other;
    out.set(r.entry_id, cur);
  }
  return out;
}

// The label a word shows. "Verified" needs a spelling check on the detailed
// screen, which isn't built yet, so words stop at "Checked by 2 speakers".
export function labelFor(check) {
  if (!check || check.speakers === 0) return null;
  return check.speakers >= 2 ? 'checked_2' : 'checked_1';
}

export const GROUP_TAGS = [['family', 'relationship'], ['food', 'drink', 'taste']];

// The next words for this member to check (plan section 6).
export async function buildQueue(userId, dialect) {
  const answered = await query(
    `SELECT DISTINCT entry_id FROM entry_reviews WHERE reviewer_id = $1 AND dialect = $2`,
    [userId, dialect]
  );
  const done = new Set(answered.rows.map(r => r.entry_id));
  const checks = await countedChecks(dialect);
  const priority = await priorityList(dialect);
  const prioRank = new Map(priority.map((id, i) => [id, i]));

  const candidates = (dictionary.words || []).filter(w =>
    w.dialect === dialect &&
    (w.headword?.traditional || w.headword?.simplified) &&
    !done.has(w.id) &&
    (checks.get(w.id)?.speakers || 0) < 2
  );

  function group(w) {
    if (prioRank.has(w.id)) return 0;
    const tags = (w.tags || []).map(t => String(t).toLowerCase());
    if (tags.some(t => GROUP_TAGS[0].includes(t))) return 1;
    if (tags.some(t => GROUP_TAGS[1].includes(t))) return 2;
    if (w.frequency === 'very_common') return 3;
    return 4;
  }
  const noMandarin = w => (w.definitions?.[0]?.mandarin ? 0 : 1);

  candidates.sort((a, b) =>
    noMandarin(a) - noMandarin(b) ||
    group(a) - group(b) ||
    (prioRank.get(a.id) ?? 0) - (prioRank.get(b.id) ?? 0) ||
    (checks.get(a.id)?.speakers || 0) - (checks.get(b.id)?.speakers || 0)
  );
  return candidates.slice(0, QUEUE_SIZE).map(entryCard);
}

// The recording to play for a word: the best-voted one that isn't the
// checker's own. Custodians of the dialect also hear review-only ones.
export async function listenSound(entryId, userId, isCustodian) {
  const { rows } = await query(
    `SELECT c.id AS contribution_id, (c.payload->>'audioClipId')::int AS clip_id,
            COALESCE(SUM(rv.value), 0) AS score
       FROM contributions c
       LEFT JOIN word_variants wv ON wv.contribution_id = c.id
       LEFT JOIN recording_votes rv ON rv.variant_id = wv.id
      WHERE c.type = 'pronunciation_audio' AND c.word_id = $1 AND c.user_id IS DISTINCT FROM $2
        AND (c.status IN ('published', 'accepted') OR ($3 AND c.status = 'review_only'))
        AND c.payload ? 'audioClipId'
      GROUP BY c.id
      ORDER BY score DESC, c.created_at ASC
      LIMIT 1`,
    [entryId, userId, !!isCustodian]
  );
  return rows[0] ? { contributionId: rows[0].contribution_id, clipId: rows[0].clip_id } : null;
}
