// node scripts/test-first-page.mjs: the dictionary's order before any search.
import assert from "node:assert/strict";
import fs from "node:fs";
import { mixFirstPage } from "../src/lib/firstPage.js";
import { wordPicture } from "../src/lib/wordPictures.js";

const { words } = JSON.parse(fs.readFileSync(new URL("../public/dictionary.json", import.meta.url)));
const phrases = words.map(w => ({ wordId: w.id, dialect: w.dialect, chinese: w.headword?.traditional, meaning: w.definitions?.[0]?.english || "", frequency: w.frequency }));
const mixed = mixFirstPage(phrases), page = mixed.slice(0, 60), hasPhoto = p => !!wordPicture(p.wordId, p.meaning);

assert.equal(mixed.length, phrases.length, "no word is lost or doubled");
assert.equal(new Set(mixed).size, phrases.length);
assert.deepEqual(mixFirstPage(phrases), mixed, "the same every time");
assert.deepEqual(mixFirstPage([...phrases, { wordId: "n_1", isCommunity: true, dialect: "hokkien", meaning: "Tea", chinese: "茶" }]).slice(0, 60), page, "a member's new word doesn't move it");
for (let i = 0; i + 3 <= page.length; i++) assert.ok(page.slice(i, i + 3).some(hasPhoto), `a photo among cards ${i + 1} to ${i + 3}`);
for (let i = 0; i < 60; i += 15) assert.equal(new Set(page.slice(i, i + 15).map(p => p.dialect)).size, 5, `all five dialects among cards ${i + 1} to ${i + 15}`);
const photos = page.filter(hasPhoto);
for (let i = 1; i < photos.length; i++) assert.notEqual(photos[i].meaning, photos[i - 1].meaning, "not the same photo twice running");
if (process.argv.includes("--list")) page.forEach((p, i) => console.log(i + 1, hasPhoto(p) ? "PHOTO" : "     ", p.dialect.padEnd(10), p.chinese, p.meaning));
console.log(`first page: ${photos.length} photos on 60 cards`);
