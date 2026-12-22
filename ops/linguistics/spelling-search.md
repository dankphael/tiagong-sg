# Spec: search that accepts any spelling, plus "Singapore spelling"

CLO, 2026-12-19. For the CTO. The owner approved this on 2026-12-19:
Hokkien is stored in Tâi-lô, and search must find words however people type
them.

## The problem today

Dictionary search (`src/app/dictionary/page.js`, around line 202) lower-cases
the query and looks for it inside the stored text. So:
- `tsiah` doesn't find `tsia̍h`, because the tone mark is in the way;
- `chiah` (POJ) and `jiak` (how Singaporeans write it) find nothing;
- `nei hou` doesn't find `nei5 hou2`;
- `食饱未` (simplified) finds only entries whose simplified form is stored.
  106 entries have none.

## 1. New data field (CLO fills it)

`headword.sg_spelling` is an optional **list** of strings: how Singaporeans
write the word on menus, signs and in chat. It is not a romanisation system,
and it can have more than one form. Examples:

```json
"headword": {
  "traditional": "食飽未", "simplified": "食饱未",
  "romanized": "tsia̍h-pá-buē",
  "sg_spelling": ["jiak pa buay", "chiak pa boey"]
}
```

```json
{ "romanized": "tshá-kué-tiâu", "sg_spelling": ["char kway teow"] }
{ "romanized": "kiann-su",      "sg_spelling": ["kiasu"] }
```

**Display.** Under the headword, in small type: **"Often written: jiak pa buay"**.
Don't show it when the list is empty.

**Who fills it.** The CLO does, through scripts only:
- the 31 street-spelling Hokkien entries, as part of the Tâi-lô conversion;
- a new optional field in the Qwen prompt and the importer, from the next batch
  on;
- custodians can suggest more later through a new correction field.

## 2. Search keys (CTO; worked out in code, never stored)

For every entry, the code builds keys from:
- `headword.romanized`;
- each `pronunciations[*].romanization`;
- each item in `headword.sg_spelling`.

It folds the query the same way and matches by substring. There are three
levels, tried in order and ranked in that order:

| Level | What it ignores | Example match |
|---|---|---|
| **1. Plain** | Case, tone marks, tone numbers, hyphens, spaces, apostrophes | `tsiah pa bue`, `tsiah8-pa2-bue7` → `tsia̍h-pá-buē`; `nei hou` → `nei5 hou2` |
| **2. Same sounds** | Also the spelling differences between systems for that dialect (table below) | `chiah pa boe` (POJ) → `tsia̍h-pá-buē`; Teochew `tsiah` → `ziah8` |
| **3. Close** | Also the differences people mishear or don't write: p/b/ph, t/d/th, k/g/kh, ts/z/c/ch/j, final -p/-t/-k/-h/-b/-d/-g, doubled vowels | `jiak` → `tsia̍h` (Hokkien); `ziak` → `ziah8` (Teochew) |

**Level 3 runs only when levels 1–2 find fewer than 5 results.** Show its
results under a small heading: "Close matches".

### Level 1: plain fold (all dialects)

1. Turn POJ's `o͘` (o followed by U+0358) or `o·` into `oo`. Turn `ⁿ` into `nn`.
2. Unicode NFD, then remove all combining marks.
3. Lower-case.
4. Remove the digits 0–9, `-`, `'`, `’`, `.` and spaces.

Spaces are removed so that `tsiahpa` and `tsiah pa` both work. Match by
substring.

### Level 2: same sounds, per dialect

Apply these after level 1. Longest pattern first, at the start of each syllable
unless the table says "end". The CTO splits syllables on the original spaces and
hyphens, before they are removed.

