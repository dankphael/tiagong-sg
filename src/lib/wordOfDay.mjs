import { wordPicture, normaliseMeaning } from "./wordPictures.mjs";
import { daysBetween, wrapIndex } from "./wordsToSay.mjs";
import everyday from "../data/everydayWords.json" with { type: "json" };

// Word of the day: one word per Singapore calendar day, the same for everyone,
// from public/word-of-the-day.json (built by scripts/word_of_day.py). The five
// dialects take turns.
//
//   { start: "2027-01-01", order: [id, ...], dated: { "2027-02-06": id } }
//
// Only pleasant, everyday words with a photo: src/data/everydayWords.json has
// the meanings. canFeature() holds that rule for the daily word and for the
// photo cards on the signed-in home page, so a word taken off the list goes
// from both.
//
// Pure functions only, so scripts/test-word-of-day.mjs can run them in Node.

// meaning → its subject: food, drink, animals, transport, other or plain.
const EVERYDAY = new Map(Object.entries(everyday).flatMap(([subject, meanings]) => meanings.map(m => [m, subject])));
const meaningOf = word => word?.definitions?.[0]?.english || "";
export const canFeature = word => !!word?.headword?.traditional && EVERYDAY.has(normaliseMeaning(meaningOf(word))) && !!wordPicture(word.id, meaningOf(word));

// Today's id, or null. `ok(id)` says whether the word may still be shown. One
// that may not (withdrawn since the list was built) gives way to a word from
// half the list away, so the same word doesn't come up two days running.
export function pickWordId(list, today, ok = () => true) {
  if (!list || !today) return null;
  const dated = list.dated?.[today];
  if (dated && ok(dated)) return dated;
  const ids = list.order;
  if (!Array.isArray(ids) || ids.length === 0 || !list.start) return null;
  const days = daysBetween(list.start, today);
  if (!Number.isFinite(days)) return null;
  const first = wrapIndex(days, ids.length);
  if (ok(ids[first])) return ids[first];
  const half = first + Math.floor(ids.length / 2);
  for (let i = 0; i < ids.length; i++) {
    const id = ids[(half + i) % ids.length];
    if (ok(id)) return id;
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
    // Some entries start small ("bottle"), some don't ("River").
    english: (def.english || "").replace(/^./, c => c.toUpperCase()),
    example: ex && (ex.text_source_lang || ex.text_target_lang)
      ? { text: ex.text_source_lang || "", english: ex.text_target_lang || "" }
      : null,
    verifiedBy: word.verified_by || null,
    picture: wordPicture(word.id, def.english),
  };
}

// Today's card, or null. When `recordedIds` (a Set of word ids with real
// community audio) is passed and non-empty, only recorded words are eligible.
export function wordOfTheDay(list, words, today, recordedIds = null) {
  const byId = new Map(words.map(w => [w.id, w]));
  if (recordedIds && recordedIds.size > 0) {
    const id = pickWordId(list, today, x => canFeature(byId.get(x)) && recordedIds.has(x));
    if (id) return toCard(byId.get(id));

    // Fallback among recorded words if none of word-of-the-day.json's curated
    // entries have a recording yet: prefer recorded words with a photo.
    const recordedWithPhoto = words.filter(w => recordedIds.has(w.id) && w.headword?.traditional && wordPicture(w.id, meaningOf(w)));
    const pool = recordedWithPhoto.length > 0
      ? recordedWithPhoto
      : words.filter(w => recordedIds.has(w.id) && w.headword?.traditional);
    if (pool.length > 0) {
      const days = list?.start && today ? daysBetween(list.start, today) : 0;
      const idx = wrapIndex(Number.isFinite(days) ? days : 0, pool.length);
      return toCard(pool[idx]);
    }
  }
  const id = pickWordId(list, today, x => canFeature(byId.get(x)));
  return id ? toCard(byId.get(id)) : null;
}

// Every featured word, small enough to send to the home page:
// { hokkien: [{ id, traditional, romanization, english, picture, subject }], ... }
export function photoWords(words) {
  const out = {};
  for (const w of words) {
    if (!canFeature(w)) continue;
    const { id, dialect, traditional, romanization, english, picture } = toCard(w);
    (out[dialect] ||= []).push({ id, dialect, traditional, romanization, english, picture: picture.src, subject: EVERYDAY.get(normaliseMeaning(meaningOf(w))) });
  }
  return out;
}
