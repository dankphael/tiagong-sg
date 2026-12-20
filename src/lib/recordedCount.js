import { isSyntheticWordId } from "@/lib/wordId";

// How many dictionary words have at least one approved real recording.
// Read from the community overlay (approved contributions), which
// AppProvider already fetches on every page. Lesson phrases and community
// new-words have synthetic ids and aren't dictionary entries, so they
// aren't counted. Never hard-code this number.
export function recordedDictionaryWordCount(overlay) {
  const variants = overlay?.variants || {};
  let n = 0;
  for (const [wordId, list] of Object.entries(variants)) {
    if (isSyntheticWordId(wordId)) continue;
    if ((list || []).some(v => v.variant_type === "pronunciation")) n += 1;
  }
  return n;
}

// Entries in public/dictionary.json, counted at build time in next.config
// so the home page doesn't download the whole dictionary to show it.
export const DICTIONARY_WORD_COUNT = Number(process.env.DICTIONARY_WORD_COUNT) || 0;
