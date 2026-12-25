# Romanization Golden Standard for tiagongSG

This document defines the standard romanisation for each of Singapore's five
major Chinese dialects. All dictionary entries, phrase cards and learning
materials on tiagongSG follow it.

**Authority:** this document is the single source of truth for spelling. If
any romanisation in the codebase conflicts with it, this document wins. It is
kept by the CLO, and changes need the owner's approval (see §8).

**Status of each section:**

| Dialect | System | Reference | Status |
|---|---|---|---|
| Hokkien | Tâi-lô | Taiwan Ministry of Education Hokkien dictionary (教育部臺灣台語常用詞辭典) | **Settled** (owner decision 2026-12-19) |
| Cantonese | Jyutping | LSHK; words.hk; CC-Canto | Settled |
| Teochew | Peng'im (潮州话拼音方案) | Guangdong 1960 scheme; Wiktionary (Peng'im readings); mogher.com (潮州母语) | Settled. Examples are sourced. |
| Hakka | Meixian Hakka pinyin (客家话拼音方案) | Guangdong 1960 scheme (Meixian); Wiktionary (Meixian readings); Taiwan MOE Hakka dictionary for word choice | Settled. Examples are sourced. Only sourced examples are kept. |
| Hainanese | Hainanese pinyin (海南话拼音方案) | **Not yet chosen.** To be chosen with a Hainanese custodian. | **Provisional**: tone numbering not yet tied to a reference |

Each dialect's examples are AI-drafted like the rest of the site until a
custodian confirms them. "Settled" means the *system* is decided, not that
every example has been checked.

---

## 1. Hokkien — Tâi-lô (臺灣閩南語羅馬字拼音方案)

**System:** Tâi-lô, published by Taiwan's Ministry of Education in 2006. It is
a modernised form of the older church romanisation (Pe̍h-ōe-jī, POJ).

**Why Tâi-lô** (owner decision, 2026-12-19; reasoning in
`ops/linguistics/hokkien-romanisation.md`):
- The dictionary was already written in it.
- It has the largest free reference with audio.
- It needs no special characters on phones.

Search also accepts POJ, Singapore street spellings and tone numbers
(`ops/linguistics/spelling-search.md`).

**Variety:** Singapore Hokkien, an Amoy-type mix of Quanzhou and Zhangzhou
speech. Where Singapore usage differs from Taiwan usage, give the Singapore form
and note the difference.

### Tones

Tone marks go over a vowel. The classic memory line is 獅 虎 豹 鱉 猴 象 鹿.

