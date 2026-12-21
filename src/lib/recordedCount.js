// Dictionary entries have plain UUIDs. Lesson phrases ("s_"), community new
// words ("n_") and the 100-word list ("sprint:<word>") don't, and none of
// those are dictionary words.
const DICTIONARY_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

// How many dictionary words have at least one approved real recording.
// Read from the community overlay (approved contributions), which
// AppProvider already fetches on every page. Never hard-code this number.
export function recordedDictionaryWordCount(overlay) {
  const variants = overlay?.variants || {};
  let n = 0;
  for (const [wordId, list] of Object.entries(variants)) {
    if (!DICTIONARY_ID.test(wordId)) continue;
    if ((list || []).some(v => v.variant_type === "pronunciation")) n += 1;
  }
  return n;
}

// Entries in public/dictionary.json, counted at build time in next.config
// so the home page doesn't download the whole dictionary to show it.
export const DICTIONARY_WORD_COUNT = Number(process.env.DICTIONARY_WORD_COUNT) || 0;
