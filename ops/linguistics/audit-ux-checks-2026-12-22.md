# The four automatic checks from the UX spec (4.2)

*CLO, 2026-12-22. Spec: `ops/design/ux-handoff.md` section 4.2 (PR #137). Run them with
`python3 scripts/audit_dictionary.py`; see one list with `--list <check name>`. Read-only: nothing
is changed.*

They cover the dictionary entries and the lesson phrases in `staticData.js`, because the
dictionary page shows both. A finding is a reason to look, not proof of an error.

"With our drafts" is `integration/next` at e3829c3, where every open PR is combined (1,210
dictionary entries and 797 lesson phrases, against 1,377 and 1,634 live).

| Check | Live today | With our drafts |
|---|---|---|
| **1. Tone numbers and marks mixed** | | |
| Both in one dictionary entry | 13 | 3 |
| Marks in a dialect that uses numbers, dictionary | 60 | 0 |
| Both in one lesson phrase | 2 | 0 |
| Marks in a dialect that uses numbers, lessons | 81 | 0 |
| Numbers in Hokkien, lessons | 12 | 0 |
| **2. Another dialect's characters** | | |
| Dictionary | 3 | 3 |
| Lessons | 5 | 1 |
| **3. Duplicate headwords** | | |
| Dictionary entries with the same characters as another entry | 131 | 100 |
| Lesson phrases that repeat a dictionary entry | 188 | 118 |
| **4. Looks like Mandarin pinyin** | | |
| Same as pinyin, dictionary | 9 | 10 |
| Close to pinyin (`ni2 hau2`), dictionary | 7 | 6 |
| Same as pinyin, lessons | 9 | 4 |
| Close to pinyin, lessons | 15 | 8 |

## What they show

1. **Tones: nearly fixed by our drafts.** Three Hakka school words are left: 學校 `o̍k4 hau5`,
   同學 `tiung5 o̍k4`, 學生 `o̍k4 sang1`.
2. **Characters.** The spec's 我唔识 `guán m tsia̍t` is gone in our drafts. Left: Hokkien lesson
   唔知 `bue-tsai`, and three Hainanese entries (唔使客氣, 我唔知, 食乜). The first version of this
   check also flagged 唔 and 乜 in Teochew and 冇 in Hakka. Wiktionary lists those as real
   characters there, so the check now allows them.
3. **Duplicates.** Lesson phrases are shown beside the dictionary entry for the same word. That is
   why a-hiann, a-kong and a-má appear twice; the dictionary file has each once. Inside the
   dictionary, some repeats are real (the literary and everyday readings of 八), so they need
   judgement, not a bulk merge.
4. **Mandarin pinyin.** The Hainanese dictionary entry 你好 `ni2 hau2` is withdrawn in our drafts,
   but the Hainanese lesson still has it, and 你好嗎 `ni2 hau3 ma1` is still in the dictionary.
   Short words can match by chance: Cantonese 冰 `bing1` is correct.

**Update, same day:** `clo/leftover-readings` clears everything left in checks 1 and 2, and the
two Hainanese 你好 cases in check 4.

## Limits
- The Mandarin list (`scripts/data/mandarin-readings.json`) has one common reading for each
  character now in the dictionary headwords. A phrase with any other character is skipped by check 4.
- The checks can't say a reading is right. Only a Language Custodian can.
