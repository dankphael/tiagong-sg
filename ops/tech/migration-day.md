# Migration day

How the owner applies the 12 waiting database migrations, in which order, how to check each step, and how to undo it. Written by the CTO, 21 Dec 2026. The merge order for the code is in `ops/status/merge-plan.md` (#107); this file covers only the database.

**Status:** rehearsed on the structure of the live database (read-only, no rows; 21 Dec 2026) and on two copies built from the repo. **Every group, check and undo passed on all three.** Nothing here writes to the live database until the owner runs it.

## The order

Apply in this order. Each group is one file in `ops/tech/migration-day/`: the PRs' migration files joined, unchanged. **Apply a group before merging its PRs.** The code on `main` today reads none of the new tables or columns, so applying all six in one sitting, before any merge, is also safe and is the simplest route.

| Step | File | PRs | Migrations (merge-plan number) | What changes |
|---|---|---|---|---|
| 1 | `group-1-elder-first.sql` | #75, #93 | 5, 7 | New tables `reports` and `blocks`; `users.guidelines_accepted_at`, `terms_version`, `terms_accepted_at`; `messages.removed_at` |
| 2 | `group-2-account-safety.sql` | #37, #36, #54, #65 | 1, 2, 3, 4 | Row-level security on `push_subscriptions`; new table `referral_daily`; the reviewer foreign key becomes `ON DELETE SET NULL`; `users.birth_year`, `birth_month` |
| 3 | `group-3-check-screen.sql` | #83 | 6 | New table `entry_reviews`; `users.voice_public`, `voice_consent_at` |
| 4 | `group-4-credit-name.sql` | #117 (same file in #128) | 8 | `users.credit_name_mode` (default 'first': first name only) and `credit_alias`, with a check |
| 5 | `group-5-family.sql` | #110, #115, #121 | 9, 10, 11 | New table `family_links`; `contributions.family_link_id`; **`contributions.user_id` may be empty** (guest recordings), with a check that an ownerless row is a guest's; `family_links.credit_place` |
| 6 | `group-6-referral-recordings.sql` | #131 | 12 | `referral_daily.recordings`. Needs group 2 first. |

Group 1 comes first because the elder-first PRs merge first. The other groups follow their PRs' place in the merge plan. Running all 12 in date order instead gives the same result (rehearsed both ways).

**How to apply a group:** Supabase → **SQL Editor** → New query → paste the whole file → **Run**. Every statement is safe to run twice, so if one stops halfway, fix the cause and run the whole file again.

## The check after each group

`ops/tech/migration-day/checks.sql` has one read-only query per group. Run that group's line after applying it: it must return **`ok = true`**. (Before the group it returns false.) If it returns false, stop and send the CTO the output; don't merge that group's PRs.

Also, after group 2: open the site, sign in, and check that Profile loads. After group 5: open `/admin` and check that the "Recordings waiting for review" notice shows `0 of 300`.

## How to undo a group

Each group has an undo file in `ops/tech/migration-day/undo/`. **Undo in reverse order (6 → 1), and revert the group's PRs on `main` before running its undo file**, or the site will read columns that are gone. Every undo file is safe to run twice.

| Undo | What it **deletes** (gone for good) |
|---|---|
| `undo-group-6-referral-recordings.sql` | The recording counts per link label |
| `undo-group-5-family.sql` | Every family link and every guest recording, approved ones and their public copies too. Family clips stay, as the maker's own. |
| `undo-group-4-credit-name.sql` | Members' credit choices and aliases (everyone shows as their first name) |
| `undo-group-3-check-screen.sql` | Every word-check answer and members' voice choices. Clips at `review_only` go back to `pending`. Undo group 5 first. |
| `undo-group-2-account-safety.sql` | Referral counts, birth month and year. The reviewer foreign key goes back to the original (a reviewer can't then delete their account). |
| `undo-group-1-elder-first.sql` | Every report and block, and the guidelines and terms acceptance times |

Undo is for a broken migration on the day. Once members have used a feature, an undo loses their data: prefer fixing forward.

## What was rehearsed (21 Dec 2026)

Three copies of the schema, each loaded into PGlite (Postgres in memory) with a member, a reviewer and a reviewed contribution:

- **repo:** `db/schema.sql` on `main`.
- **init-db:** `main`'s `/api/init-db` run for real, then `main`'s 4 migrations. This is most likely how the live database was built.
- **live:** rebuilt from the live database's own columns, constraints, indexes and row-level security flags.

For each copy, in the merge-plan order and in date order:

- every group applies, and applies again with no error;
- each check is false before its group and true after;
- after all of them:
  - deleting the reviewer works (foreign key `SET NULL`; exactly one reviewer key, so the old one was really replaced);
  - `review_only` is accepted;
  - a guest row with no owner is accepted, and an ownerless non-guest row is refused;
  - a bad `credit_name_mode` is refused;
- with a family link, a family clip, an approved guest clip with audio, a report and filled-in new columns in place, the six undo files run in reverse, each twice. The schema then **exactly matches the start** (every column, type, null rule, constraint and row-level security flag), and the member's own contribution survives;
- all six groups apply again after the undo.

**Rehearsed again on 22 Dec 2026** after #117 changed group 4 (first name is now the default public name, and `first` is an allowed value): all three copies passed again. Check 4 now also confirms the new default, so the old version of the file fails it.

**Found and fixed while rehearsing:** the undo for group 5 failed on a second run (`ALTER TABLE` on a table it had just dropped). All undo files now use `ALTER TABLE IF EXISTS`.

**The live database (Postgres 17.6), checked by the GM with read-only catalog queries:**

1. `contributions.status` has no CHECK, so `review_only` is accepted.
2. The reviewer key is `contributions_reviewer_id_fkey`, the name migration 3 replaces.
3. `push_subscriptions` and `messages` exist.
4. No contribution has an empty `user_id`.

After the first 11 migrations, live has the same columns as the repo copies. Two differences from the repo don't affect any group: `users.role` and `connections.status` are enum types. The rehearsal couldn't see text length limits or the enums' full value lists, and no migration depends on them.

**Known drift (not blocking):** `db/schema.sql` on `main` lacks two things that `main`'s own migrations add: the two `xp_events` source indexes and row-level security on `bookmarks` and `recording_votes`. Its unique index on `username` also has a different name. This doesn't affect any of the 12 migrations. It's a separate one-line fix to `schema.sql`.
