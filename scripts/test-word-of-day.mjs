// Checks for the word of the day (src/lib/wordOfDay.mjs, wordsToSay.mjs) and the
// list the site really uses. Runs before every build.
// Run: node scripts/test-word-of-day.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { pickWordId, simplifiedToShow, toCard, canFeature, wordOfTheDay, photoWords } from "../src/lib/wordOfDay.mjs";
import { daysBetween, wrapIndex, wordsToSay } from "../src/lib/wordsToSay.mjs";

const read = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url)));
const list = { start: "2027-01-01", order: ["a", "b", "c", "d"], dated: { "2027-02-06": "x" } };

assert.equal(daysBetween("2027-01-01", "2027-01-04"), 3);
assert.equal(daysBetween("2027-01-01", "2026-12-20"), -12);
// Negative day counts (before the list's start date) still give a valid index.
assert.equal(wrapIndex(-1, 3), 2);
assert.equal(wrapIndex(-12, 3), 0);
assert.equal(wrapIndex(7, 3), 1);

assert.equal(pickWordId(list, "2027-01-01"), "a");
assert.equal(pickWordId(list, "2027-01-02"), "b");
assert.equal(pickWordId(list, "2027-01-05"), "a");
assert.equal(pickWordId(list, "2026-12-31"), "d");
assert.equal(pickWordId(list, "2027-02-06"), "x"); // a dated pick wins on its day
assert.equal(pickWordId(list, "2027-02-06", id => id !== "x"), "a"); // unless it may not be shown
// A withdrawn word gives way to one from half the list away, not tomorrow's.
assert.equal(pickWordId(list, "2027-01-01", id => id !== "a"), "c");
assert.equal(pickWordId(list, "2027-01-01", () => false), null);
assert.equal(pickWordId(null, "2027-01-01"), null);

// Simplified only when it's the same word (same length) written differently.
assert.equal(simplifiedToShow({ traditional: "食飽未", simplified: "吃饱了吗" }), null);
assert.equal(simplifiedToShow({ traditional: "你好", simplified: "你好" }), null);
assert.equal(simplifiedToShow({ traditional: "飲茶", simplified: "饮茶" }), "饮茶");

// Romanisation: pronunciations[0].romanization, then .romanized, then headword.
const base = { id: "a", dialect: "hokkien", headword: { traditional: "你好", simplified: "你好", romanized: "head" }, definitions: [{ english: "Hello", examples: [{ text_source_lang: "Lí-hó!", text_target_lang: "Hello!" }] }] };
assert.equal(toCard({ ...base, pronunciations: [{ romanization: "lí-hó" }] }).romanization, "lí-hó");
assert.equal(toCard({ ...base, pronunciations: [{ romanized: "li2-ho2" }] }).romanization, "li2-ho2");
assert.equal(toCard({ ...base, pronunciations: [] }).romanization, "head");
assert.equal(toCard({ ...base, headword: { traditional: "飲茶", simplified: "饮茶" } }).simplified, null);
assert.deepEqual(toCard(base).example, { text: "Lí-hó!", english: "Hello!" });
assert.equal(toCard({ ...base, definitions: [{ english: "Hi" }] }).example, null);

// Only pleasant, everyday words with a photo.
const says = english => ({ ...base, definitions: [{ english }] });
for (const m of ["Rice", "Coffee", "a flower"]) assert.ok(canFeature(says(m)), m);
for (const m of ["Hate", "Angry", "Afraid", "Bitter", "Knife", "Beer", "Hello", ""]) assert.ok(!canFeature(says(m)), m);

// The real list: every day for two years, whatever the day.
const { words } = read("public/dictionary.json"), real = read("public/word-of-the-day.json"), photos = [];
for (let i = 0; i < 730; i++) {
  const day = new Date(Date.parse("2026-12-28") + i * 86_400_000).toISOString().slice(0, 10);
  const w = wordOfTheDay(real, words, day);
  assert.ok(w?.picture && w.traditional && w.romanization && w.english, `${day} has a whole word`);
  assert.ok(!photos.slice(-7).includes(w.picture.src), `${day}: ${w.english} was shown less than a week before`);
  photos.push(w.picture.src);
}
assert.ok(real.order.every(id => canFeature(words.find(w => w.id === id))), "every listed word keeps the rule");

// "Can you say these?"
const say = photoWords(words);
for (const [d, l] of Object.entries(say)) {
  const id = l[0].id, only = new Set(l.slice(0, 2).map(w => w.id));
  const four = wordsToSay([l], () => 0, "2026-12-28", null);
  assert.equal(four.length, 4, d);
  assert.equal(new Set(four.map(w => w.picture)).size, 4, `${d}: no photo twice`);
  assert.notDeepEqual(wordsToSay([l], () => 0, "2026-12-29", null), four, `${d}: new words tomorrow`);
  assert.ok(wordsToSay([l], x => (only.has(x) ? 0 : 1), "2026-12-28", null).slice(0, 2).every(w => only.has(w.id)), `${d}: unrecorded words first, then filled up to four`);
  assert.ok(!wordsToSay([l], x => (x === id ? 0 : 5), "2026-12-28", { picture: { src: l[0].picture } }).some(w => w.picture === l[0].picture), `${d}: not today's word`);
}
assert.equal(new Set(wordsToSay(Object.values(say), () => 0, "2026-12-28", null).map(w => w.dialect)).size, 4, "no dialect picked: four different ones");

console.log(`word of the day: ${real.order.length} words, all checks passed`);
