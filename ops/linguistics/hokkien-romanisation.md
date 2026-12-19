# Hokkien romanisation: POJ or Tâi-lô?

**Owner decides.** CLO recommendation, 2026-12-19.

## The short answer

**Recommend Tâi-lô as the one stored spelling for Hokkien.** The site already
uses it: about 95% of the Hokkien entries whose spelling differs between the
two systems are written in Tâi-lô, and the Qwen importer writes Tâi-lô. The
labels are the main thing that's wrong. Choosing POJ would mean respelling
about 210 entries. Choosing Tâi-lô means relabelling 279 entries and respelling
about 47.

Most Singapore readers know neither system. So the more useful work is to let
search accept any spelling people already use: POJ, the Singapore street
spelling ("jiak", "chiak", "kiasu") and tone numbers. A small "How to read
this" page also helps. Both are listed under "What changes".

## What the dictionary actually uses (counted 2026-12-19, 319 Hokkien entries)

POJ and Tâi-lô spell most syllables alike (`lí-hó`, `pn̄g`, `ba̍h`). They differ in a few
clear places, and those were counted:

| Marker | POJ | Tâi-lô | Entries with the POJ form | Entries with the Tâi-lô form |
|---|---|---|---|---|
| "ch" sound | ch, chh | ts, tsh | 3 | 119 |
| "oo" vowel | o͘ | oo | 2 | 19 |
| nasal vowel | ⁿ | nn | 2 | 72 |
| oa / oe | oa, oe | ua, ue | 4 | 77 |
| -ek / -eng | ek, eng | ik, ing | 2 | 10 |

Each entry was then classified by the markers it contains:

| Spelling of the entry | Entries |
|---|---|
| Tâi-lô only | 208 |
| Same in both systems | 99 |
| POJ only | 9 |
| Mixes both (`chiah-pá-buē`, `joa̍h-tsiùnn`, `tsai-iáⁿ`) | 3 |

**Labels do not match the spellings.** `romanization_system` says `poj` on 279
entries and `tai-lo` on 40. Of the 279 labelled `poj`, 188 are spelled in
Tâi-lô.

**Other problems found along the way.** These are fixed in the audit,
`audit-2026-12.md`.
- 31 entries from the 2026-06-09 batch use Singapore street spelling
  (`kiasu`, `kaypoh`, `jiak hong`, `pai seh`) with no tone marks. Several of
  these are garbled: `kha tshio` appears four times with four meanings.
- 4 entries show a different spelling in the headword and in the pronunciation
  (`bê` / `mī`, `bê-poo` / `mī-pau`).
- `Golden_Standard.md`'s own tone table for POJ is wrong. It says tone 5 is a
  dot above, tone 7 is checked, and tone 8 is a ring. In real POJ, tone 5 is â,
  tone 7 is ā and tone 8 is a̍h. Its "POJ" example column is mostly Tâi-lô
  (`tsia̍h`, `to-tsiann`). The document needs rewriting whichever system wins.

## The two choices compared

| | POJ (Pe̍h-ōe-jī, church spelling) | Tâi-lô (Taiwan Ministry of Education, 2006) |
|---|---|---|
| **Young Singapore learners** | `ch` looks like the street spellings they already see (`chiak`, `char kway teow`, `chye`). | `ts` looks foreign at first (`tsia̍h`). |
| **Older speakers** | Familiar to those who learnt romanised Hokkien in Presbyterian and Methodist churches. This is a real but small group; most grandparents read characters or no romanisation at all. | Unfamiliar to almost all of them. |
| **References** | Classic dictionaries (Douglas, Barclay, Embree), Bible texts, Maryknoll; ChhoeTaigi searches them. Little new material. | The Taiwan Ministry of Education Hokkien dictionary (free, online, with audio), iTaigi, most new textbooks and nearly all new digital tools. It is the reference custodians and AI models check against most. |
| **AI drafts (Qwen)** | Mixes systems more often. | Qwen produced clean Tâi-lô in our batches (the importer asks for it). |
| **Typing on phones** | Needs `o͘` (a dot to the right of o) and `ⁿ` (a raised n). Neither is on any phone keyboard, and `o͘` shows as a box or a misplaced dot in some Android fonts. | Plain letters plus ordinary accent marks. `oo` and `nn` need no special characters. Easier to type and to show. |
| **Search** | Either system can be searched without accents. | Same. |
| **Converting between them** | Tâi-lô → POJ is almost mechanical, so a POJ view could be added later. | POJ → Tâi-lô is also mechanical. |
| **Work to adopt** | About 210 entries respelled. The importer and the Qwen prompt change. | 279 labels changed, about 47 entries respelled (12 POJ or mixed, 31 street spellings, 4 mismatches). |

