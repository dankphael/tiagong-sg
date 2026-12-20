import { createHash, randomBytes } from 'node:crypto';
import dictionary from '../../public/dictionary.json';
import { query } from '@/lib/db';
import { getEntry, entryCard, priorityList, GROUP_TAGS } from '@/lib/review';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Family Recording Link: server helpers. Design: ops/tech/family-link.md.

export const LINK_DAYS = 14;
export const MAX_CLIPS = 40;
export const OPEN_LINKS_PER_MAKER = 3;
export const LINKS_PER_DAY = 10;
export const HELD_CAP = 300;             // family clips waiting for review, site-wide
export const UPLOAD_GAP_MS = 3000;       // one clip every 3 seconds per link
export const CONSENT_VERSION = '2026-12-21';
export const NEUTRAL_CREDIT = 'A tiagongSG family';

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

export async function heldCount() {
  const { rows } = await query(
    `SELECT COUNT(*)::int AS n FROM contributions WHERE family_link_id IS NOT NULL AND status = 'pending'`
  );
  return rows[0].n;
}

// The words already recorded through this link.
export async function doneWordIds(linkId) {
  const { rows } = await query(
    `SELECT DISTINCT word_id FROM contributions WHERE family_link_id = $1`,
    [linkId]
  );
  return new Set(rows.map(r => r.word_id));
}

// A CLO list for the 100-word sprint: data-intake/sprint/<dialect>.json
// (a JSON array of ids). Optional; elder-first plan item 4.
async function sprintList(dialect) {
  try {
    const ids = JSON.parse(await readFile(join(process.cwd(), 'data-intake', 'sprint', `${dialect}.json`), 'utf8'));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

// The words a new link asks for: the sprint list, then the check-priority
// list, then family and food words. Words that already have a public
// recording are left out.
export async function pickWords(dialect, max = MAX_CLIPS) {
  const recorded = await query(
    `SELECT DISTINCT word_id FROM word_variants WHERE dialect = $1 AND variant_type = 'pronunciation'`,
    [dialect]
  );
  const skip = new Set(recorded.rows.map(r => r.word_id));
  const ok = w => w && w.dialect === dialect && (w.headword?.traditional || w.headword?.simplified) && !skip.has(w.id);

  const out = [];
  const seen = new Set();
  const add = w => { if (ok(w) && !seen.has(w.id)) { seen.add(w.id); out.push(w.id); } };
  for (const id of await sprintList(dialect)) add(getEntry(id));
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

export function wordCards(ids) {
  return ids.map(getEntry).filter(Boolean).map(entryCard);
}

// What the public credit says for a link's approved clips.
export async function creditFor(link, client) {
  if (!link?.credit_maker) return NEUTRAL_CREDIT;
  const run = client ? client.query.bind(client) : query;
  const { rows } = await run(
    `SELECT first_name, last_name, age FROM users WHERE id = $1`,
    [link.maker_id]
  );
  const u = rows[0];
  // Only adults can be named; check again at approval time.
  if (!u || !(Number(u.age) >= 18)) return NEUTRAL_CREDIT;
  const name = [u.first_name, u.last_name].filter(Boolean).join(' ').trim();
  return name ? `${name}'s family` : NEUTRAL_CREDIT;
}
