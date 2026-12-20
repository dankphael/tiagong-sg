// Checks for the Word of the day picker (src/lib/wordOfDay.js).
// Run: node scripts/test-word-of-day.mjs
import assert from "node:assert/strict";
import { daysBetween, wrapIndex, pickWordId, simplifiedToShow, toCard, wordsOfTheDay } from "../src/lib/wordOfDay.js";

const list = {
  start: "2027-01-01",
  dialects: { hokkien: ["a", "b", "c"], cantonese: ["x", "y"] },
  dated: { "2027-02-06": { cantonese: "y" } },
};

assert.equal(daysBetween("2027-01-01", "2027-01-01"), 0);
assert.equal(daysBetween("2027-01-01", "2027-01-04"), 3);
assert.equal(daysBetween("2027-01-01", "2026-12-20"), -12);

// Negative day counts (before the list's start date) still give a valid index.
assert.equal(wrapIndex(-1, 3), 2);
assert.equal(wrapIndex(-12, 3), 0);
assert.equal(wrapIndex(7, 3), 1);

assert.equal(pickWordId(list, "hokkien", "2027-01-01"), "a");
assert.equal(pickWordId(list, "hokkien", "2027-01-02"), "b");
assert.equal(pickWordId(list, "hokkien", "2027-01-04"), "a");
assert.equal(pickWordId(list, "hokkien", "2026-12-31"), "c");
assert.equal(pickWordId(list, "hokkien", "2026-12-20"), "a");

// A dated pick wins on its day, for its dialect only.
assert.equal(pickWordId(list, "cantonese", "2027-02-06"), "y");
assert.equal(pickWordId(list, "hokkien", "2027-02-06"), list.dialects.hokkien[wrapIndex(36, 3)]);

// A withdrawn id is skipped for the next one; none left gives null.
assert.equal(pickWordId(list, "hokkien", "2027-01-01", id => id !== "a"), "b");
assert.equal(pickWordId(list, "hokkien", "2027-01-03", id => id !== "c"), "a");
assert.equal(pickWordId(list, "hokkien", "2027-01-01", () => false), null);
assert.equal(pickWordId(list, "hakka", "2027-01-01"), null);
assert.equal(pickWordId(null, "hokkien", "2027-01-01"), null);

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

const cards = wordsOfTheDay(list, [{ ...base, id: "a" }, { ...base, id: "x", dialect: "cantonese" }], "2027-01-01");
assert.deepEqual(Object.keys(cards).sort(), ["cantonese", "hokkien"]);
assert.equal(cards.hokkien.id, "a");

console.log("word-of-day: all checks passed");
