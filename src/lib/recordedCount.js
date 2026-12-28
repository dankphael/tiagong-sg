// How many dictionary words have a real recording, for the home page and
// /community. The overlay API counts them once per dialect ({ hokkien: 2, … },
// see countRecorded), only words that are in the dictionary now, so the two
// pages can't disagree. Never hard-code this number.
export function countRecorded(words, variants) {
  const n = {};
  for (const w of words) {
    if ((variants[w.id] || []).some(v => v.variant_type === "pronunciation")) n[w.dialect] = (n[w.dialect] || 0) + 1;
  }
  return n;
}
// null until the count has loaded: "not known yet" must never read as "0".
export function recordedDictionaryWordCount(overlay) {
  if (!overlay?.recorded) return null;
  return Object.values(overlay.recorded).reduce((a, b) => a + b, 0);
}

// Entries in public/dictionary.json, counted at build time in next.config
// so the home page doesn't download the whole dictionary to show it.
export const DICTIONARY_WORD_COUNT = Number(process.env.DICTIONARY_WORD_COUNT) || 0;
