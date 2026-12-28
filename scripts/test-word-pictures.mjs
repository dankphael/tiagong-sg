// node scripts/test-word-pictures.mjs: the photos on dictionary words.
import assert from "node:assert/strict";
import fs from "node:fs";
import { wordPicture, normaliseMeaning } from "../src/lib/wordPictures.js";

const read = f => fs.readFileSync(new URL(`../${f}`, import.meta.url));
const pictures = JSON.parse(read("src/data/wordPictures.json"));
const { words } = JSON.parse(read("public/dictionary.json"));
const meanings = new Set(words.map(w => normaliseMeaning(w.definitions?.[0]?.english)));

for (const p of pictures) {
  assert.match(p.licence, /^(cc0|public domain|pdm)/i, `${p.file}: only CC0 or public domain`);
  assert.match(p.page, /^https:\/\//, `${p.file}: says where it came from`);
  assert.ok(p.alt, `${p.file}: has alt text`);
  assert.ok(read(`public/images/words/${p.file}`).length < 70_000, `${p.file}: under 70 KB`);
  if (p.word_ids) for (const id of p.word_ids) assert.ok(words.some(w => w.id === id), `${p.meaning}: ${id} is in the dictionary`);
  else assert.ok(meanings.has(normaliseMeaning(p.meaning)), `${p.meaning}: is a meaning in the dictionary`);
}
assert.equal(new Set(pictures.map(p => normaliseMeaning(p.meaning))).size, pictures.length, "one photo per meaning");
const listed = new Set(pictures.map(p => p.file));
assert.deepEqual(fs.readdirSync(new URL("../public/images/words", import.meta.url)).filter(f => !f.startsWith(".") && !listed.has(f)), [], "every file has its line");

// The live chicken is for its own entries only, not for chicken as food.
const chicken = pictures.find(p => p.meaning === "chicken");
assert.ok(wordPicture(chicken.word_ids[0], "Chicken"));
for (const w of words.filter(w => /chicken/i.test(w.definitions?.[0]?.english) && !chicken.word_ids.includes(w.id))) assert.equal(wordPicture(w.id, w.definitions[0].english), null, w.id);

// Whole meanings only.
assert.equal(wordPicture("x", " Tea ")?.src, "/images/words/tea.webp");
for (const m of ["Fish ball", "To eat noodles", "Tea house", "", undefined]) assert.equal(wordPicture("x", m) && m, null, `${m}: no photo of something else`);
console.log(`${pictures.length} photos on ${words.filter(w => wordPicture(w.id, w.definitions?.[0]?.english)).length} of ${words.length} words`);
