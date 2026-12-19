# Qwen batch plan: 8 weeks (21 Dec 2026 to 14 Feb 2027)

CLO, 2026-12-19. This plan leans towards everyday **family** and **food**
words: what a grandchild needs at the dinner table and on a family visit.

## Where the dictionary is thin

Counted 2026-12-19. These are entries per dialect, before the withdrawals the
audit proposes.

| Topic | Hokkien | Cantonese | Teochew | Hakka | Hainanese |
|---|---|---|---|---|---|
| Family and terms of address | 18 | 20 | 19 | 14 | 14 |
| Food | 54 | 95 | 42 | 36 | 37 |
| Verbs | 40 | none | none | none | none |
| Body and health | 16 | 16 | 15 | 11 | 10 |
| Singapore life | 5 | 5 | 1 | 1 | 1 |

There are fewer than 20 family words per dialect, and only Hokkien has a verb
list. If the audit's withdrawals go ahead, 7 family words, 15 food words and
4 body words leave each of Cantonese, Teochew, Hakka and Hainanese. Weeks 1–4 and 7 bring most of
them back, correctly spelled.

## How a week runs

1. **The owner** pastes the theme into `data-intake/qwen/prompt-<dialect>.txt`.
   Each batch takes about 10 minutes in Qwen: the prompt, then the self-check
   prompt (see `HOW-TO.md`).
2. **The owner** saves the result as `out-<dialect>-<theme>.jsonl`.
3. **The CLO** then:
   - runs the importer as a dry run;
   - runs `scripts/audit_dictionary.py` on the result;
   - imports, refreshes the prompts and opens one PR per week.

**Load:** 2–3 main batches a week (about 80–120 new words). From week 2 there
is also one "fix" batch, if the owner approves the audit's redraft plan.

The same theme goes to every dialect within a fortnight, so the meanings line
up. A grandparent who speaks Teochew and one who speaks Hokkien then find the
same words.

## The plan

Paste the theme text exactly as written below.

| Week | Dates | Theme (paste this) | Dialects | Fix batch (if approved) |
|---|---|---|---|---|
| 1 | 21–27 Dec | **Family members and how to address them**: grandparents on both sides, parents, uncles and aunts (father's vs mother's side, older vs younger), siblings, cousins, in-laws, children and grandchildren, and how a grandchild calls each one | Hokkien, Cantonese | none (audit fixes are still being approved) |
| 2 | 28 Dec–3 Jan | **Family members and how to address them** (same text) | Teochew, Hakka, Hainanese | Months 1月–12月: Teochew, Hakka, Hainanese (one batch, 36 words) |
| 3 | 4–10 Jan | **At the family dinner table**: eating and drinking verbs, "eat more", "I'm full", "the food is ready", serving elders first, chopsticks, bowls, rice, soup, dishes cooked at home | Hokkien, Cantonese, Teochew | Hakka respelling, part 1 (35 entries) |
| 4 | 11–17 Jan | **At the family dinner table** (same text) + **home-style dishes of your dialect group** (e.g. Hakka yong tau foo, abacus seeds, lei cha; Hainanese chicken rice, Hainanese pork chop) | Hakka, Hainanese | Hakka respelling, part 2 (35 entries) |
| 5 | 18–24 Jan | **Hawker centre and kopitiam**: ordering kopi/teh (kopi-o, siew dai, peng), ta pau, common hawker dishes and how to ask for them, paying | Hokkien, Cantonese, Hainanese | Teochew respelling (Peng'im, about 70 entries in two halves) |
| 6 | 25–31 Jan | **Chinese New Year**: greetings and blessings for elders, reunion dinner foods, visiting relatives, ang pao, oranges, things you should and shouldn't say | all five (CNY is 6 Feb 2027, so the words go live before the visits) | Teochew respelling, second half |
| 7 | 1–7 Feb | **Helping grandparents**: health, aches, the body, taking medicine, at the clinic, "be careful", "sit down and rest" | Hokkien, Cantonese, Hakka | Hainanese respelling (about 40 entries) |
| 8 | 8–14 Feb | **Everyday actions at home**: go, come, wash, cook, sleep, wait, help, scold, sweep, bathe, call someone, wake up | Cantonese, Teochew, Hainanese (Hokkien already has 40 verbs; Hakka moves to week 9) | Duplicates clean-up (fix table, no Qwen) |

**Why this order**
- **Family first.** It is the smallest category in every dialect, and it is the
  one a grandparent and grandchild use together.
- **The dinner table and the kopitiam** come next because that is where the
  dialect is still spoken daily.
- **Chinese New Year** is placed a week early, so the words are live while
  families prepare. The CMO can build a CNY campaign on them; the CLO tells
  the GM once they are merged.
- **Health** is in week 7 because the HOW-TO lists it as useful for helping
  grandparents, and it pairs naturally with CNY visits.
- **The fix batches** follow the audit's order. The month entries are cheapest
  and most visibly wrong, then Hakka (the worst dialect), then Teochew and
  Hainanese.

**After week 8**, the next themes are:
- verbs for Hakka;
- weather;
- feelings beyond the basics;
- grammar words: already, not yet, still, question words;
- Singapore life: HDB, MRT, Malay and English loanwords;
- festivals beyond CNY: Qingming, Hungry Ghost, Mid-Autumn.

They should be ranked by what people search for and don't find. That needs the
CTO to log searches that return no results; the CLO asks through the GM.

## Quality rules for every batch

- One dialect and one theme per Qwen chat; always run the self-check prompt.
- Low-confidence lines are never imported. Medium-confidence lines are imported
  but go to the front of the custodian queue.
- Each import PR lists:
  - what was added;
  - what was skipped;
  - "same meaning, different word" pairs;
  - the audit result for the new entries, which must show no new label,
    format or copied-from-another-dialect problems.
- Refresh the prompts after every import (`python3 scripts/qwen_prompts.py`).

## Decisions needed

1. **Approve the 8-week plan**, including owner time of about 30–40 minutes a
   week in Qwen.
2. **Fix batches:** include them from week 2? This depends on the audit
   decisions.
