import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// The 100-word sprint (elder-first plan item 4): the CLO's list,
// src/data/sprint/first-100.json (PR #101). Each concept has a block per
// dialect with that dialect's own characters and romanisation; a block
// with a `doubt` note, or with no characters or romanisation, is
// unconfirmed: exactly the words to ask speakers for.
// Sprint words are recorded with word_id 'sprint:<concept id>' plus the
// dialect, because most aren't dictionary entries.
// Read at runtime so this works before and after #101 merges (an absent
// file means no sprint).

export const SPRINT_PREFIX = 'sprint:';
let cache;
export function sprintData() {
  if (cache !== undefined) return cache;
  try {
    cache = JSON.parse(readFileSync(join(process.cwd(), 'src', 'data', 'sprint', 'first-100.json'), 'utf8'));
  } catch {
    cache = null;
  }
  return cache;
}

export function sprintDialects() {
  const d = sprintData();
  if (!d?.concepts) return [];
  const keys = new Set();
  for (const c of d.concepts) for (const k of Object.keys(c)) if (c[k] && typeof c[k] === 'object' && 'romanisation' in c[k]) keys.add(k);
  return [...keys];
}

// The card for one concept in one dialect, or null.
export function sprintCard(dialect, conceptId) {
  const d = sprintData();
  const c = d?.concepts?.find(x => x.id === conceptId);
  const b = c?.[dialect];
  if (!c || !b) return null;
  const characters = b.characters || '';
  return {
    id: SPRINT_PREFIX + c.id,
    conceptId: c.id,
    dialect,
    category: c.category,
    characters: characters || c.characters || '',
    romanisation: b.romanisation || '',
    english: c.english || '',
    // The concept's Mandarin meaning, or this dialect's own where it differs.
    mandarin: b.mandarin || c.mandarin || '',
    unconfirmed: !!b.doubt || !b.characters || !b.romanisation,
  };
}

export function sprintCards(dialect) {
  const d = sprintData();
  return (d?.concepts || []).map(c => sprintCard(dialect, c.id)).filter(Boolean);
}

export function isSprintId(id) {
  return typeof id === 'string' && id.startsWith(SPRINT_PREFIX);
}
