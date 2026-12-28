import { wordPicture } from '@/lib/wordPictures.mjs';
import map from '@/data/sprintDictionary.json';

// The photo the same word has in the dictionary, or one for this exact meaning.
export function sprintPicture(dialect, card) {
  const { same, leftOut } = map; // left out for its reading, not its meaning
  const entries = [...Object.entries(same[dialect]?.[card.conceptId] || {}), ...Object.entries(leftOut[dialect]?.[card.conceptId] || {}).map(([id, e]) => [id, e.meaning])];
  for (const [id, meaning] of [...entries, [null, card.english]]) {
    const p = wordPicture(id, meaning);
    if (p) return p.src;
  }
  return null;
}
