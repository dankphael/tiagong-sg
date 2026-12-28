import pictures from "../data/wordPictures.json" with { type: "json" };

// Real photos for dictionary words, CC0 or public domain only. To add one:
// put the square file in public/images/words/ and a line in
// src/data/wordPictures.json (meaning, file, alt, and where it came from).
// scripts/test-word-pictures.mjs checks them.
//
// A photo goes with a whole English meaning, so it serves that meaning in all
// five dialects: "Tea" gets the tea photo, "Milk tea" doesn't.

// Exceptions, by word id: another picture's meaning, or no picture.
const PICTURE_FOR_WORD = {};
const NO_PICTURE = new Set([]);

export const normaliseMeaning = text => (text || "").toLowerCase().replace(/[.!?]+$/, "").replace(/\s+/g, " ").trim().replace(/^(a|an|the) /, "");

const byMeaning = new Map(pictures.map(p => [normaliseMeaning(p.meaning), p]));

// { src, alt, by } or null. `by` is null when the photographer isn't known.
export function wordPicture(wordId, meaning) {
  if (NO_PICTURE.has(wordId)) return null;
  const p = byMeaning.get(normaliseMeaning(PICTURE_FOR_WORD[wordId] || meaning));
  return p ? { src: `/images/words/${p.file}`, alt: p.alt, by: p.by || null } : null;
}
