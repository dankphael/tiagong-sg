# Migration day

How the owner applies the 11 waiting database migrations, in which order, how to check each step, and how to undo it. Written by the CTO, 21 Dec 2026. The merge order for the code is in `ops/status/merge-plan.md` (#107); this file covers only the database.

**Status:** rehearsed against two copies of the schema built from the repo (below). **Not yet rehearsed against the live schema**: that needs a read-only schema dump, which only the owner can take (step 0). Nothing here writes to the live database until the owner runs it.

## Step 0: rehearse against the live schema (owner, about 5 minutes, read-only)

The live database may differ from the repo, so we rehearse on a copy of its *structure* (no rows, no personal data) before migration day.

1. Install the Postgres tools once: `brew install libpq`
2. In Supabase: **Connect** (top of the project page) → **Session pooler** → copy the connection string, and replace `[YOUR-PASSWORD]` with the database password.
3. In Terminal, run the command below. It asks for the connection string without showing it, and keeps it out of your shell history. `pg_dump` only reads, in a read-only transaction. The file goes to the CTO's temporary folder, **outside the repo, because the repo is public**:

   ```bash
   read -rs "DBURL?Paste the Session pooler connection string: " && /opt/homebrew/opt/libpq/bin/pg_dump "$DBURL" --schema-only --schema=public --no-owner --no-privileges --file=/private/tmp/claude-501/s/818082496941/scratchpad/live-schema.sql; unset DBURL
   ```
4. Tell the CTO it's there. The CTO loads it into a throwaway in-memory Postgres (PGlite), runs every group and undo, and reports any difference. The dump is never committed or shared.

## The order

Apply in this order. Each group is one file in `ops/tech/migration-day/`: the PRs' migration files joined, unchanged. **Apply a group before merging its PRs.** The code on `main` today reads none of the new tables or columns, so applying all five in one sitting, before any merge, is also safe and is the simplest route.

| Step | File | PRs | Migrations (merge-plan number) | What changes |
|---|---|---|---|---|
| 1 | `group-1-elder-first.sql` | #75, #93 | 5, 7 | New tables `reports` and `blocks`; `users.guidelines_accepted_at`, `terms_version`, `terms_accepted_at`; `messages.removed_at` |
| 2 | `group-2-account-safety.sql` | #37, #36, #54, #65 | 1, 2, 3, 4 | Row-level security on `push_subscriptions`; new table `referral_daily`; the reviewer foreign key becomes `ON DELETE SET NULL`; `users.birth_year`, `birth_month` |
| 3 | `group-3-check-screen.sql` | #83 | 6 | New table `entry_reviews`; `users.voice_public`, `voice_consent_at` |
| 4 | `group-4-credit-name.sql` | #117 (same file in #128) | 8 | `users.credit_name_mode` (default 'full') and `credit_alias`, with a check |
| 5 | `group-5-family.sql` | #110, #115, #121 | 9, 10, 11 | New table `family_links`; `contributions.family_link_id`; **`contributions.user_id` may be empty** (guest recordings), with a check that an ownerless row is a guest's; `family_links.credit_place` |

Group 1 comes first because the elder-first PRs merge first. The other groups follow their PRs' place in the merge plan. Running all 11 in date order instead gives the same result (rehearsed both ways).

**How to apply a group:** Supabase → **SQL Editor** → New query → paste the whole file → **Run**. Every statement is safe to run twice, so if one stops halfway, fix the cause and run the whole file again.

## The check after each group

`ops/tech/migration-day/checks.sql` has one read-only query per group. Run that group's line after applying it: it must return **`ok = true`**. (Before the group it returns false.) If it returns false, stop and send the CTO the output; don't merge that group's PRs.

Also, after group 2: open the site, sign in, and check that Profile loads. After group 5: open `/admin` and check that the "Recordings waiting for review" notice shows `0 of 300`.

## How to undo a group

Each group has an undo file in `ops/tech/migration-day/undo/`. **Undo in reverse order (5 → 1), and revert the group's PRs on `main` before running its undo file**, or the site will read columns that are gone. Every undo file is safe to run twice.

| Undo | What it **deletes** (gone for good) |
|---|---|
| `undo-group-5-family.sql` | Every family link and every guest recording, approved ones and their public copies too. Family clips stay, as the maker's own. |
| `undo-group-4-credit-name.sql` | Members' credit choices and aliases (everyone goes back to full name) |
| `undo-group-3-check-screen.sql` | Every word-check answer and members' voice choices. Clips at `review_only` go back to `pending`. Undo group 5 first. |
| `undo-group-2-account-safety.sql` | Referral counts, birth month and year. The reviewer foreign key goes back to the original (a reviewer can't then delete their account). |
| `undo-group-1-elder-first.sql` | Every report and block, and the guidelines and terms acceptance times |

Undo is for a broken migration on the day. Once members have used a feature, an undo loses their data: prefer fixing forward.

## What was rehearsed (21 Dec 2026)

Two copies of the schema, each loaded into PGlite (Postgres 17 in memory) with a member, a reviewer and a reviewed contribution:

- **repo:** `db/schema.sql` on `main`.
- **init-db:** `main`'s `/api/init-db` run for real, then `main`'s 4 migrations. This is most likely how the live database was built.

For each copy, in the merge-plan order and in date order:

- every group applies, and applies again with no error;
- each check is false before its group and true after;
- after all five:
  - deleting the reviewer works (foreign key `SET NULL`; exactly one reviewer key, so the old one was really replaced);
  - `review_only` is accepted;
  - a guest row with no owner is accepted, and an ownerless non-guest row is refused;
  - a bad `credit_name_mode` is refused;
- with a family link, a family clip, an approved guest clip with audio, a report and filled-in new columns in place, the five undo files run in reverse, each twice. The schema then **exactly matches the start** (every column, type, null rule, constraint and row-level security flag), and the member's own contribution survives;
- all five groups apply again after the undo.

**Found and fixed while rehearsing:** the undo for group 5 failed on a second run (`ALTER TABLE` on a table it had just dropped). All undo files now use `ALTER TABLE IF EXISTS`.

**Things the live dump must confirm** (the CTO checks these first):

1. **Status check:** `contributions.status` has no CHECK constraint, or one that allows `'review_only'`. The repo has none. If live has one, family approvals would fail, and group 3 must add `review_only` to it.
2. **Reviewer key name:** the reviewer foreign key is named `contributions_reviewer_id_fkey`. If live named it differently, migration 3 would add a second key, and deleting a reviewer would still fail. Check 2 catches this (it requires exactly one).
3. **Tables the migrations assume:** `push_subscriptions` and `messages` exist.
4. **No ownerless contributions yet:** there are no rows with an empty `user_id`. There can't be today, since `user_id` is NOT NULL.

**Known drift (not blocking):** `db/schema.sql` on `main` lacks two things that `main`'s own migrations add: the two `xp_events` source indexes and row-level security on `bookmarks` and `recording_votes`. Its unique index on `username` also has a different name. This doesn't affect any of the 11 migrations. It's a separate one-line fix to `schema.sql`.
