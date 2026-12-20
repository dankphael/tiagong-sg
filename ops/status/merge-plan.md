# Merge plan (rehearsed 21 Dec 2026)

Engineer 2 merged every open PR (except #95, a paused work in progress) into a
local scratch branch, `test/merge-rehearsal` at `3dc485e`, starting from
`main`. That branch was not pushed, and nothing went to `main`, to any PR
branch or to the database.

**Result:**
- All 69 PRs merge.
- 16 merges conflicted. Every conflict was resolved, and every fix is listed
  below.
- `npm run lint` shows 0 errors. There are 33 warnings, against 31 on `main`, all hook-dependency and set-state-in-effect warnings.
- `npx next build` passes. /privacy, /terms, /delete-account and /check are
  built as static pages.
- `scripts/test-spelling-search.mjs` and `scripts/test-word-of-day.mjs` pass.
- A dev-server check returned 200 for 17 pages, including /learn,
  /learn/hokkien, /welcome, /dictionary?q=ah kong, /privacy, /terms,
  /delete-account, /check and /singlish.
- `scripts/audit_dictionary.py` on the merged dictionary: 1,219 entries.
  Entries with a problem fall from 440 on `main` to 261. No new kind of
  problem appears.

## Why this is urgent

On the live site, /privacy and /terms return 404. The Play listing and the
sign-in "I agree" step both link to them.

- **/privacy is one PR, #49.** It merges cleanly on today's `main`, needs no
  database change and can go first.
- **/terms is #93,** which is stacked on #75 (report and block). Its code
  reads two new `users` columns from its migration. So #93 needs the database
  steps below, then #75, then #93.
- If /terms must be live before the database work is done, Engineer 2 can
  split out a small PR with only the page: `src/app/terms/page.js`,
  `src/lib/terms.js`, the Footer link and the sitemap. That needs no database
  change.

## Step 0: the owner applies the database migrations

Seven PRs add a migration under `supabase/migrations/`. Apply them in
filename (time) order, **before** merging the PR that carries each one:

| Order | Migration | PR | What it does |
|---|---|---|---|
| 1 | `20261219110000_push_subscriptions_rls.sql` | #37 | Turns on row-level security for push_subscriptions. The site connects as the table owner, so the site is unaffected. |
| 2 | `20261219120000_referral_counts.sql` | #36 | New table `referral_daily` |
| 3 | `20261220000000_reviewer_on_delete.sql` | #54 | Swaps one foreign key to `ON DELETE SET NULL`, so a member can delete their account |
| 4 | `20261220010000_birth_month_year.sql` | #65 | New `users` columns for the age screen |
| 5 | `20261220020000_reports_blocks_guidelines.sql` | #75 | New tables `reports` and `blocks`, plus `users.guidelines_accepted_at` |
| 6 | `20261220030000_entry_reviews.sql` | #83 | New table `entry_reviews`, plus `users.voice_public` and `voice_consent_at` |
| 7 | `20261220040000_terms_version.sql` | #93 | New `users.terms_version` and `terms_accepted_at` |

All seven only add things, apart from #54's swap of one foreign key, which
drops the constraint and re-adds it with `ON DELETE SET NULL`. Each one says
it is safe to run twice. The code on `main` today doesn't read any of the new
tables or columns, so **applying all seven in one sitting, before any
merge, is safe**. That is the simplest route. `db/schema.sql` in the merged
result matches all seven together.

## The merge order

Merge top to bottom. "Clean" means the PR merged without conflict in the
rehearsal. **Retarget** means the PR's base is another PR's branch. After
that branch merges, GitHub moves the PR to `main` by itself only if the
merged branch is deleted (auto-delete head branches). Otherwise change the
base to `main` by hand before merging.

When a later PR conflicts on GitHub, the fix goes on that PR's own branch: the
PR's owner, or Auto-fix, updates the branch from `main`. The fixes below say
what to keep. They are the same fixes that worked in the rehearsal.

### 1. Documents only (any order, no code)

#30, #33, #40, #42, #43, #45, #46, #47, #48, #50, #51, #53, #55, #56, #58,
#59, #60, #62, #64, #68, #69, #77, #79, #88, #97, #100, #101. All clean.

### 2. Legal pages and Play blockers (CTO). This is the elder-first critical path.

| # | Branch | Result | Fix if it conflicts |
|---|---|---|---|
| #49 | cto/privacy-page | clean | Fixes the /privacy 404. Can go first, today. |
| #31 | cto/soften-copy-claims | clean | |
| #37 | cto/push-subscriptions-rls | clean | Migration 1 first |
| #36 | cto/referral-count | clean | Migration 2 first |
| #66 | cto/session-renewal | conflict | `AppProvider.js`: #36 and #66 each add a helper at the same spot (`readReferralLabel`, `renewSessionDaily`). Keep both. |
| #44 | cto/romanisation-names | clean | |
| #54 | cto/delete-account | conflict | `sitemap.js`: keep both the /privacy and /delete-account entries. Migration 3 first. |
| #65 | cto/age-screen | conflict | Overlaps #36 in `api/auth/google/route.js`, `layout.js` and `AppProvider.js`. Keep both imports and both components. Destructure `{ credential, profileData, from }` once and keep the age check. The sign-in body sends both `from:` and `birth:`. Migration 4 first. |
| #75 | cto/report-block | conflict | `schema.sql` and `layout.js`: keep both. `api/connections` POST: age checks first, then guidelines and the block check. `api/users/profiles` GET: both filters (`age >= 18 AND not blocked`), params `[userId]`, `paramCount` 2. Migration 5 first. |
| #93 | cto/terms | conflict, **retarget** (base cto/report-block) | `sitemap.js` and `Footer.js`: keep /privacy, /delete-account and /terms. Migration 7 first. Fixes the /terms 404. |
| #98 | cto/consent-note | clean, **retarget** (base cto/terms) | Elder-first 1 |

### 3. Dictionary data (CLO). Elder-first needs these, because the CMO's posts use these words.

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
| #57, #61, #63 | | clean | |

**How to fix the dictionary.json conflicts:** git's line-by-line merge is
useless on this file, so do a three-way merge by entry `id` and field:
- A change only one side made wins.
- An entry one side deleted stays deleted.
- When both sides changed the same field, merge inside `headword`, take the
  later `updated_at` and join `review_notes`.

The only real decisions were the 5 entries above. Engineer 2 has the script
used here and can redo any of these on the PR branch.

### 4. Static lesson cards and other CLO work

| # | Branch | Result |
|---|---|---|
| #67 | clo/static-phrases | clean |
| #72 | clo/static-greetings-numbers | clean, **retarget** (base clo/static-phrases) |
| #84 | clo/static-other | clean, **retarget** (base clo/static-greetings-numbers) |
| #91 | clo/static-copy | clean, **retarget** (base clo/static-other) |
| #96 | clo/singlish | clean |
| #86 | clo/story-quizzes | clean. Story Quiz stays hidden until #76's flag is turned on. |

### 5. Engineer PRs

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
| #99 | eng/home-hero-phone | clean | |
| #95 | eng/local-fonts | **do not merge** | Paused work in progress |

### 6. Word-check screen and word pages (CTO)

| # | Branch | Result | Fix if it conflicts |
|---|---|---|---|
| #80 | cto/word-pages | clean, **retarget** (base cto/referral-count, so after #36) | |
| #83 | cto/check-api | conflict | `schema.sql`: keep every new column and table. `api/contributions` imports: keep both (`safety` and `audioUpload`). Migration 6 first. |
| #87 | cto/check-screen | conflict, **retarget** (base cto/check-api) | `profile/page.js` imports: keep `DeleteAccount` and `CheckWordsCard`. |
| #94 | cto/check-labels | conflict, **retarget** (base cto/check-screen) | `WordDetailModal.js` imports: keep `romanisation` and `useCheckStatus`. |

## What elder-first needs now, and what can wait

**Needed now (in this order):**
1. #49. /privacy works again. No database change.
2. Migrations 1–7, then #37, #36, #66, #54, #65 and #75. Then #93 (/terms
   works again) and #98 (consent note beside Record, elder-first 1).
3. The documents elder-first refers to: #97 (CMO elder-first copy), #100
   (family recording link design) and #101 (first 100 words). These are
   documents only, so they are safe at any time.
4. The dictionary chain #38 → #39 → #41 → #70 → #102 → #52 → #92. The CMO's
   debatable-word posts and the elder screens show these words, and #70
   makes the simplified forms correct.
5. #99 (home title and buttons above the phone tab bar) and #74 (text
   contrast to WCAG AA, home picture and slimmer banners on phones). Older eyes need both.

**Can wait:**
- The static-card stack: #67, #72, #84 and #91, then #89, which needs #84.
- #86 (Story Quiz is hidden), #96, #31 and #44.
- Dictionary features: #71, #73, #78, #81, #82, #85, #90 and #76.
- #80, and the word-check screen #83, #87 and #94, which needs migration 6.
- #46 (nightly backup): it needs about 10 minutes of owner setup, as
  `ops/tech/backups.md` describes. Merging it changes nothing on the site.

None of the "can wait" PRs blocks the "needed now" ones. Merged in the order
above, each later PR conflicts only in the ways listed.
