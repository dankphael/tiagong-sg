# Vetting workflow: from AI draft to verified (draft)

CLO, 2026-12-19. This is a proposal for the owner, and building it is CTO work.
Nothing in it is built yet unless the text says "today".

> **Owner decisions, 2026-12-19:**
> - "Verified" means two custodians have checked the entry.
> - "Checked by 1 speaker" shows after the first check.
> - The simple screen for older speakers is specified in
>   [`review-screen.md`](review-screen.md). It adds one rule: a "Verified" entry
>   also needs one check of its sound by ear and one check of its spelling.

## What exists today

Read from the code on 2026-12-19.

**Custodians**
- Members apply at `/custodian` and give the dialects they speak.
- An admin approves them on `/admin`. Approval copies those dialects to
  `users.custodian_dialects`, so custodian status is per dialect. Admins count
  as custodians of every dialect.
- No screen removes a custodian, and nothing tracks whether custodians are
  active.

**Member contributions** (`contributions` table)
- New words and error flags wait in a custodian queue. **One** custodian of
  that dialect accepts or rejects each.
- Corrections, examples, recordings and interpretations publish **at once** as
  "variants" shown next to the entry.
- Anyone can vote a variant up or down. At a net −3 it folds away.
- A custodian can delete a variant.

**What an accepted contribution does**
- It never changes the entry itself. An accepted correction becomes a variant
  beside the original.
- An accepted error flag does nothing beyond the status change.

**Built-in entries (`public/dictionary.json`)**
- The "AI draft" label shows when `verified_by` is empty. All 1,377 entries
  have it empty.
- **No screen, route or table lets a custodian verify a built-in entry.** The
  About page already promises this.
- A word a member adds never shows the "AI draft" label, even though only one
  person checked it.

**Rewards**
- Submitters earn XP, and the first part of it is capped at 100 a day.
- Reviewers earn nothing, and there is no reviewer badge.

## The states

One state per entry. Labels are written in plain words for the site.

