// node scripts/check-sprint-map.mjs: which dictionary entries and lesson
// phrases are the same word as each word on the 100-word list
// (src/data/sprintDictionary.json). A recording of either counts for the list.
// Runs before every build. It fails if an entry on the map has gone, or no
// longer has the same dialect, characters and meaning, or if one that is left
// out gets back in as another id of a merged word. An entry with the same
// characters that nobody has judged yet only prints a line: ask the CLO, then
// add it to "same" or "leftOut".
import fs from "node:fs";
import { lessons } from "../src/data/staticData.js";
import { staticPhraseId } from "../src/lib/wordId.js";

const merged = JSON.parse(fs.readFileSync(new URL("../src/data/mergedWords.json", import.meta.url))).merged;
const wordOf = id => merged[id]?.into || id;

const read = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url)));
const { concepts } = read("src/data/sprint/first-100.json");
const { same, spelled, leftOut } = read("src/data/sprintDictionary.json");

const entries = new Map();
for (const w of read("public/dictionary.json").words)
  entries.set(w.id, { dialect: w.dialect, characters: w.headword?.traditional || "", say: w.headword?.romanized, meaning: (w.definitions || []).map(d => d.english).join(" / ") });
for (const [dialect, categories] of Object.entries(lessons)) for (const [category, list] of Object.entries(categories)) for (const p of list)
  entries.set(staticPhraseId(dialect, category, p.phrase), { dialect, characters: p.chinese || "", say: p.phrase, meaning: p.meaning || "" });

const wrong = [], unjudged = [];
const seen = new Map();
const out = new Set(Object.values(leftOut).flatMap(words => Object.values(words)).flatMap(Object.keys));
for (const id of out) if (!entries.has(id)) wrong.push(`left out ${id}: no such entry`);
const outWords = new Set([...out].map(wordOf));
let count = 0;
for (const [dialect, words] of Object.entries(same)) for (const [concept, ids] of Object.entries(words)) {
  const c = concepts.find(x => x.id === concept);
  if (!c?.[dialect]) { wrong.push(`${dialect} ${concept}: not on the list`); continue; }
  const characters = c[dialect].characters || c.characters;
  for (const [id, meaning] of Object.entries(ids)) {
    const e = entries.get(id), say = m => wrong.push(`${dialect} ${concept} ${characters} → ${id}: ${m}`);
    count++;
    if (!e) say("no such entry");
    else if (e.dialect !== dialect) say(`is ${e.dialect}`);
    else if (e.characters !== (spelled[id] || characters)) say(`is written ${e.characters}`);
    else if (e.meaning !== meaning) say(`now means "${e.meaning}", was "${meaning}". Still the same word?`);
    if (outWords.has(wordOf(id))) say("is the same merged word as one that is left out");
    if (seen.has(id)) say(`also on ${seen.get(id)}`);
    seen.set(id, concept);
  }
}
for (const c of concepts) for (const dialect of Object.keys(same)) {
  const characters = c[dialect]?.characters || c.characters;
  for (const [id, e] of entries) if (c[dialect] && e.dialect === dialect && e.characters === characters && !seen.has(id) && !out.has(id))
    unjudged.push({ dialect, concept: c.id, id, ...e, list: c.english, listSay: c[dialect].romanisation });
}
if (process.argv.includes("--json")) { console.log(JSON.stringify(unjudged)); process.exit(); }
for (const u of unjudged) console.log(`not judged yet: ${u.dialect} ${u.concept} ("${u.list}") and ${u.id} ${u.characters} ${u.say} ("${u.meaning}")`);
if (wrong.length) { console.error(`100-word map:\n  ${wrong.join("\n  ")}`); process.exit(1); }
console.log(`100-word map: ${count} entries on ${Object.values(same).reduce((n, w) => n + Object.keys(w).length, 0)} list words, all match`);
