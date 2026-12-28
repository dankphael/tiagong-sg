# Launch: order, and how to go back

For the release PR from `integration/next` to `main`. Written by Engineer 2, 23 Dec 2026. The database steps are explained in `ops/tech/migration-day.md`.

**Nothing here runs until the owner says yes to the merge.** The owner decided on 23 Dec that the launch waits for the new design (`ux/prescription`), so the release carries both.

## Before the day

- [x] The switch that turns guest recording off is in `integration/next`.
- [x] The real contact email is in `src/lib/contact.js`, the only place it is set. Every page reads it from there.
- [ ] The dates on /privacy and /terms are the launch date.
- [ ] #211, the separate fix, is live, and `main` is merged back into `integration/next`.
- [ ] The new design is merged into `integration/next`, and Part 5 passes at all three sizes (`scripts/local-e2e/part5.sh`), apart from anything the GM has ruled on.
- [ ] The click-through is done again on the finished design. The one on 23 Dec was before it.
- [ ] The phone-test copy is moved to the finished design and rehearsed there. Then the owner does the phone test once (`phone-test.md`).
- [x] `CRON_SECRET` is set for the live site in Vercel (checked 23 Dec, name only). Whether the daily job runs can only be seen after launch.

## The day, in order

1. **Quiet the repo.** Nobody else pushes. Vercel's free plan allows 100 deployments a day, counting every PR push, and we have hit that limit this week. If it's reached, the new site won't deploy.
2. **Back up the live database.** There are no backups today. Follow `ops/tech/live-backup.md`: one script on the owner's Mac, read-only, which also proves the copy restores. It must end with **BACKUP OK**. (The nightly job in `ops/tech/backups.md` is separate.)
3. **Database first.** In Supabase's SQL Editor, run each check in `migration-day/checks.sql`. For each one that says `false`, run that group's file, then its check again; it must say `true`. Go in order, 1 to 6. **All six are needed, group 5 included,** even with guest recording off. The old site keeps working with all six in place.
4. **Merge the release PR** with **"Create a merge commit"**, not squash. That way GitHub marks the PRs aimed at `main` as merged.
5. **Wait for Vercel** to show the new production deployment as Ready.
6. **Check the live site, about 5 minutes:** sign in with Google; open Profile; record a word; make a family link, open it on a phone, record with No, then delete it; open /privacy, /terms and /delete-account; open /record/<a word> signed out and see that guests can't record.
7. **Next evening after 7:30 pm:** in Vercel, look at the cron job's log and see that it ran without a 401.
8. **Push nothing else to `main` for the first day** unless it's a fix that can't wait. See the limit below.

Doing step 4 before step 3 breaks the site: the new code reads columns that wouldn't exist yet.

## How to go back

**For a small fault, fix it on the new site.** Going back switches off things people were promised: private recordings for under-18s, the age question, blocking and reporting, name choices, /privacy and /terms. Go back only if the site is down, sign-in is broken, or something private is showing.

### The code

1. **Run `hold-before-rollback.sql`** in Supabase's SQL Editor. Don't skip it (reason below).
2. **Vercel → tiagong-sg → Production Deployment → Instant Rollback → Continue → Confirm.** It takes seconds.
   - The free plan can only go back **one** production deployment. If anything else reached `main` after the launch, this no longer leads to the old site: use the slow way.
   - **Never go back further than `8a613ec`.** Versions before #130 publish every waiting recording when they start.
3. **Run `hold-before-rollback.sql` again**, for anything recorded in between.
4. **Check** that the home page, sign-in and /dictionary work.

**The slow way:** on GitHub, open the release PR → **Revert**, and merge the PR it makes. It has to build and deploy, so allow several minutes and mind the 100-a-day limit.

After an Instant Rollback, Vercel **stops putting new pushes to `main` live** until someone promotes a deployment.

### Coming back to the new site

1. In Vercel, promote the new deployment (this also turns automatic updates back on). If you used Revert, first revert the revert; merging the branch again would bring nothing back.
2. Then run `release-after-rollback.sql`, so waiting recordings return to the checkers.

### The database: leave it alone

**The old code works with the new database, so a code rollback needs no database undo.** I ran `main` (`8a613ec`) against a test database with all 12 migrations and recordings in it. Pages open, and sign-in sessions, adding, voting, checking and removing all work. Creating a new account with Google wasn't tried.

What goes wrong with the old code on the new data:

| What | With the hold script |
|---|---|
| **A family recording whose speaker said No sits in the old checking page, and one Accept makes it public.** | Held, can't be accepted |
| The private recording of an approved new word plays for anyone who has its address | Held |
| Chat messages an admin removed show again | Held |
| Public family recordings link to the profile of the member who made the link | **Not fixed** |
| Members who chose a nickname or no name are linked to their profile | **Not fixed** |
| Blocks and the under-18 rule stop working: a new recording by an under-18 is public | **Not fixed** |
| Family links, /privacy, /terms and /delete-account show "not found", so speakers can't delete with their link | **Not fixed**: delete for them on request |

### Undoing a migration group

Only for a group that failed on the day, **before** the new code has been live. Files: `migration-day/undo/`, from 6 back to 1.

| Group | Old code works with it in place? | After launch, the undo would lose |
|---|---|---|
| 1 Reports, blocks, terms | Yes | Reports, blocks, who agreed to the terms |
| 2 Account and safety | Yes | Birth months and years, referral counts |
| 3 Word checks | Yes | Word checks and voice choices. **Also puts private recordings back in the checking queue** |
| 4 Name choice | Yes | Name choices |
| 5 Family links | Yes | Links and guest recordings. **Family recordings that said No stay, with nothing left to show they came from a link** |
| 6 Referral recordings | Yes | Those counts |

**Once people have recorded anything, don't run the undo for groups 3 or 5.** Restore from the backup instead, with the CTO.

## What was tested

- Both scripts, on a copy of the test database with the old code running: the held recordings left the checking page and couldn't be accepted or played. Running each script twice is safe, and the release put every row back exactly.
- The migration and undo files were rehearsed by the CTO (`migration-day.md`). I checked that the six group files still contain all 12 migrations unchanged.
- **Not tested:** Vercel's Instant Rollback itself. Its limits are from Vercel's documentation, 23 Dec 2026.
