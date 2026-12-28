// Test cases from ops/linguistics/spelling-search.md for any-spelling search
// (src/lib/spellingSearch.js).
// Run: node scripts/test-spelling-search.mjs
//
// Part 1 runs the spec's cases on entries shaped as the spec describes
// (Tâi-lô Hokkien, sg_spelling filled). These must all pass.
// Part 2 runs the same searches on today's public/dictionary.json and only
// reports: until the CLO's Tâi-lô conversion and sg_spelling data land,
// some real entries can't match yet.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SEARCH_SYNONYMS } from "../src/data/searchSynonyms.js";
import { buildKeys, spellingSearch, level1, level2, level3, toSimplified } from "../src/lib/spellingSearch.js";

const entry = (id, dialect, romanized, traditional, simplified, english, extra = {}) => ({
  id, dialect, frequency: extra.frequency || "common",
  romanisations: [romanized, ...(extra.sg || [])],
  chinese: [traditional, simplified],
  meanings: [english],
});

const fixtures = [
  entry("hk-jiak-pa-bue", "hokkien", "tsia̍h-pá-buē", "食飽未", null, "Have you eaten?", { sg: ["jiak pa buay", "chiak pa boey"], frequency: "very_common" }),
  entry("hk-jiak", "hokkien", "tsia̍h", "食", "食", "to eat", { frequency: "very_common" }),
  entry("hk-jiak-png", "hokkien", "tsia̍h-pn̄g", "食飯", "食饭", "to eat a meal"),
  entry("hk-char-kway-teow", "hokkien", "tshá-kué-tiâu", "炒粿條", "炒粿条", "fried flat noodles", { sg: ["char kway teow"] }),
  entry("hk-kiasu", "hokkien", "kiann-su", "驚輸", "惊输", "afraid to lose", { sg: ["kiasu"] }),
  entry("hk-kong", "hokkien", "kóng", "講", "讲", "to speak"),
  entry("ct-nei-hou", "cantonese", "nei5 hou2", "你好", "你好", "hello"),
  entry("ct-sik-baau-mei", "cantonese", "sik6 baau2 mei6", "食飽未", null, "Have you eaten?"),
  entry("tc-ziah-ba-boi", "teochew", "ziah8 ba2 boi7", "食飽未", null, "Have you eaten?"),
  entry("tc-a-gong", "teochew", "a1 gong1", "阿公", "阿公", "grandfather"),
  entry("hn-kong", "hainanese", "kong2", "講", "讲", "to speak"),
];
const index = fixtures.map(e => ({ entry: e, keys: buildKeys(e) }));
const only = dialects => index.filter(x => dialects.includes(x.entry.dialect));
const ids = (q, items = index) => spellingSearch(items, q).map(h => h.entry.id);
const hit = (q, items = index) => spellingSearch(items, q);

// Folding
assert.equal(level1("tsia̍h-pá-buē"), "tsiahpabue");
assert.equal(level1("tsiah8 pa2 bue7"), "tsiahpabue");
assert.equal(level1("nei5 hou2"), "neihou");
assert.equal(level1("o͘-á"), "ooa");
assert.equal(level1("sìⁿ"), "sinn");
assert.equal(level2("chia̍h-pá-bōe", "hokkien"), "tsiahpabue");
assert.equal(level2("tsiah", "teochew"), "ziah");
assert.equal(level3("jiak", "hokkien"), level3("tsia̍h", "hokkien"));
assert.equal(toSimplified("食飽未"), "食饱未");

const cases = [
  ["tsiah pa bue", () => ids("tsiah pa bue").includes("hk-jiak-pa-bue")],
  ["chia̍h-pá-bōe (POJ, level 2)", () => hit("chia̍h-pá-bōe").find(h => h.entry.id === "hk-jiak-pa-bue")?.rank === 4],
  ["tsiah8 pa2 bue7 (tone numbers, level 1)", () => hit("tsiah8 pa2 bue7")[0]?.entry.id === "hk-jiak-pa-bue"],
  ["jiak pa buay (sg_spelling, level 1)", () => hit("jiak pa buay").find(h => h.entry.id === "hk-jiak-pa-bue")?.rank <= 3],
  ["jiak → 食 / 食飽未 / other 食 words (level 3)", () => {
    const h = hit("jiak");
    return ["hk-jiak", "hk-jiak-pa-bue", "hk-jiak-png"].every(id => h.some(x => x.entry.id === id));
  }],
  ["食饱未 → 食飽未 in every dialect", () => ["hk-jiak-pa-bue", "ct-sik-baau-mei", "tc-ziah-ba-boi"].every(id => ids("食饱未").includes(id))],
  ["nei hou → 你好 nei5 hou2", () => ids("nei hou")[0] === "ct-nei-hou"],
  ["ziah ba → 食飽未 (Teochew)", () => ids("ziah ba").includes("tc-ziah-ba-boi")],
  ["tsiah with only Teochew → ziah8 (level 2)", () => hit("tsiah", only(["teochew"])).find(h => h.entry.id === "tc-ziah-ba-boi")?.rank === 4],
  ["char kway teow → 炒粿條 (sg_spelling)", () => ids("char kway teow")[0] === "hk-char-kway-teow"],
  ["kiasu → 驚輸 (sg_spelling)", () => ids("kiasu")[0] === "hk-kiasu"],
  ["gong → 阿公 a1 gong1, kong under Close matches", () => {
    const h = hit("gong");
    return h[0]?.entry.id === "tc-a-gong" && h.some(x => x.entry.id === "hk-kong" && x.close);
  }],
];