| State | Meaning | What a visitor sees |
|---|---|---|
| **AI draft** | Drafted by Qwen or Claude; no speaker has checked it. | "AI draft: not yet checked by a native speaker" (today's label). |
| **Suggested by a member** | A member added it. It is waiting for its first custodian check and is not shown in the dictionary yet (as today). | Only the member who sent it and custodians see it. |
| **Checked once** | One custodian of that dialect checked every part and said it's right, after any fixes. | "Checked by 1 speaker", with their name. |
| **Verified** | **Two different custodians** of that dialect each checked it. Neither is the person who wrote or suggested it. | "Verified by native speakers", with names and date. |
| **Speakers disagree** | Two custodians gave different answers on the same point. | "Speakers disagree", with both forms shown. |
| **Withdrawn** | Found to be wrong (see `audit-2026-12.md`). Moved out of the dictionary into an archive file. | Not shown. |

**Every later change resets the checks:**
- Changing the characters, the romanisation or the meaning of a **Verified** or
  **Checked once** entry moves it back to **Checked once**. The custodian who
  made the change counts as that one check.
- Adding an example or a recording doesn't change the state.

**Member corrections on an entry are not a state.** They stay as variants, as
today. When a correction gets **net +3 votes**, it goes into the custodian
queue as a "suggested fix" for that entry. The decision is made there.

## Why two checks for "Verified"

AI drafts are fluent and plausible. The audit found Hokkien words passing as
Cantonese and invented words with confident meanings. A single reviewer
working through a queue will miss some of these. Two independent checks are
the usual dictionary standard, and they are cheap here because each check
takes under a minute.

**Phase-in:**
- Until a dialect has **3 active custodians**, "Checked once" is the best that
  dialect can reach.
- Members still see real progress, because the label changes from "AI draft" to
  "Checked by 1 speaker".

## What a custodian checks

The queue shows one entry per screen, built for phones. Each point gets
"right", "fix" or "not sure":
1. **Characters:** the right characters, or none if there are no agreed ones.
2. **Spelling and tones:** in the dialect's standard system (`Golden_Standard.md`).
3. **Meaning:** the English (and Mandarin) is what Singapore speakers mean.
4. **Example:** something people really say.
5. **Singapore usage:** the form is Singaporean, and any difference from
   Taiwan / Hong Kong / Chaozhou is noted.
6. **Register:** marked if rude, formal or childish.

**The three answers:**
- **"Fix"** opens the field for editing. The custodian's version becomes the
  proposed change, and the entry is "Checked once" when saved.
- **"Not sure"** on any point passes the entry to another custodian without
  counting a check.
- **"Wrong word: remove"** sends it to the CLO's withdrawal list. It is not
  deleted on the spot.

A custodian can also add a recording from the same screen.

**Queue order:**
1. Entries the audit flagged
2. `very_common` words
3. Suggested fixes with +3 votes
4. New words from members
5. Everything else

Hokkien and Cantonese go first, because they have the most learners.

## Who can verify

- **Custodians of that dialect**, as today: apply, and an admin approves.
  Community runs recruitment, starting with clan associations.
- **Admins** keep queue access for running the site, but an admin's check
  counts toward "Verified" only if the admin is also an approved custodian of
  that dialect.
- **Nobody checks their own work.** That covers a word they suggested, a fix
  they made, and the other check on an entry they've already checked.
- The **CLO** (a Claude session) never checks. It prepares the queue, proposes
  fixes and keeps the rules.

**Quality control**
- Each month the CLO asks a second custodian to re-check a sample: 5% of
  "Verified" entries, at least 10 per dialect.
- A custodian whose checks are overturned more than about 1 in 5 times gets a
  friendly note from Community. Checks pause if it continues.
- An admin can remove custodian status. This needs a small admin screen.

## Disagreements

Many disagreements in Singapore dialects are both right: Hokkien speakers
from Quanzhou-type and Zhangzhou-type families say some words differently, and
older and younger speakers differ. So:

1. **Both right:**
   - The custodian picks "both are said".
   - The entry keeps the main form and adds the other as a variant with a short
     note, such as "also said: bē (Zhangzhou-type families)".
   - That point is no longer in dispute.
2. **Real disagreement:**
   - The entry goes to "Speakers disagree", and a **third custodian** of that
     dialect decides.
   - With 3 or more custodians, the majority decides.
   - With fewer, it stays "Speakers disagree" and shows both forms until
     another custodian joins.
3. **Romanisation rules** (which system, how tones are written) are not
   settled entry by entry. They follow `Golden_Standard.md`. A change to the
   standard is a CLO proposal that the owner approves.
4. The CLO records each settled dispute in one line in
   `ops/linguistics/disputes.md`, so the same question isn't argued again.

The owner is never asked to judge a word, only to approve rule changes.

## What the site needs (CTO, through the GM)

1. **Review storage** (new table, e.g. `entry_reviews`): one row per check.
   Fields: entry id, dialect, custodian, verdict per point, proposed changes, time.
   - The state is worked out from these rows.
   - A small public route merges the state onto dictionary entries, the same
     way the variants overlay works today.
2. **Custodian screen:** add a "Check AI drafts" tab next to today's queue,
   showing one entry per screen with the six points and big buttons.
   It also needs:
   - a "Suggested fixes" tab: corrections with +3 votes;
   - a "Disagreements" tab.
3. **Labels:**
   - "Checked by 1 speaker" and "Verified by native speakers", with names, in
     place of the AI-draft label.
   - "Speakers disagree", showing both forms.
   - Words members add should show "Checked by 1 speaker" until a second check,
     instead of no label.
4. **Getting changes into the dictionary:**
   - Custodian fixes are saved in the database at once, and the site shows them
     through the overlay.
   - Once a week the CLO exports them as a fix table and applies them to
     `dictionary.json` with `scripts/apply_fixes.py` (proposed in the audit).
     That run also writes `verified_by` (a list of custodian names) and
     `verified_at`. All of this goes in a PR.
   - This keeps the JSON as the one source for content, and every change is
     reviewable.
5. **Rewards:**
   - 5 XP per check, and 10 when it leads to an accepted fix.
   - A "Word checker" badge at 50 checks.
   - Checks count toward the daily streak, like contributions.
6. **Admin:** remove a custodian; see each custodian's checks and how often
   they were overturned.
7. **Copy:** update the About page once this is live. Today it says custodians
   verify AI drafts, which isn't possible yet.

## Numbers to watch

Per dialect, each week:
- entries in each state;
- checks done;
- active custodians (one or more checks in 30 days);
- share of checks overturned.

The GM's metrics dashboard should show "verified words" per dialect.

## Decisions needed

1. **Two custodian checks for "Verified"**, with "Checked by 1 speaker" shown
   after the first? Yes or no.
2. **A visible "Checked by 1 speaker" stage** for words members add, instead of
   no label. Yes or no.
3. **Correction threshold:** member corrections with net +3 votes go to
   custodians as suggested fixes. Is +3 the right number?
4. **Build order** for the CTO: the review table + "Check AI drafts" screen +
   labels first; rewards and admin tools second. Approve?
