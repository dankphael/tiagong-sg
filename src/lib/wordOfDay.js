// Word of the day: picks one entry per dialect per Singapore calendar day
// from the CLO's curated list (public/word-of-the-day.json, built by
// scripts/word_of_day.py). Everyone sees the same word on the same day.
//
// The list looks like:
//   { start: "2027-01-01",
//     dialects: { hokkien: [id, ...], cantonese: [...], ... },
//     dated: { "2027-02-06": { cantonese: id } } }
//
// Pure functions only, so scripts/test-word-of-day.mjs can run them in Node.

const DAY_MS = 86_400_000;

// Whole days from `start` to `today`, both "YYYY-MM-DD". Negative before
// the start date (the list may start in the future).
export function daysBetween(start, today) {
  return Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / DAY_MS);
}

// JS `%` keeps the sign of the left side (-1 % 5 === -1); this always
// returns 0..len-1.
export function wrapIndex(n, len) {
  return ((n % len) + len) % len;
}

// Today's id for one dialect, or null. `hasWord(id)` says whether the id is
// still in the dictionary; a missing one (withdrawn since the list was
// built) is skipped in favour of the next id in the list.
export function pickWordId(list, dialect, today, hasWord = () => true) {
  if (!list || !dialect || !today) return null;
  const dated = list.dated?.[today]?.[dialect];
  if (dated && hasWord(dated)) return dated;
  const ids = list.dialects?.[dialect];
  if (!Array.isArray(ids) || ids.length === 0 || !list.start) return null;
  const days = daysBetween(list.start, today);
  if (!Number.isFinite(days)) return null;
  const first = wrapIndex(days, ids.length);
  for (let i = 0; i < ids.length; i++) {
    const id = ids[(first + i) % ids.length];
    if (hasWord(id)) return id;
  }
  return null;
}

// Simplified is shown only when it is the same word written differently:
// many entries store a Mandarin equivalent there instead (e.g. 吃饱了吗 for
// 食飽未). Same character count is the CLO's rule for "same word".
export function simplifiedToShow(headword) {
  const trad = headword?.traditional || "";
  const simp = headword?.simplified || "";
  if (!simp || simp === trad) return null;
  return [...simp].length === [...trad].length ? simp : null;
}

// The small, display-ready shape the home page needs, from a full
// dictionary.json entry.
export function toCard(word) {
  const def = word.definitions?.[0] || {};
  const ex = def.examples?.[0];
  const pron = word.pronunciations?.[0] || {};
  return {
    id: word.id,
    dialect: word.dialect,
    traditional: word.headword?.traditional || "",
    // Traditional only for now: ~290 listed entries hold a different word in
    // `simplified`, some the same length (禮拜/星期). Use simplifiedToShow() again after #70 merges.
    simplified: null,
    // pronunciations[0].romanization is the field; ~146 entries still use
    // "romanized" until the label fix lands, then fall back to the headword.
    romanization: pron.romanization || pron.romanized || word.headword?.romanized || "",
    english: def.english || "",
    example: ex && (ex.text_source_lang || ex.text_target_lang)
      ? { text: ex.text_source_lang || "", english: ex.text_target_lang || "" }
      : null,
    verifiedBy: word.verified_by || null,
  };
}

// One card per dialect for `today`, keyed by dialect id. Dialects with no
// pick are left out.
export function wordsOfTheDay(list, words, today) {
  const byId = new Map(words.map(w => [w.id, w]));
  const out = {};
  for (const dialect of Object.keys(list?.dialects || {})) {
    const id = pickWordId(list, dialect, today, x => byId.has(x));
    if (id) out[dialect] = toCard(byId.get(id));
  }
  return out;
}