let failed = 0;
console.log("Part 1: spec cases on spec-shaped entries");
for (const [name, check] of cases) {
  const ok = check();
  if (!ok) failed++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}`);
}

// Ordering: rank first, then very_common before common.
const order = hit("tsiah");
for (let i = 1; i < order.length; i++) assert.ok(order[i - 1].rank <= order[i].rank, "results sorted by rank");

// Part 2: today's dictionary, report only.
console.log("\nPart 2: today's public/dictionary.json (report only)");
const words = JSON.parse(readFileSync(new URL("../public/dictionary.json", import.meta.url))).words;
const real = words.map(w => ({
  entry: { id: w.id, dialect: w.dialect, frequency: w.frequency, label: `${w.headword.traditional} ${w.headword.romanized} (${w.dialect})` },
  keys: buildKeys({
    dialect: w.dialect,
    romanisations: [w.headword.romanized, ...(w.pronunciations || []).map(p => p.romanization || p.romanized), ...(w.headword.sg_spelling || [])],
    chinese: [w.headword.traditional, w.headword.simplified],
    meanings: (w.definitions || []).flatMap(d => [d.english, d.mandarin]),
  }),
}));
for (const q of ["tsiah pa bue", "chia̍h-pá-bōe", "jiak pa buay", "jiak", "食饱未", "nei hou", "ziah ba", "char kway teow", "kiasu", "gong"]) {
  const h = spellingSearch(real, q);
  console.log(`  ${q.padEnd(16)} ${String(h.length).padStart(4)} results; top: ${h.slice(0, 3).map(x => x.entry.label + (x.close ? " [close]" : "")).join(" | ") || "—"}`);
}

// Part 3: English words, on today's dictionary. These must all pass.
console.log("\nPart 3: English words on today's dictionary");
const meaningOf = new Map(words.map(w => [w.id, (w.definitions || []).map(d => d.english).filter(Boolean).join("; ")]));
const top = q => { const h = spellingSearch(real, q); return h.length ? meaningOf.get(h[0].entry.id) : ""; };
const check = (name, ok) => { if (!ok) failed++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}`); };
for (const [q, not] of [["house", /home/i], ["road", /street/i]]) {
  check(`"${q}" doesn't stand in for another word (CLO)`, !spellingSearch(real, q).some(h => not.test(meaningOf.get(h.entry.id))));
}
for (const [q, want] of [
  ["sore", /ache/i], ["take a bath", /shower|bathe/i], ["take a shower", /shower|bathe/i],
  ["grandma", /grandmother/i], ["grandpa", /grandfather/i], ["mum", /^mother/i], ["Mum", /^mother/i], ["my mum", /^mother/i],
  ["dad", /^father/i], ["mother", /^mother/i], ["father", /^father/i], ["kid", /child/i], ["auntie", /aunt/i],
  ["goodnight", /good night/i], ["thanks", /thank you/i], ["bye", /goodbye/i], ["prawns", /shrimp/i], ["porridge", /congee/i],
  ["eat", /eat/i], ["to eat", /^(to )?eat$/i], ["eggs", /^egg/i], ["noodle", /noodles/i], ["ear", /^ear/i], ["neighbour", /neighbor/i],
]) check(`${q} → ${top(q) || "nothing"}`, want.test(top(q)));
check("dad brings no close matches", spellingSearch(real, "dad").every(h => !h.close));
check("a word not in the dictionary still finds nothing exact", !spellingSearch(real, "helicopter").some(h => !h.close));

const seen = new Set();
const before = failed;
for (const row of SEARCH_SYNONYMS) {
  for (const w of row) { if (seen.has(w)) check(`"${w}" is in two rows`, false); seen.add(w); }
  const missing = row.filter(w => !spellingSearch(real, w).some(h => !h.close));
  if (missing.length) check(`finds nothing: ${missing.join(", ")}`, false);
}
check(`all ${seen.size} everyday words find an entry, each in one row`, failed === before);

if (failed) { console.error(`\n${failed} case(s) failed`); process.exit(1); }
console.log("\nAll cases passed");
