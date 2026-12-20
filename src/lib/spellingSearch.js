// Any-spelling dictionary search: ops/linguistics/spelling-search.md.
//
// Each entry gets search keys built from its romanisations (headword,
// every pronunciation, and the Singapore spellings in headword.sg_spelling).
// The query is folded the same way and matched by substring at three
// levels, tried in order:
//   1. plain:      case, tone marks, tone numbers, hyphens, spaces ignored
//   2. same sounds: also the spelling differences between systems (per dialect)
//   3. close:      also sounds people mishear or don't write (loose safety net)
// Level 3 runs only when levels 1–2 find fewer than 5 results.
//
// Pure functions, no React, so scripts/test-spelling-search.mjs can run
// the spec's test cases in Node.

import { TRAD_SIMP_PAIRS } from "../data/tradToSimp.js";

// ── Level 1: plain fold ────────────────────────────────────────────────

// One syllable (or a whole string with no separators): POJ o͘ / o· → oo,
// ⁿ → nn, drop combining marks, lower-case, drop digits and punctuation.
function foldPlain(s) {
  return String(s || "")
    .replace(/o\u0358/gi, "oo")
    .replace(/o·/gi, "oo")
    .replace(/ⁿ/g, "nn")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[0-9\-'’.\s·]/g, "");
}

// Splits on the original spaces and hyphens, before they are removed, and
// folds each syllable. Empty syllables are dropped.
function syllables(s) {
  return String(s || "")
    .split(/[\s\-]+/)
    .map(foldPlain)
    .filter(Boolean);
}

export function level1(s) {
  return syllables(s).join("");
}

// ── Level 2: same sounds, per dialect ─────────────────────────────────

// Each rule: [pattern, replacement, where] with where "start" or "end" of
// the syllable. Longest pattern first within a position.
const SAME_SOUND_RULES = {
  hokkien: [
    ["chh", "tsh", "start"], ["ch", "ts", "start"],
    ["oa", "ua", "any"], ["oe", "ue", "any"],
    ["ek", "ik", "end"], ["eng", "ing", "end"],
  ],
  teochew: [
    ["tsh", "c", "start"], ["chh", "c", "start"], ["ts", "z", "start"], ["ch", "z", "start"],
    ["bh", "b", "start"], ["gh", "g", "start"],
    ["k", "g", "end"], ["t", "g", "end"], ["p", "b", "end"],
  ],
  cantonese: [
    ["ch", "c", "start"], ["ts", "z", "start"],
    ["yu", "jyu", "start"],
  ],
  hakka: [
    ["tsh", "c", "start"], ["chh", "c", "start"], ["ts", "z", "start"], ["ch", "z", "start"],
    ["k", "g", "end"], ["t", "d", "end"], ["p", "b", "end"],
  ],
  hainanese: [
    ["tsh", "c", "start"], ["ts", "z", "start"], ["ch", "z", "start"],
  ],
};

function applyRules(syl, rules) {
  let s = syl;
  let startDone = false;
  let endDone = false;
  for (const [from, to, where] of rules) {
    if (where === "start") {
      if (!startDone && s.startsWith(from)) { s = to + s.slice(from.length); startDone = true; }
    } else if (where === "end") {
      if (!endDone && s.endsWith(from) && s.length > from.length) { s = s.slice(0, -from.length) + to; endDone = true; }
    } else {
      s = s.split(from).join(to);
    }
  }
  return s;
}

function sameSoundSyllables(s, dialect) {
  const rules = SAME_SOUND_RULES[dialect] || [];
  return syllables(s).map(syl => applyRules(syl, rules));
}

export function level2(s, dialect) {
  return sameSoundSyllables(s, dialect).join("");
}

// ── Level 3: close (all dialects) ─────────────────────────────────────

const CLOSE_ONSETS = [
  ["tsh", "ts"], ["chh", "ts"], ["ch", "ts"], ["ts", "ts"], ["z", "ts"], ["c", "ts"], ["j", "ts"],
  ["ph", "p"], ["b", "p"],
  ["th", "t"], ["d", "t"],
  ["kh", "k"], ["g", "k"],
];
const VOWELS = "aeiou";

function closeSyllable(syl) {
  let s = syl;
  for (const [from, to] of CLOSE_ONSETS) {
    if (s.startsWith(from)) { s = to + s.slice(from.length); break; }
  }
  // Syllable-final stop or h is dropped (keep at least one letter, and
  // don't eat the onset of a bare consonant syllable like "m" or "ng").
  if (s.length > 1 && /[ptkhbdg]$/.test(s) && VOWELS.includes(s[s.length - 2])) s = s.slice(0, -1);
  // Doubled vowels → single.
  return s.replace(/([aeiou])\1+/g, "$1");
}

export function level3(s, dialect) {
  return sameSoundSyllables(s, dialect).map(closeSyllable).join("");
}

// ── Chinese characters ────────────────────────────────────────────────

const TRAD_TO_SIMP = new Map();
{
  const chars = [...TRAD_SIMP_PAIRS];
  for (let i = 0; i + 1 < chars.length; i += 2) TRAD_TO_SIMP.set(chars[i], chars[i + 1]);
}

export function toSimplified(s) {
  let out = "";
  for (const ch of String(s || "")) out += TRAD_TO_SIMP.get(ch) || ch;
  return out;
}

const HAN = /\p{Script=Han}/u;

// ── Index and search ──────────────────────────────────────────────────

// Builds the search keys for one entry. `entry` is a dictionary card with
// { dialect, romanisations: string[], chinese: string[], meanings: string[] }.
export function buildKeys(entry) {
  const roms = [...new Set((entry.romanisations || []).filter(Boolean))];
  const headword = roms[0] || "";
  const chinese = (entry.chinese || []).filter(Boolean);
  return {
    head1: level1(headword),
    l1: roms.map(level1).filter(Boolean),
    l2: roms.map(r => level2(r, entry.dialect)).filter(Boolean),
    l3: roms.map(r => level3(r, entry.dialect)).filter(Boolean),
    // Characters as stored, plus everything converted to simplified, so a
    // query in either script matches.
    chinese: [...new Set([...chinese, ...chinese.map(toSimplified)])],
    meanings: (entry.meanings || []).filter(Boolean).map(m => m.toLowerCase()),
  };
}

// Rank 1–5 as in the spec (lower is better), or 0 for no match.
//   1 exact headword (level 1)   2 starts with (level 1)
//   3 contains (level 1), or English/Mandarin meaning
//   4 same sounds (level 2)      5 close (level 3, only if `allowClose`)
export function matchRank(keys, dialect, q, allowClose) {
  if (!q.raw) return 0;

  if (q.han) {
    const simp = q.simp;
    if (keys.chinese.some(c => c === q.raw || c === simp)) return 1;
    if (keys.chinese.some(c => c.startsWith(q.raw) || c.startsWith(simp))) return 2;
    if (keys.chinese.some(c => c.includes(q.raw) || c.includes(simp))) return 3;
    if (keys.meanings.some(m => m.includes(q.lower))) return 3;
    return 0;
  }

  if (q.l1) {
    if (keys.head1 === q.l1) return 1;
    if (keys.l1.some(k => k === q.l1)) return 1;
    if (keys.l1.some(k => k.startsWith(q.l1))) return 2;
    if (keys.l1.some(k => k.includes(q.l1))) return 3;
  }
  if (keys.meanings.some(m => m.includes(q.lower))) return 3;

  const q2 = q.l2(dialect);
  if (q2 && keys.l2.some(k => k.includes(q2))) return 4;

  if (allowClose) {
    const q3 = q.l3(dialect);
    if (q3 && keys.l3.some(k => k.includes(q3))) return 5;
  }
  return 0;
}

// Folds the query once; per-dialect forms are worked out on first use.
export function prepareQuery(raw) {
  const trimmed = String(raw || "").trim();
  const cache2 = {};
  const cache3 = {};
  return {
    raw: trimmed,
    lower: trimmed.toLowerCase(),
    han: HAN.test(trimmed),
    simp: toSimplified(trimmed),
    l1: level1(trimmed),
    l2: d => (cache2[d] ??= level2(trimmed, d)),
    l3: d => (cache3[d] ??= level3(trimmed, d)),
  };
}

const FREQUENCY_ORDER = { very_common: 0, common: 1, uncommon: 2, rare: 3 };

// Searches `items` (each { entry, keys }) and returns
// [{ entry, rank, close }] sorted by rank, then frequency (very common
// first), then the preferred dialect, then original order.
export function spellingSearch(items, rawQuery, { preferredDialect = null, minBeforeClose = 5 } = {}) {
  const q = prepareQuery(rawQuery);
  if (!q.raw) return items.map(({ entry }) => ({ entry, rank: 0, close: false }));

  const run = allowClose => {
    const out = [];
    items.forEach(({ entry, keys }, index) => {
      const rank = matchRank(keys, entry.dialect, q, allowClose);
      if (rank) out.push({ entry, rank, close: rank === 5, index });
    });
    return out;
  };

  let hits = run(false);
  if (hits.length < minBeforeClose && !q.han) hits = run(true);

  hits.sort((a, b) =>
    a.rank - b.rank
    || (FREQUENCY_ORDER[a.entry.frequency] ?? 9) - (FREQUENCY_ORDER[b.entry.frequency] ?? 9)
    || (b.entry.dialect === preferredDialect) - (a.entry.dialect === preferredDialect)
    || a.index - b.index);
  return hits.map(({ entry, rank, close }) => ({ entry, rank, close }));
}
