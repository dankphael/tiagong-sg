import { recordableEntry } from '@/lib/recordable';
import { sprintCard, isSprintId, SPRINT_PREFIX } from '@/lib/sprint';
import { sprintPicture } from '@/lib/sprintPicture';
import { wordPicture } from '@/lib/wordPictures.mjs';
import { entryIds, listWordIds } from '@/lib/sprintVoices';
import { sameWordIds } from '@/lib/mergedWords';

// For "Words in your voice" on the profile: which of a member's own
// contributions are recordings they can listen to, of which word, and who
// else can hear them. Takes that member's rows from GET /api/contributions.
// Left out: recordings made through a family link (someone else's voice),
// and any that were turned down or taken down.
// Returns a Map of contribution id → { clipId, key, characters, romanisation,
// english, picture, heard }. `heard`: "public", "waiting" or "checkers".
// `key` is the same for every recording of one word in one dialect.
const SHOWN = ['published', 'accepted', 'pending', 'review_only'];

export async function ownVoice(query, rows) {
  const mine = rows.filter(r => r.clip_id && !r.family && SHOWN.includes(r.status)
    && (r.type === 'pronunciation_audio' || r.type === 'new_word'));

  // Words members added live only in the database.
  const added = mine.filter(r => r.type === 'pronunciation_audio' && !isSprintId(r.word_id) && !recordableEntry(r.word_id)).map(r => r.word_id);
  const community = new Map(added.length ? (await query(
    `SELECT word_id, payload FROM word_variants WHERE variant_type = 'new_word' AND word_id = ANY($1::text[])`, [added]
  )).rows.map(r => [r.word_id, r.payload]) : []);

  return new Map(mine.map(r => [r.id, {
    clipId: r.clip_id,
    key: `${r.dialect}|${wordKey(r)}`,
    ...describe(r, community),
    heard: r.status === 'pending' ? 'waiting'
      : r.status === 'review_only' || r.payload?.audioPrivate === true ? 'checkers' : 'public',
  }]));
}

function wordKey(r) {
  if (!r.word_id) return `new:${r.id}`;
  const ids = isSprintId(r.word_id) ? listWordIds(r.dialect, r.word_id) : entryIds(r.dialect, r.word_id);
  return ids.find(isSprintId) || sameWordIds(r.word_id)[0];
}

function describe(r, community) {
  if (r.type === 'pronunciation_audio' && isSprintId(r.word_id)) {
    const c = sprintCard(r.dialect, r.word_id.slice(SPRINT_PREFIX.length));
    if (c) return { characters: c.characters, romanisation: c.romanisation, english: c.english, picture: sprintPicture(r.dialect, c) };
  }
  const entry = r.type === 'pronunciation_audio' && recordableEntry(r.word_id);
  if (entry) {
    const english = entry.definitions?.[0]?.english || '';
    return { characters: entry.headword?.traditional || '', romanisation: entry.headword?.romanized || '', english, picture: wordPicture(r.word_id, english)?.src || null };
  }
  const p = (r.type === 'new_word' ? r.payload : community.get(r.word_id)) || {};
  return { characters: p.traditional || '', romanisation: p.romanized || '', english: p.english || '', picture: null };
}
