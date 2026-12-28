import pictures from "../data/wordPictures.json" with { type: "json" };

// Real photos for dictionary words, CC0 or public domain only. To add one:
// put the square file in public/images/words/ and a line in
// src/data/wordPictures.json (meaning, file, alt, and where it came from).
// scripts/check-word-pictures.mjs checks them before every build.
//
// A photo goes with a whole English meaning, so it serves that meaning in all
// five dialects: "Tea" gets the tea photo, "Milk tea" doesn't. A line with
// "word_ids" is only for those entries, never by meaning (a live chicken for
// 雞 the animal, not for 雞 on the food list).

// Entries that must not get a photo, by word id.
const NO_PICTURE = new Set([]);

export const normaliseMeaning = text => (text || "").toLowerCase().replace(/[.!?]+$/, "").replace(/\s+/g, " ").trim().replace(/^(a|an|the) /, "");

const byWord = new Map(pictures.flatMap(p => (p.word_ids || []).map(id => [id, p])));
const byMeaning = new Map(pictures.filter(p => !p.word_ids).map(p => [normaliseMeaning(p.meaning), p]));

// { src, alt, by } or null. `by` is null when the photographer isn't known.
export function wordPicture(wordId, meaning) {
  if (NO_PICTURE.has(wordId)) return null;
  const p = byWord.get(wordId) || byMeaning.get(normaliseMeaning(meaning));
  return p ? { src: `/images/words/${p.file}`, alt: p.alt, by: p.by || null } : null;
}