| Tone | Mark | Pitch (citation) | Example |
|---|---|---|---|
| 1 | none | high level | sai 獅 |
| 2 | acute á | high falling | hóo 虎 |
| 3 | grave à | low falling | pà 豹 |
| 4 | none, ends in -p/-t/-k/-h | low, short | pih 鱉 |
| 5 | circumflex â | rising | kâu 猴 |
| 6 | caron ǎ | (merged with 7 in Singapore and most varieties; don't use) | n/a |
| 7 | macron ā | mid level | tshiūnn 象 |
| 8 | vertical line a̍, ends in -p/-t/-k/-h | high, short | lo̍k 鹿 |

**Where the mark goes:**
- On `a` if the syllable has one.
- Otherwise on `oo`/`o` or `e`.
- In `iu` and `ui` it goes on the second vowel (`kiû`, `uí`).
- On a syllable with no vowel, it goes on the `m` or the first letter of `ng`:
  `m̄`, `ǹg`, `pn̄g`.

Write the citation tones, not the changed tones used inside phrases.

### Letters

| Sound | Tâi-lô | (POJ, for reference only) |
|---|---|---|
| Plain / breathy stops | p / ph, t / th, k / kh | same |
| Voiced | b, g, j, l | same |
| "ts" sound | **ts**, **tsh** | ch, chh |
| Open o | **oo** | o͘ |
| Nasal vowel | **nn** after the vowel (`kiann`) | ⁿ |
| ua / ue | **ua**, **ue** | oa, oe |
| -ik / -ing | **ik**, **ing** | ek, eng |

**Hyphens and spaces:**
- Use hyphens between the syllables of one word: `tsia̍h-pá-buē`.
- Use a space between words.
- Use a double hyphen before a neutral-tone syllable: `khì--ah`.

### Examples

| Phrase | Tâi-lô | English |
|---|---|---|
| 你好 | lí hó | Hello |
| 食飽未 | tsia̍h-pá-buē | Have you eaten? |
| 多謝 | to-siā | Thank you |
| 再見 | tsài-kiàn | Goodbye |
| 肉乾 | ba̍h-kuann | Jerky (bak kwa) |
| 蝦米 | hê-bí | Dried shrimp (hae bee) |
| 食飯 | tsia̍h-pn̄g | Eat a meal (jiak png) |
| 水 | tsuí | Water |
| 快樂 | khuài-lo̍k | Happy |

**Singapore spelling** (`headword.sg_spelling`, optional): how Singaporeans
write the word on menus and signs, e.g. `jiak pa buay`, `bak kwa`, `kiasu`. It is
never a substitute for the Tâi-lô spelling.

---

## 2. Cantonese — Jyutping (粵拼)

**System:** Jyutping, Linguistic Society of Hong Kong (1993).

### Tones

The tone number goes at the end of every syllable.

| Tone | Pitch | Example |
|---|---|---|
| 1 | high level (or high falling) | si1 詩 |
| 2 | high rising | si2 史 |
| 3 | mid level | si3 試 |
| 4 | low falling | si4 時 |
| 5 | low rising | si5 市 |
| 6 | low level | si6 事 |

Syllables ending in -p/-t/-k take only tones 1, 3 or 6 (`sik1`, `baat3`,
`sik6`).

### Letters

- Initials:
  - b, p, m, f, d, t, n, l, g, k, ng, h, gw, kw, w;
  - **z, c, s** for the "ts" sounds (茶 `caa4`, 請 `cing2`, 車 `ce1`);
  - **j** for the "y" sound (人 `jan4`).
- Never use ts, tsh, ch or y.
- Long a is written `aa`. `eo` and `oe` are different vowels. Finals: -m, -n,
  -ng, -p, -t, -k.
- Separate syllables with spaces.

### Examples

| Phrase | Jyutping | English |
|---|---|---|
| 你好 | nei5 hou2 | Hello |
| 食咗飯未 | sik6 zo2 faan6 mei6 | Have you eaten? |
| 多謝 | do1 ze6 | Thank you (for a gift) |
| 唔該 | m4 goi1 | Thank you (for a service) |
| 再見 | zoi3 gin3 | Goodbye |
| 恭喜 | gung1 hei2 | Congratulations |

---

## 3. Teochew — Peng'im (潮州话拼音方案)

**System:** Peng'im, Guangdong education department (1960).

### Tones

| Tone | Name | Pitch | Notes |
|---|---|---|---|
| 1 | 阴平 | mid level (33) | |
| 2 | 阴上 | high falling (53) | |
| 3 | 阴去 | low dipping (213) | |
| 4 | 阴入 | low, short | only on syllables ending -b/-g/-h |
| 5 | 阳平 | high level (55) | |
| 6 | 阳上 | rising (35) | |
| 7 | 阳去 | low level (11) | |
| 8 | 阳入 | high, short | only on syllables ending -b/-g/-h |

**Stop endings** are written **-b, -g, -h** (never -p, -t, -k). Only tones 4
and 8 go on them, and open syllables never take 4 or 8.

### Letters (the trap)

**In Peng'im, b, d, g are the plain sounds and p, t, k are the breathy
ones.** This is the opposite of the church spelling:
- 公 is `gong1`, not `kong1`;
- 起 (breathy) is `ki2`.

| Sound | Peng'im |
|---|---|
| Plain / breathy | b / p, d / t, g / k |
| Voiced | bh, gh, r |
| "ts" sounds | **z**, **c**, s (never ts, tsh, ch) |
| Vowels | `ê` = [e]; `e` = [ɯ] (as in 豬 `de1`); `ou`, `ao`, `ue`, `oi` |
| Nasal vowel | -n after the vowel (三 `san1`), separate from the -ng ending |

Separate syllables with spaces.

### Examples

Each example is checked against a published source.

| Phrase | Peng'im | English | Source |
|---|---|---|---|
| 潮州 | dio5 ziu1 | Teochew (place) | Peng'im scheme examples |
| 食飽未 | ziah8 ba2 bhuê7 | Have you eaten? | Wiktionary 食飽未; mogher.com (潮州母语) |
| 阿公 | a1 gong1 | Grandfather | The `a1` prefix follows learn-teochew.github.io's terms of address (e.g. 阿叔 `a1 zêg4`); 公 is `gong1` in Peng'im |

---

## 4. Hakka — Meixian Hakka pinyin (客家话拼音方案)

**System:** the Guangdong 1960 scheme, Meixian (梅县) standard. Singapore has
several Hakka varieties (Hopo 河婆, Dabu 大埔, Huiyang 惠阳, Meixian 梅县).
Use Meixian forms unless a word belongs to another variety, and say which in
the entry.

### Tones (6)

| Tone | Name | Pitch | Notes |
|---|---|---|---|
| 1 | 阴平 | mid-high level (44) | |
| 2 | 阳平 | low level (11) | |
| 3 | 上声 | low falling (31) | |
| 4 | 去声 | high falling (53) | |
| 5 | 阴入 | low, short | only on syllables ending -b/-d/-g |
| 6 | 阳入 | high, short | only on syllables ending -b/-d/-g |

**Stop endings** are written **-b, -d, -g** (never -p, -t, -k, -h). There are
no tones 7 or 8.

### Letters

- Plain / breathy: b / p, d / t, g / k.
- "ts" sounds: **z, c, s**. Never ts, tsh or ch.
- `ng` and `v` are initials.

Never borrow Hokkien spellings. `chit4` for 食 is Hokkien, not Hakka.

### Examples

Each example is checked against a published source. Others are added once a
source or a Hakka custodian confirms them.

| Phrase | Hakka pinyin | English | Source |
|---|---|---|---|
| 客家 | hag5 ga1 | Hakka | Guangdong scheme |
| 食飽吂 | sed6 bau3 mang2 | Have you eaten? (Hakka says 吂 "not yet", not 未) | Phrase: Taiwan MOE Hakka dictionary. Meixian 食 = `sed6`: Wiktionary 食 |
| 你好 | ngi2 hau3 | Hello | Wiktionary (Guangdong Hakka romanisation, `gd=`) 你好 |
| 多謝 | do1 qia4 | Thank you | Wiktionary (Guangdong Hakka romanisation, `gd=`) 多謝 |
| 食飯 | sed6 fan4 | To eat (a meal) | Wiktionary (Guangdong Hakka romanisation, `gd=`) 食飯 |
| 阿公 | a1 gung1 | Grandfather | Wiktionary (Guangdong Hakka romanisation, `gd=`) 阿公 |
| 阿婆 | a1 po2 | Grandmother | Wiktionary (Guangdong Hakka romanisation, `gd=`) 阿婆 |

Wiktionary gives three Hakka spellings: `pfs` (church), `hrs` (Taiwan) and
`gd` (Guangdong, Meixian). Only the `gd` forms are used here.

The old example `chit4 po3 mi5` was a Hokkien-style spelling. It was copied
into the dictionary and has been removed (audit 2026-12, §5).

---

## 5. Hainanese — Hainanese pinyin (provisional)

**Status:** the system and tone numbering are **not yet tied to a reference**.
Until a Hainanese custodian helps choose one:
- Write a tone number after every syllable, 1–8.
- Give IPA for every entry; show the implosives `ɓ` and `ɗ` in the IPA.
- Use `z`, `c`, `s` for the "ts" sounds, not `ts`/`tsh`.
- Variety: Wenchang (文昌), the main variety in Singapore.

Earlier examples in this document (`tsiok7 pau2 mi5` and others) are withdrawn
as unchecked. New examples are added once the reference is chosen.

---

## 6. Cross-dialect comparison

† = no sourced form yet. Leave it out rather than guess. Teochew 你好 and 多謝
are from Wiktionary's Peng'im (`mn-t=`) lines.

| English | Hokkien (Tâi-lô) | Cantonese (Jyutping) | Teochew (Peng'im) | Hakka (Meixian) |
|---|---|---|---|---|
| Hello | lí hó | nei5 hou2 | lu2 ho2 / le2 ho2 | ngi2 hau3 |
| Have you eaten? | tsia̍h-pá-buē | sik6 zo2 faan6 mei6 | ziah8 ba2 bhuê7 | sed6 bau3 mang2 |
| Thank you | to-siā | do1 ze6 / m4 goi1 | zoi7 sia7 | do1 qia4 |
| Grandfather | a-kong | aa3 gung1 (mother's father) / aa3 je4 (father's father) | a1 gong1 | a1 gung1 |
| Water | tsuí | seoi2 | † | † |

Hainanese is left out until §5 is settled.

---

## 7. Implementation rules

### `public/dictionary.json`

```json
{
  "headword": {
    "traditional": "食飽未",
    "simplified": "食饱未",
    "romanized": "tsia̍h-pá-buē",
    "sg_spelling": ["jiak pa buay"],
    "english_pinyin": null
  },
  "dialect": "hokkien",
  "pronunciations": [
    {
      "type": "colloquial",
      "romanization_system": "tai-lo",
      "romanization": "tsia̍h-pá-buē",
      "ipa": "…"
    }
  ]
}
```

**Rules:**
- `romanization_system` is exactly one of:
  - `tai-lo` (Hokkien)
  - `jyutping` (Cantonese)
  - `peng'im` (Teochew)
  - `hakka_pinyin` (Hakka)
  - `hainan_pinyin` (Hainanese)
- `headword.romanized` and `pronunciations[0].romanization` are identical
  and follow this document. The key is `romanization`, never `romanized`,
  inside `pronunciations`.
- `headword.simplified` holds the **same word in simplified characters**, not
  a Mandarin equivalent. The Mandarin meaning goes in
  `definitions[].mandarin`.
- Informal Singapore spellings go only in `headword.sg_spelling`.
- **Never copy an entry from one dialect into another.** A word in another
  dialect is drafted in that dialect's own system, or left out.

### Changing entries

All changes go through scripts, never by hand:
- `scripts/import_qwen_batch.py` for new words;
- `scripts/apply_fixes.py` for corrections;
- `scripts/withdraw_entries.py` for removals;
- `scripts/fix_labels.py` for labels.

Run `scripts/audit_dictionary.py` before and after each change.

### Phrase cards in `page.js`

`phrase` uses the standard spelling. `romanisation` is an optional informal
guide for English readers ("lee ho"), included only when it differs
meaningfully.

---

## 8. Changing this standard

1. The CLO proposes the change in a pull request, with the reason and the
   reference.
2. The owner approves it.
3. This document is updated **before** any script changes entries to match.
4. The change is applied to **all** entries of that dialect, through a script.

---

## Appendix: common errors

| Error | Wrong | Right | Why |
|---|---|---|---|
| Hokkien POJ letters | `chiah`, `o͘`, `kiâⁿ`, `oa` | `tsia̍h`, `oo`, `kiânn`, `ua` | Tâi-lô is the standard |
| Hokkien missing tone 8 mark | `tsiah` for 食 | `tsia̍h` | Tone 8 needs the vertical line |
| Jyutping "ts" | `tsa4`, `ching2` | `caa4`, `cing2` | Jyutping uses z/c |
| Jyutping wrong tone on 好 | `hou3` (hello) | `hou2` | 好 "good" is tone 2 |
| Peng'im church letters | `kong1`, `tshit8`, `zit8` | `gong1`, `cig4`, `zêg8` † | Peng'im k = breathy; stop endings -b/-g/-h |
| Hakka Hokkien-style | `chit4 po3 mi5` | `sed6 bau3 mang2` | Meixian letters, 6 tones, -b/-d/-g endings |
| Month as a digit | `gue̍h 3` | the number word + month | The digit isn't a pronunciation |
| Copied across dialects | Hokkien `hî-guân` under Cantonese | that dialect's own word | Every dialect gets its own spelling |
| Mandarin in `simplified` | `吃饱了吗` for 食飽未 | `食饱未` | `simplified` is the same word |

---

**Last updated:** 2026-12-20 (CLO; Hokkien to Tâi-lô by owner decision
2026-12-19; tone tables for Teochew and Hakka corrected; Hainanese marked
provisional).
