import { getEntry } from '@/lib/review';
import { lessons } from '@/data/staticData';
import { staticPhraseId } from '@/lib/wordId';

// Any word that /record/<id> can record: a dictionary entry, or a lesson
// phrase ("s_…", lib/wordId.js), returned in the dictionary's shape.
// Community words ("n_…") live only in the database, so they aren't here.
let phrases = null;
function phraseIndex() {
  if (!phrases) {
    phrases = new Map();
    for (const [dialect, categories] of Object.entries(lessons)) {
      for (const [category, list] of Object.entries(categories)) {
        for (const p of list) {
          const id = staticPhraseId(dialect, category, p.phrase);
          phrases.set(id, {
            id, dialect,
            headword: { traditional: p.chinese || '', romanized: p.phrase },
            definitions: [{ english: p.meaning || '' }],
          });
        }
      }
    }
  }
  return phrases;
}

export function recordableEntry(id) {
  return getEntry(id) || (typeof id === 'string' ? phraseIndex().get(id) || null : null);
}