**On balance Tâi-lô wins** on references, typing and display on phones, AI
output and conversion cost. POJ's real advantages are its `ch` spelling and
church readers' familiarity. Both are better met another way:
- search that accepts `ch` and street spellings;
- a "Singapore spelling" line on entries that have a common one (`kiasu`,
  `jiak`).

**If the owner prefers POJ**, the plan below still works with the direction
reversed. The importer, the Qwen prompt and `qwen_prompts.py` would then switch
to POJ.

## What changes if Tâi-lô is adopted

1. **`Golden_Standard.md` §1** is rewritten as Tâi-lô: the correct tone table
   (tones 1–8, with marks a, á, à, ah, â, ǎ (rare), ā, a̍h), spelling rules and
   examples. §6 and the appendix are updated to match. This is the CLO's job,
   in the same PR as the conversion.
2. **Data**, through a script and never by hand:
   - Relabel every Hokkien `romanization_system` to `tai-lo`.
   - Respell the POJ-only and mixed entries.
   - Give the street-spelling entries a Tâi-lô spelling, and keep the street
     form as a separate field (see below).
3. **New field `headword.sg_spelling`** (optional): the spelling
   Singaporeans write on signs and menus (`kiasu`, `char kway teow`, `jiak`).
   It is shown under the headword and used by search. This needs a small CTO
   change; until then the field is stored but not shown.
4. **Site (CTO, through the GM):**
   - Search ignores accents and hyphens.
   - Search treats `ch`/`ts`, `chh`/`tsh`, `oa`/`ua`, `oe`/`ue`, `o͘`/`oo`,
     `ⁿ`/`nn` and tone numbers as the same, and also matches `sg_spelling`.
   - Pronunciation label: show "Tâi-lô" instead of the raw value `TAI-LO`.
   - A short "How to read Hokkien spelling" help page; the CLO writes the text.
5. **Nothing changes for the importer or the Qwen prompt.** They already ask
   for Tâi-lô.

## Conversion plan

The script is `scripts/fix_hokkien_romanisation.py`. It runs as a dry run by
default and saves only with `--write`, the same pattern as
`import_qwen_batch.py`.

1. **Relabel.** Set `pronunciations[*].romanization_system = "tai-lo"` for
   every Hokkien entry. Also rename the stray `pronunciations[0].romanized` key
   to `romanization` (31 Hokkien entries; the word page currently shows no
   pronunciation for them).
2. **Respell POJ to Tâi-lô** by rule, on the headword, the pronunciation and the
   example sentences:
   - `chh`→`tsh`, `ch`→`ts`
   - `o͘`→`oo`, `ⁿ`→`nn`
   - `oa`→`ua`, `oe`→`ue`
   - `ek`→`ik`, `eng`→`ing`
   - then move the tone mark to the Tâi-lô position (for example `hōe` →
     `huē`).

   The dry run prints every before/after pair (about 12 entries). The CLO checks
   each one by eye before `--write`.
3. **Street spellings** (31 entries from 2026-06-09) are not converted by rule.
   - Move the current spelling into `sg_spelling`.
   - Put a proposed Tâi-lô spelling into `romanized`, from a hand-checked
     mapping file (`data-intake/fixes/hokkien-sg-spellings.csv`).
   - Mark the entry for custodian review.
   - Entries the audit flags as garbled are proposed for removal instead (see
     `audit-2026-12.md` §6).
4. **Headword/pronunciation mismatches** (4): pick one spelling per entry in a
   mapping file. Where it really is two words (`bê` vs `mī` for 麵), keep two
   pronunciations, and set `type` to tell them apart.
5. **Check.** Run a validator (part of the audit script) that fails if any
   Hokkien entry still contains `ch`, `o͘`, `ⁿ`, `oa`/`oe`, or tone digits, or
   if its label isn't `tai-lo`.
6. **One PR**: the script, the mapping files, the updated `dictionary.json`
   and the rewritten `Golden_Standard.md` §1. The owner merges it.

Estimated effort: one CLO session for the script and mappings. Custodians later
review the 31 street-spelling entries.

## Decision needed

- **Tâi-lô (recommended) or POJ** as Hokkien's stored spelling?
- **Add the optional "Singapore spelling" field** and accent-free, any-system
  search (a CTO task)? Yes or no.
