# Merge plan (rehearsed 21 Dec 2026)

Engineer 2 merged every open PR up to #130 except #95 (then
paused) into a local scratch branch, `test/merge-rehearsal-127` at `5bf0a5d`, starting from
`main`. Engineer 2 then ran a second, shorter rehearsal of only the
elder-first group (section 1), at `test/elder-first-min` (`206b28c`). Neither
branch was pushed. Nothing went to `main`, to any PR branch or to the
database.

**Result of the full rehearsal:**
- All 97 PRs merge (#130 was cherry-picked). #131 was then rehearsed on the
  same merge without #127 (`844082e`): 3 conflicts, lint 0 errors, build
  passes, and the schema and all 16 migrations apply to an empty database.
  #127 was not re-run on top of #131. #95 was checked against the same merge
  afterwards: no conflicts.
- 28 merges conflicted. Every conflict was resolved, and every fix is listed
  below.
- `npm run lint` shows 0 errors. There are 33 warnings, against 31 on `main`.
  All are hook-dependency and set-state-in-effect warnings.
- `npx next build` passes. /privacy, /terms, /delete-account and /check are
  built as static pages.
- `scripts/test-spelling-search.mjs` and `scripts/test-word-of-day.mjs` pass.
- The family-link, fast-review and guest flows were walked at 375px on a
  local database (before #127 was added). Findings:
  `ops/status/e2e-walkthrough.md` (#132).
- #134 was then merged on top (`029ba7d`): 1 conflict, lint 0 errors, build
  passes. The family and guest flows were walked again on the family stack
  with #130, #132 and #134, including a server restart.
- #135 was then merged on that (`e55522c`, with the latest #75): no conflicts,
  lint 0 errors, build passes. #136 was only checked for conflicts.
- A dev-server check returned 200 for 17 pages, including /learn,
  /learn/hokkien, /welcome, /dictionary?q=ah kong, /privacy, /terms,
  /delete-account, /check and /singlish. Dictionary cards work with #78, #85,
  #92 and #105 together: a tap anywhere opens the word, no buttons are
  nested, and "Close matches", "Often written" and More → Comment all show.
- `scripts/audit_dictionary.py` on the merged dictionary: 1,210 entries.
  Entries with a problem fall from 440 on `main` to 261. No new kind of
  problem appears.

**Result of the elder-first rehearsal (section 1 only, onto today's `main`):**
- Every PR merges. The one conflict is a single line in #93: keep both
  links.
- Lint shows 0 errors, and the build passes with /privacy and /terms.

**Update, 22 Dec 2026:**
- **Merged to `main` and live:** #130, #136, #108, #99 and #109. Skip their
  rows below. `main` was at `8a613ec`.
- **`integration/next`** holds every open PR up to #143, plus #148 and #154,
  merged with that `main`. Lint 0 errors, build passes, the Engineer's 78
  privacy checks pass. It is for testing and as a base for the UX PRs. It
  never merges to `main` itself.
- **Next: #95 (local fonts).** The builds of #99 and #109 both failed on the
  Google Fonts download. Tried on this `main`: no conflicts, lint 0 errors,
  build passes, no Google Fonts download left. Needs only the owner's OK on
  the look.

**Decision needed before #65 merges:** existing members have no birth year, so
#65 would hide them from the People page until they answer the age question.
The GM and the owner decide: accept it, or ask members for it first.

## Why this is urgent

On the live site, /privacy and /terms return 404. The Play listing and the
sign-in "I agree" step both link to them.

- **/privacy is one PR, #49.** It merges cleanly on today's `main`, needs no
  database change and can go first.
- **/terms is #93,** which is stacked on #75 (report and block). Each carries
  a migration that its code reads: **5** for #75 and **7** for #93, in the
  table below. Nothing else is needed for /terms.

## Step 0: the owner applies the database migrations

**`ops/tech/migration-day.md` (#129) is the source for every database step:**
the order, one SQL file per group, the check after each group, and how to
undo it. Follow that file.

"Migration N" in the tables below is #129's "merge-plan number". Its groups:
group 1 = migrations 5 and 7 (elder-first), group 2 = 1 to 4, group 3 = 6,
group 4 = 8, group 5 = 9, 10 and 11, group 6 = 12 (needs group 2 first). Apply a PR's group before merging it.

## The merge order

Merge top to bottom. "Clean" means the PR merged without conflict in the
rehearsal. **Retarget** means the PR's base is another PR's branch. After
that branch merges, GitHub moves the PR to `main` by itself only if the
merged branch is deleted (auto-delete head branches). Otherwise change the
base to `main` by hand before merging.

When a later PR conflicts on GitHub, the fix goes on that PR's own branch: the
PR's owner, or Auto-fix, updates the branch from `main`. The fixes below say
what to keep. They are the same fixes that worked in the rehearsal.

### 1. Elder-first, live first

These are what elder-first needs on the live site first. Merge them in this
order. Migrations 5 and 7 must be applied before #75 and #93.

| # | Branch | Result | Fix if it conflicts |
|---|---|---|---|
| #130 | eng/no-startup-publish | clean | **MERGED to `main`, live.** Safe on today's `main`, no database change. Without it, every server restart makes held family and guest recordings public, unchecked. |
| #136 | eng/private-profile-fields | clean on `main` | **MERGED to `main`, live.** **Closes a privacy gap on the live site now:** bio, gender and family story become signed-in members only. No database change. Must go in before #117, #128 and #134. Those and #135 conflict in `api/community/leaderboard`, `api/users/[id]/public` and `community/leaderboard/page.js`; #75 conflicts in `api/users/profiles`. **Engineer rebases and re-runs #136's 78 tests; nobody else resolves it.** A careless merge puts the fields back in public. |
| #95 | eng/local-fonts | clean | **Merge early, once the owner is happy with the look (before and after pictures in the PR).** Builds stop downloading Google Fonts, so they stop failing at random on merge day. No database change. |
| #49 | cto/privacy-page | clean | Fixes the /privacy 404. No database change. Any sentence the CTO moves out of #49 because its feature isn't live yet goes live with the PR that adds that feature. |
| #112 | eng/terms-page | conflict with #49 | /terms page only, no database: fixes the /terms 404 today. `sitemap.js` and `Footer.js`: keep both the /privacy and /terms lines. **#93 replaces it later:** when #93 merges, take #93's whole `terms/page.js` (`terms.js` is the same). |
| #69 | community-terms | clean | The terms text that /terms uses (documents only) |
| #99 | eng/home-hero-phone | clean | **MERGED to `main`, live.** Home title and main buttons above the phone tab bar |
| #75 | cto/report-block | conflict with #136 | Migration 5 first. `api/users/profiles`: **Engineer rebases and re-runs #136's 78 tests; nobody else resolves it.** |
| #93 | cto/terms | conflict, **retarget** (base cto/report-block) | `sitemap.js` and `Footer.js`: #49 added /privacy and #93 adds /terms on the same line. Keep both. Migration 7 first. Fixes the /terms 404. |
| #98 | cto/consent-note | clean, **retarget** (base cto/terms) | Consent note on /signin and beside every Record button (elder-first 1) |

### 2. Documents only (any order, no code)

#30, #33, #40, #42, #43, #45, #46, #47, #48, #50, #51, #53, #55, #56, #58,
#59, #60, #62, #64, #68, #77, #79, #88, #97, #101, #103, #104. All
clean. Elder-first refers to these: #97 (CMO elder-first copy), #101 (first 100 words), #103 (community elder-first
outreach) and #104 (CLO "How we write dialects", plus 中文 for the consent
note and the QR sheet).

**#100 (family recording link design): close, don't merge.** #110 carries the
same `ops/tech/family-link.md`, updated with what was built.

### 3. The rest of the CTO's account and safety PRs

If #75 is already in, #65 and #75 conflict in the same files, and the same
fix applies, written below on #75. This order was also rehearsed with these
PRs before #75, with the same conflicts.

| # | Branch | Result | Fix if it conflicts |
|---|---|---|---|
| #31 | cto/soften-copy-claims | clean | |
| #37 | cto/push-subscriptions-rls | clean | Migration 1 first |
| #36 | cto/referral-count | clean | Migration 2 first |
| #66 | cto/session-renewal | conflict | `AppProvider.js`: #36 and #66 each add a helper at the same spot (`readReferralLabel`, `renewSessionDaily`). Keep both. |
| #44 | cto/romanisation-names | clean | |
| #54 | cto/delete-account | conflict | `sitemap.js`: keep /privacy, /delete-account and /terms. Migration 3 first. |
| #65 | cto/age-screen | conflict | Overlaps #36 in `api/auth/google/route.js`, `layout.js` and `AppProvider.js`. Keep both imports and both components. Destructure `{ credential, profileData, from }` once and keep the age check. The sign-in body sends both `from:` and `birth:`. Migration 4 first. |
| #75 (if not yet in) | cto/report-block | conflict with #65 | `schema.sql` and `layout.js`: keep both. `api/connections` POST: age checks first, then guidelines and the block check. `api/users/profiles` GET: both filters (`age >= 18 AND not blocked`), params `[userId]`, `paramCount` 2. |

### 4. Dictionary data (CLO). Elder-first needs these, because the CMO's posts use these words.

Until #70 is in, `headword.simplified` can't be trusted, so the site shows
traditional characters only.

| # | Branch | Result | Fix if it conflicts |
|---|---|---|---|
| #38 | clo/fix-labels | clean | |
| #39 | clo/cmo-word-fixes | clean | |
| #41 | clo/archive-155 | conflict | `dictionary.json`: start from `main`, which has the #38 and #39 fixes, and drop the 155 ids that #41 withdraws. The 164 clashes were #39's fixes against #41, which carries only #38, and entries that #39 edited but #41 withdraws. The withdrawal wins and #39's fixes stay. `metadata.total_words` = 1222. |
| #70 | clo/fix-simplified | conflict, **retarget** (base clo/archive-155) | Merge `dictionary.json` entry by entry (by `id`) and field by field. Apply the 912 field changes that only #70 made. Both #39 and #70 changed 食飽未 and 阿公 and set the same simplified form, so keep #39's romanisation and join both `review_notes`. |
| #102 | clo/review-readings | clean, **retarget** (base clo/archive-155) | Withdraws 3 more entries (1,219). |
| #52 | clo/greeting-fixes | conflict | Merge by entry and field. 外嬤 and two 食飽未 entries were changed by both #70 and #52. Keep #52's version, which carries the same simplified fix, and join the notes. |
| #92 | clo/sg-spelling | conflict, **retarget** (base clo/greeting-fixes) | All 174 clashes were #92 adding `headword.sg_spelling` where #70 and #52 changed other `headword` keys. Merge inside `headword`, keep the later `updated_at` and join the notes. No real clash. |
| #106 | clo/garbled-33 | conflict, **retarget** (base clo/sg-spelling) | Merge by entry and field. Apply the 92 changes only #106 made. Of its 10 withdrawals, #102 had already withdrawn 囡, so 9 more drop. No real clash. 1,210 entries. |
| #57, #61, #63 | | clean | |

**How to fix the dictionary.json conflicts:** git's line-by-line merge is
useless on this file, so do a three-way merge by entry `id` and field:
- A change only one side made wins.
- An entry one side deleted stays deleted.
- When both sides changed the same field, merge inside `headword`, take the
  later `updated_at` and join `review_notes`.

The only real decisions were the 5 entries above. The script is
`scripts/merge_dictionary_json.py`. During a conflicted merge, run
`python3 scripts/merge_dictionary_json.py origin/<their-branch>` (add
`--theirs` to prefer their side on a real clash). Check the clashes it prints,
then `git add public/dictionary.json`.

**After the PRs above, in this order:**

| # | Branch | Result |
|---|---|---|
| #143 | clo/thank-you | clean, **retarget** (base integration/next). Merge before #141, whose /welcome button opens its Hakka and Hainanese "thank you". |
| #148 | clo/leftover-readings | clean, **retarget** (base clo/thank-you) |

#143 and #148 withdraw 8 dictionary entries. Before merging, run the same
saved-items count as in section 5 on the ids in
`data-intake/fixes/withdraw-2026-12-thank-you.txt` and
`withdraw-2026-12-leftover-readings.txt`.

#139 (clo/audit-checks) and #140 (clo/merge-family) are clean, **retarget**
(base integration/next), and can go in any order.

### 5. Static lesson cards and other CLO work

**Check right before #67, #72 and #84 merge.** They change or remove 1,167 of
the 1,631 lesson-phrase ids on the live site, because each id is made from the
spelling. Anything saved on an old id would lose its card. The GM counted on
22 Dec and found no saved item using one, but that can change.
1. The GM or the owner repeats the read-only count. The SQL is in the body of each of the
   three PRs.
2. All zero: merge. Otherwise stop and send the CLO the ids.

| # | Branch | Result |
|---|---|---|
| #67 | clo/static-phrases | clean |
| #72 | clo/static-greetings-numbers | clean, **retarget** (base clo/static-phrases) |
| #84 | clo/static-other | clean, **retarget** (base clo/static-greetings-numbers) |
| #91 | clo/static-copy | clean, **retarget** (base clo/static-other) |
| #96 | clo/singlish | clean |
| #86 | clo/story-quizzes | clean. Story Quiz stays hidden until #76's flag is turned on. |

### 6. Engineer PRs

| # | Branch | Result | Fix if it conflicts |
|---|---|---|---|
| #71 | eng/dictionary-phone-show-more | clean | |
| #81 | eng/dictionary-json-only | clean | |
| #90 | eng/dictionary-load-perf | conflict | `AppProvider.js` imports: keep the referral and age imports and `DICTIONARY_URL`. |
| #73 | eng/word-of-the-day | conflict | `globals.css`: #94's `.checked-badge` and #73's `.wotd` rules were added at the same spot. Keep both, and give `.checked-badge` back its closing `}`. A plain "keep both" loses that brace. |
| #78 | eng/any-spelling-search | conflict | `dictionary/page.js`: #81 removed the static-lessons loop, and #78 had only added a `search:` field inside it. Drop the loop. Keep #71's phone paging and #78's ranked search. |
| #74 | eng/phone-fixes | clean | |
| #76 | eng/story-quiz-mode | conflict | `learn/layout.js` and `learn/[dialect]/layout.js`: keep main's newer descriptions, but on /learn write "fill-in-the-blank", not "story quizzes". `Flashcards.js`: keep #76's `STORY_QUIZ_ENABLED` line. |
| #82 | eng/bold-spacing | clean | |
| #85 | eng/plainer-labels | conflict | `globals.css`: #76's `.learn-mode-hint` and #85's `.learn-first-step` were added on the same line. Keep both. |
| #89 | eng/unchecked-label | clean | Needs #84 (it reads `checked: false`) |
| #105 | eng/dictionary-card-a11y | conflict | `dictionary/page.js`, 6 blocks. Imports: `Fragment` and `useId`. More list: keep #85's Comment item, as a plain button, since #105 drops `role="menu"`. Results: keep #78's `Fragment` and "Close matches" heading around #105's card, which is no longer a button itself. Word heading: #105's `card-open` button, with #92's "Often written" line under it. Actions: Comments stay in More (#85), so leave out #105's `WordComments` row. The Engineer rebases whichever of #78, #85 and #105 merges later. |
| #108 | eng/images-contrast | conflict | **MERGED to `main`, live.** `page.js` `HeroImage`: #74 and #108 both fixed the phone `srcSet` and eager loading. Take #108's version (static imports, alt text, blurred preview). |
| #109 | eng/one-phrase-count | clean | **MERGED to `main`, live.** |
| #111 | eng/draft-badge-explained | clean | |
| #113 | eng/hero-honest-ask | conflict | `page.js`. Imports: keep #108's picture imports, #73's `WordOfTheDay` and #113's count imports, and drop `BookOpen`, which is no longer used. Hero copy: #113's, with 16px text on the Record button as on `main`. |
| #114 | eng/hakka-sik-withdraw | clean | Withdraws the two Hakka 识/唔识 flashcards (sik5; Meixian is sed5), as #102 and #84 do. |
| #116 | eng/learn-review-counts | clean | Review start screen; topic pill counts match the deck. |
| #120 | eng/flip-card-buttons | conflict | `Flashcards.js` imports: keep #89's `UncheckedBadge` and #120's `FlipToggle`. |
| #122 | eng/welcome-scroll-toasts | conflict | `AppProvider.js` `awardXp`: put #85's "points" text inside #122's `if (toast) { … }`. |
| #123 | eng/answer-grid-odd | clean | |
| #142 | eng/public-names | clean, **retarget** (base integration/next) | First name is the public default. After #117. Migration group 4 (#129, at `70defa5` or later) already uses this default. **#151's name lines (consent text, /terms, recorder) go live together with #142, never before.** |
| #154 | eng/no-sound-message | clean | Hear it says so when the phone makes no sound (member report, 5 Dec). No database change. |
| #124 | eng/merge-small-topics | conflict, **retarget** (base eng/plainer-labels, so after #85) | `Flashcards.js`: #124's `gameDecks` import (`smallTopicIds`, `MIXED_TOPIC`); keep #116's comment above `deckFor`, a line both PRs add. |
| #117 | eng/founding-contributors | clean | Founding Contributors; nickname or no name for public credit. Migration 8 first. After #136: **Engineer rebases and re-runs #136's 78 tests; nobody else resolves it.** |
| #119 | eng/how-we-write | clean, **retarget** (base clo/writing-standards, so after #104) | /how-we-write page |
| #128 | eng/record-to-sprint | conflict, **retarget** (base cto/sprint) | **HOLD (see the top of section 7): merge after #135.** "Record a word" opens /sprint/teochew. After #101, #113, #117 and #118. `page.js`: take #128's link, keep 16px text. |

### 7. Word-check screen and word pages (CTO)

> **HOLD: #110, #115 and everything stacked on them (#118, #121, #125, #126,
> #128, #131) go live only together with #134 and #135.** Without #134, a
> public family clip shows the link maker's full name, whatever credit was
> chosen. #135 is the owner's decision that a Yes is public at once; its
> wording and its code must go live together.
>
> Before starting: #130, #136, #75 and #117 are merged, and migration groups 4,
> 5 and 6 are applied (group 6 needs group 2). Then merge #110 to #131, #134
> and #135 in one sitting, and #128 after them. Don't send out links or
> approve any recording until #135 is live.
>
> #134 and #135 were checked independently on 21 Dec: see their rows for what
> is still open.

| # | Branch | Result | Fix if it conflicts |
|---|---|---|---|
| #80 | cto/word-pages | clean, **retarget** (base cto/referral-count, so after #36) | |
| #83 | cto/check-api | conflict | `schema.sql`: keep every new column and table. `api/contributions` imports: keep both (`safety` and `audioUpload`). Migration 6 first. |
| #87 | cto/check-screen | conflict, **retarget** (base cto/check-api) | `profile/page.js` imports: keep `DeleteAccount` and `CheckWordsCard`. |
| #94 | cto/check-labels | conflict, **retarget** (base cto/check-screen) | `WordDetailModal.js` imports: keep `romanisation` and `useCheckStatus`. |
| #110 | cto/family-link | conflict, **retarget** (base cto/check-labels) | **HOLD (see the top of section 7).** Family Recording Link (elder-first 2). Order: #83 → #87 → #94 → #110. Migration 9 first, after migration 6. `ops/tech/family-link.md`: take #110's (if #100 was merged). `admin/page.js`: #75's Reports tab row, with #110's `FamilyHeldNotice` above it. |
| #115 | cto/record-word | clean, **retarget** (base cto/family-link) | **HOLD (see the top of section 7).** /record/<word id>: record one word, signed in or as a guest (elder-first 3). Migration 10 first. |
| #118 | cto/sprint | clean, **retarget** (base cto/record-word) | **HOLD (see the top of section 7).** 100-word sprint: progress bars, word list, /record/<dialect>/<id> (elder-first 4). No migration. |
| #121 | cto/family-credit | clean, **retarget** (base cto/sprint) | **HOLD (see the top of section 7).** "Recorded at {place}", speaker nickname. Migration 11 first. |
| #125 | cto/review-fast | clean, **retarget** (base cto/family-credit) | **HOLD (see the top of section 7).** Fast review of held recordings |
| #126 | cto/family-quest | clean, **retarget** (base cto/review-fast) | **HOLD (see the top of section 7).** "Record with your family" quest |
| #131 | cto/referral-recordings | conflict, **retarget** (base cto/family-quest) | **HOLD (see the top of section 7).** Recordings per `?from=` label. After #36 and #126. Migration 12 (`20261221040000`, group 6) first; it needs group 2. `schema.sql`: #36 and #131 both add the `referral_daily` table. Keep every other line from both, but **only one `referral_daily`: #131's, which has `recordings`**. Two copies break the file. `ContributionModal.js` and `lib/contribute.js`: keep both imports (`ensureGuidelines` and `countRecording`). |
| #134 | cto/family-credit-fix | conflict, **retarget** (base cto/referral-recordings) | **Same sitting as the stack above.** After #117 and #131. No migration of its own, but it carries #117, so **group 4 (migration 8) must be applied first**, or the word overlay and activity feed fail. `globals.css`: keep both #73's `.wotd` rules and #134's `.key-hint` rules. Still open: the builders leaderboard names the maker for points from a neutral-credit clip, and "{name}'s family" stays as saved if the maker later hides their name or closes the account. The delete-code screen says "[project email]" until `src/lib/contact.js` has the real address. |
| #135 | cto/family-instant | clean, **retarget** (base cto/family-credit-fix) | **Same sitting, straight after #134.** Needs **#130 and #75 first**: old startup code could publish a No recording, and #75 adds Report. No migration. Passed: Yes public at once, No never public, guests held, and every kind of removal. **Re-checked 22 Dec at `dfe8b06`, with #138 and #75 merged: passed.** Each sprint word's page now plays its public recordings, with votes, Report, and Remove for admins and that dialect's custodians. The thank-you page counts public and private recordings apart. Conflicts with #127 and #138 in `VariantChips.js` and `SprintList.js`: keep both, with #135's wording. |
| #138 | cto/shared-word-controls | clean | Shared word links show recordings, votes and Remove, and a removed recording disappears at once. Merge with #135. |

### 8. Last: site-wide text size

| # | Branch | Result | Fix if it conflicts |
|---|---|---|---|
| #127 | eng/text-size | conflict in 20 files | **Merge after everything else.** Nearly all conflicts are font sizes. On its branch, run `git merge -X theirs origin/main` (keeps `main`'s side of each conflict), then `node scripts/px-to-rem.mjs`, which converts every remaining size (about 50 files). In `layout.js`, put back #127's two imports, `Script` from `next/script` and `TEXT_SCALE_BOOT` from `@/lib/textSize`. Lint and build pass after that. #95 (fonts) adds conflicts with #127 in `about/page.js`, `globals.css`, `layout.js` and `ContributorCard.js`; the same steps fix them (tried: lint and build pass). |

### Any time (no app code)

#129 (migration day: read it before step 0), #132 (local end-to-end test and
walk-through report) and #133 (screens for the Ah Ma guide). All three are
based on `main`.

## What elder-first needs now, and what can wait

**Needed now (in this order):**
1. Section 1: #130 (no publishing on server start), #136 (bio, gender and
   family story for members only), #49 (/privacy), #69, #99, migration 5, #75, migration 7, #93
   (/terms) and #98 (consent note).
2. The section 2 documents elder-first refers to: #97, #100, #101, #103 and
   #104. They are safe at any time.
3. The dictionary chain #38 → #39 → #41 → #70 → #102 → #52 → #92 → #106. The
   CMO's debatable-word posts and the elder screens show these words, and
   #70 makes the simplified forms correct.
4. The learn screens older learners use first: #116 (Review start screen,
   matching counts), #120 (flip cards: no nested buttons, centred "Hear it",
   examples not cut off), #122 (/welcome starts each step at the top, no
   toast pile-up), #123 (no empty answer slot), #114 (Hakka 识) and #76
   (Story Quiz hidden; the dark "story scenarios" banner points to Fill in
   Blank). #74 brings that banner text to 6.8:1 contrast (from 2.29:1).