| Dialect | Rewrite (both query and stored text) |
|---|---|
| Hokkien | `chh`→`tsh`, `ch`→`ts`; `oa`→`ua`, `oe`→`ue`; end `ek`→`ik`, end `eng`→`ing` |
| Teochew | `tsh`→`c`, `chh`→`c`, `ts`→`z`, `ch`→`z`; `bh`→`b`, `gh`→`g`; end `-k`→`-g`, end `-t`→`-g`, end `-p`→`-b` |
| Cantonese | `ch`→`c`, `ts`→`z`; `j` before `u`/`yu` is kept; `yu` at the start→`jyu` (Yale) |
| Hakka | `tsh`→`c`, `chh`→`c`, `ts`→`z`, `ch`→`z`; end `-k`→`-g`, end `-t`→`-d`, end `-p`→`-b` |
| Hainanese | `tsh`→`c`, `ts`→`z`, `ch`→`z` |

### Level 3: close (all dialects)

Apply these after level 2:
- `ph`, `p`, `b` → `p`
- `th`, `t`, `d` → `t`
- `kh`, `k`, `g` → `k`
- `tsh`, `ts`, `z`, `c`, `ch`, `j` → `ts`
- syllable-final `p`, `t`, `k`, `h`, `b`, `d`, `g` → dropped
- any doubled vowel → single

This level is meant to be loose. It is the safety net for people typing from
memory.

### Chinese characters

- Match the query against both `traditional` and `simplified`.
- Where `simplified` is missing, convert the traditional form with a small
  traditional→simplified table. Convert the query the same way. A static
  character-map file is enough; no service is needed.
- The CLO will also fill the 106 missing `simplified` fields by script.

### Ranking

1. Exact headword match on level 1
2. Starts-with on level 1
3. Contains on level 1
4. Matches on level 2
5. Matches on level 3

**Ties:** first `frequency` (very_common first), then the dialects the user has
chosen.

**English and Mandarin meanings:** keep today's substring search, ranked
alongside level 1.

## 3. Show the system's real name

The word page shows `romanization_system` in capitals (`WordDetailModal.js:128`).
Show these names instead:

| Stored | Shown |
|---|---|
| `tai-lo` | Tâi-lô |
| `jyutping` | Jyutping |
| `peng'im` | Peng'im |
| `hakka_pinyin` | Hakka pinyin |
| `hainan_pinyin` | Hainanese pinyin |

Each name links to the CLO's "How to read this spelling" help page, to be
written.

## Test cases (all must pass)

| Type this | Must find (dialect) |
|---|---|
| `tsiah pa bue` | 食飽未 `tsia̍h-pá-buē` (Hokkien) |
| `chia̍h-pá-bōe` | the same (POJ, level 2) |
| `tsiah8 pa2 bue7` | the same (tone numbers, level 1) |
| `jiak pa buay` | the same (`sg_spelling`, level 1) |
| `jiak` | 食 / 食飽未 and other 食 words (Hokkien, level 3) |
| `食饱未` | 食飽未 in every dialect that has it (characters) |
| `nei hou` | 你好 `nei5 hou2` (Cantonese) |
| `ziah ba` | 食飽未 `ziah8 ba2 …` (Teochew) |
| `tsiah` with only Teochew selected | 食飽未 `ziah8 …` (Teochew, level 2) |
| `char kway teow` | 炒粿條 (Hokkien, via `sg_spelling`) |
| `kiasu` | 驚輸 (Hokkien, via `sg_spelling`) |
| `gong` | 阿公 `a1 gong1` (Teochew), and also `kong` entries under "Close matches" |

## Out of scope

- Sound-based search ("say it and we find it").
- Spelling correction for English words.

## English words (added Dec 2026)

English meanings are ranked too, so the word someone meant comes first:

1. The whole meaning ("mother" → Mother). Comes right after an exact romanisation.
2. A word that means the same ("grandma" → Grandmother). The list is `src/data/searchSynonyms.js`; add words there.
3. The word inside a longer meaning ("fish" → Fish ball), then a word that starts with it, then those letters anywhere ("mother" → Grandmother).

Plurals match (egg, eggs). When 1 or 2 finds something, "Close matches" by sound is skipped: "dad" used to bring 39 words that sound a bit like it, and not Father.
