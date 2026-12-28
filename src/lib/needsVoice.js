import dictionary from '../../public/dictionary.json';
import { query } from '@/lib/db';
import { sprintCards } from '@/lib/sprint';
import { withSameWords } from '@/lib/sprintVoices';

// Word ids in this dialect that have a recording, or one waiting for a check,
// with the other ids of the same words.
export async function recordedIds(dialect) {
  const { rows } = await query(
    `SELECT DISTINCT word_id FROM contributions
      WHERE type = 'pronunciation_audio' AND dialect = $1 AND status IN ('published', 'accepted', 'review_only', 'pending')`,
    [dialect]
  );
  return withSameWords(dialect, rows.map(r => r.word_id));
}

// This dialect's dictionary words, everyday ones first as their own list.
export function dictionaryWords(dialect) {
  const all = (dictionary.words || []).filter(w => w.dialect === dialect && w.headword?.traditional && w.definitions?.[0]?.english);
  return { all, everyday: all.filter(w => w.frequency === 'very_common') };
}

// The page for the next word that needs a voice, or null if none is left:
// the 100-word list first (the word after `after`, going round), then
// everyday dictionary words, then the rest.
export async function nextToRecord(dialect, after) {
  const done = await recordedIds(dialect);
  const open = w => w.id !== after && !done.has(w.id);

  const cards = sprintCards(dialect);
  const at = cards.findIndex(c => c.id === after);
  const card = [...cards.slice(at + 1), ...cards.slice(0, at + 1)].find(c => c.characters && open(c));
  if (card) return `/record/${dialect}/${card.conceptId}`;

  const { all, everyday } = dictionaryWords(dialect);
  const word = everyday.find(open) || all.find(open);
  return word ? `/record/${word.id}` : null;
}
