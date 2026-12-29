import map from "@/data/sprintDictionary.json";
import { sameWordIds } from "@/lib/mergedWords";

// The 100-word list has its own word ids ("sprint:coffee", the same id in
// every dialect), but the same word is often in the dictionary or a lesson
// too, and people record it there. This says which ids are one word, so a
// recording of any of them counts for the list.
// The map is src/data/sprintDictionary.json: same dialect, same word AND same
// meaning, checked by the CLO, and before every build by
// scripts/check-sprint-map.mjs.
// Used by the API and the browser.
const PREFIX = "sprint:";

// Every id a list word goes by in one dialect, the list's own first.
export function listWordIds(dialect, cardId) {
  const same = Object.keys(map.same[dialect]?.[cardId.slice(PREFIX.length)] || {});
  return [cardId, ...new Set(same.flatMap(sameWordIds))];
}

// Dictionary id → the list word it's the same as, per dialect.
const listed = {};
for (const [dialect, words] of Object.entries(map.same)) {
  listed[dialect] = new Map(Object.keys(words).flatMap(concept => listWordIds(dialect, PREFIX + concept).slice(1).map(id => [id, PREFIX + concept])));
}

// Every id a dictionary word goes by, with its list word if it has one.
export function entryIds(dialect, id) {
  const card = listed[dialect]?.get(id);
  return card ? [id, ...listWordIds(dialect, card)] : [id];
}

// Every id whose recordings are heard on this dictionary entry: its own, a
// merged lesson's, and its list word's. The list word's id is the same in
// every dialect, so the recording's dialect must match too.
export function heardIds(dialect, id) {
  const card = listed[dialect]?.get(id);
  return card ? [...sameWordIds(id), card] : sameWordIds(id);
}

// The public variants by word id, with each list word's recordings also under
// the dictionary entries that are the same word. They are the same rows, not
// copies: votes, reports, credit and removal act on the one recording. Only
// recordings are shared, and only this way: what's under the list's own id
// stays as it was. Returns a new object.
export function withListVoices(words, variants) {
  const out = { ...variants };
  for (const w of words) {
    const card = listed[w.dialect]?.get(w.id);
    const voices = card ? (variants[card] || []).filter(v => v.variant_type === "pronunciation" && v.dialect === w.dialect && v.payload?.audioClipId) : [];
    if (voices.length) out[w.id] = [...(variants[w.id] || []), ...voices].sort((a, b) => (b.score || 0) - (a.score || 0));
  }
  return out;
}

// Adds the other ids of every word in the set.
export function withSameWords(dialect, ids) {
  const out = new Set(ids);
  for (const id of ids) for (const other of id.startsWith(PREFIX) ? listWordIds(dialect, id) : entryIds(dialect, id)) out.add(other);
  return out;
}

// Is there a recording anyone can play? The overlay holds public ones only:
// private, held, rejected and removed recordings are never in it.
export function hasPublicVoice(overlay, dialect, ids) {
  return ids.some(id => (overlay?.variants?.[id] || []).some(v => v.variant_type === "pronunciation" && v.dialect === dialect && v.payload?.audioClipId));
}

// A list word's state for this visitor. The API's answer can be a minute or
// two old; the overlay is fetched again after each recording, so once it has
// loaded, it decides what is recorded.
export function liveState(overlay, dialect, card) {
  if (overlay?.recorded === undefined) return card.state;
  if (hasPublicVoice(overlay, dialect, listWordIds(dialect, card.id))) return "recorded";
  return card.state === "recorded" ? "needed" : card.state;
}
