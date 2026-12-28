// node scripts/test-first-page.mjs: the dictionary's order before any search.
import assert from "node:assert/strict";
import fs from "node:fs";
import { mixFirstPage } from "../src/lib/firstPage.mjs";
import { wordPicture } from "../src/lib/wordPictures.mjs";

const { words } = JSON.parse(fs.readFileSync(new URL("../public/dictionary.json", import.meta.url)));
const phrases = words.map(w => ({ wordId: w.id, dialect: w.dialect, category: w.tags?.[0] || "other", chinese: w.headword?.traditional, meaning: w.definitions?.[0]?.english || "", frequency: w.frequency }));
const mixed = mixFirstPage(phrases), page = mixed.slice(0, 60), hasPhoto = p => !!wordPicture(p.wordId, p.meaning);

assert.equal(mixed.length, phrases.length, "no word is lost or doubled");
assert.equal(new Set(mixed).size, phrases.length);
assert.deepEqual(mixFirstPage(phrases), mixed, "the same every time");
assert.deepEqual(mixFirstPage([...phrases, { wordId: "n_1", isCommunity: true, dialect: "hokkien", meaning: "Tea", chinese: "茶" }]).slice(0, 60), page, "a member's new word doesn't move it");
for (let i = 0; i < 60; i += 2) assert.equal(page.slice(i, i + 2).filter(hasPhoto).length, 1, `one photo on cards ${i + 1} and ${i + 2}`);
assert.equal(new Set(page.slice(0, 5).map(p => p.dialect)).size, 5, "all five dialects in the first five cards");
const photos = page.filter(hasPhoto);
assert.equal(new Set(page.slice(0, 15).filter(hasPhoto).map(p => p.dialect)).size, 5, "the photos on a phone's first 15 cards cover all five dialects");
assert.equal(new Set(photos.map(p => wordPicture(p.wordId, p.meaning).src)).size, photos.length, "no photo twice");
const numbers = page.flatMap((p, i) => (p.category === "numbers" ? [i] : []));
assert.ok(numbers.every((n, i) => !i || n - numbers[i - 1] > 10), "numbers are well apart");
for (const dish of ["Have you eaten?", "Laksa", "Hainanese chicken rice", "Bak kut teh", "Char kway teow"]) assert.ok(page.slice(0, 20).some(p => p.meaning === dish), `${dish} is among the first 20`);
if (process.argv.includes("--list")) page.forEach((p, i) => console.log(i + 1, hasPhoto(p) ? "PHOTO" : "     ", p.dialect.padEnd(10), p.chinese, p.meaning));
console.log(`first page: ${photos.length} photos on 60 cards`);
