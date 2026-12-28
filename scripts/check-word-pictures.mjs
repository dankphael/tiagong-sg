// node scripts/check-word-pictures.mjs: the photos on dictionary words
// (src/data/wordPictures.json, public/images/words/). Runs before every
// build, so a photo with something missing can't go live.
import fs from "node:fs";
import { wordPicture, normaliseMeaning } from "../src/lib/wordPictures.mjs";

const root = new URL("../", import.meta.url);
const pictures = JSON.parse(fs.readFileSync(new URL("src/data/wordPictures.json", root)));
const { words } = JSON.parse(fs.readFileSync(new URL("public/dictionary.json", root)));
const byId = new Map(words.map(w => [w.id, w]));
const meaning = w => w.definitions?.[0]?.english || "";
const wrong = [], unused = [];

const matches = new Map(); // word id → files, for one way of matching at a time
const match = (kind, id, file) => { const k = `${kind} ${id}`; matches.set(k, [...(matches.get(k) || []), file]); };

for (const p of pictures) {
  const say = m => wrong.push(`${p.file || p.meaning}: ${m}`);
  const size = p.file && fs.existsSync(new URL(`public/images/words/${p.file}`, root)) && fs.statSync(new URL(`public/images/words/${p.file}`, root)).size;
  if (!size) say("the file is missing");
  if (size > 100_000) say(`${Math.round(size / 1000)} KB is too big (100 at most)`);
  if (!p.alt?.trim()) say("no alt text");
  if (!/^https:\/\/\S+$/.test(p.page || "")) say("no source page");
  if (!/^(cc0|public domain|pdm)\b/i.test(p.licence || "")) say(`licence "${p.licence}" is not CC0 or public domain`);
  if (p.word_ids) {
    if (!p.word_ids.length) say("word_ids is empty");
    for (const id of p.word_ids) if (byId.has(id)) match("id", id, p.file); else say(`word ${id} is not in the dictionary`);
  } else {
    const found = words.filter(w => normaliseMeaning(meaning(w)) === normaliseMeaning(p.meaning));
    if (!found.length) unused.push(p.file);
    for (const w of found) match("meaning", w.id, p.file);
  }
}
for (const [k, files] of matches) if (files.length > 1) wrong.push(`word ${k.split(" ")[1]} (${meaning(byId.get(k.split(" ")[1]))}) matches ${files.join(" and ")}`);

const listed = new Set(pictures.map(p => p.file));
for (const f of fs.readdirSync(new URL("public/images/words", root))) if (!f.startsWith(".") && !listed.has(f)) wrong.push(`${f}: has no line in wordPictures.json`);

// The rule itself: word ids first, then a whole meaning, never part of one.
for (const p of pictures) for (const id of p.word_ids || []) if (byId.has(id) && !wordPicture(id, meaning(byId.get(id)))?.src.endsWith(`/${p.file}`)) wrong.push(`${p.file}: word ${id} shows something else`);
for (const m of ["Tea house", "To eat noodles", "", undefined]) if (wordPicture("x", m)) wrong.push(`"${m}" got a photo`);

if (unused.length) console.log(`On no word (the meaning isn't in the dictionary, add word_ids): ${unused.join(", ")}`);
console.log(`${pictures.length} photos on ${words.filter(w => wordPicture(w.id, meaning(w))).length} of ${words.length} words`);
if (wrong.length) { console.error(wrong.map(w => `✗ ${w}`).join("\n")); process.exit(1); }