5. #113 (the honest-ask home hero, CMO elder-first copy), #108 (alt text and
   blurred previews for the home pictures), #74 (text contrast to WCAG AA,
   slimmer banners on phones), #111 (screen readers hear what "AI draft"
   means) and #105 (dictionary cards with no nested buttons and 48px tap
   targets). Older eyes and screen readers need both.

**Can wait:**
- The rest of the CTO's account and safety PRs (section 3, migrations 1–4).
  #54 (delete account) is a Play requirement but not an elder-first one.
- The static-card stack: #67, #72, #84 and #91, then #89, which needs #84.
- #86 (Story Quiz is hidden) and #96.
- The other dictionary and learn PRs: #71, #73, #78, #81, #82, #85, #90 and
  #124 (after #85).
- #80, and the word-check screen #83, #87 and #94, which needs migration 6.
  The family chain comes straight after #94: **on hold, see section 7:** #110 (family recording link, elder-first 2) → #115 (/record, elder-first 3) → #118 (sprint, elder-first 4)
  → #121 → #125 → #126 → #131 → #134 → #135, all in one sitting, with migrations 9, 10 and 11. #117 (migration 8) can
  go any time after its migration, and must be in before #134.
- #119 (/how-we-write), after #104.
- #128 (record buttons open the sprint), after #101, #113, #117 and #118.
- #131 (recordings per link label), after #36 and #126.
- #127 (site-wide text size), last of all.
- #109 (one word count).
- #46 (nightly backup): it needs about 10 minutes of owner setup, as
  `ops/tech/backups.md` describes. Merging it changes nothing on the site.

None of the "can wait" PRs blocks the "needed now" ones. Merged in the order
above, each later PR conflicts only in the ways listed.
