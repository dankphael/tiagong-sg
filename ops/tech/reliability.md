# Reliability check: errors, uptime, backups

Owner: CTO. Read-only check on 2026-12-19; no settings were changed.

## Summary for the owner

- **Backups: none.** The database is on Supabase's Free plan, which has no
  automatic backups. If the database were lost or a bad change deleted rows,
  every account, recording and message would be gone for good.
- **Error alerts: none.** When something breaks, the error is written to
  Vercel's log, and on the Hobby plan Vercel keeps that log for **1 hour**.
  Nobody is told. We only learn of a bug if a member complains.
- **Uptime checks: none.** If the site goes down, nobody is told.
- All three can be fixed for **S$0 a month** (section 3). The one paid step
  worth considering later is Supabase Pro (US$25/month) for managed daily backups.

## 1. What exists today

| Area | What I found | Where I looked |
|---|---|---|
| Hosting | Vercel project `tiagong-sg`, **Hobby** (free) plan, region icn1 (Seoul), production = `main`. | `vercel teams ls`, `vercel project inspect` |
| Database | Supabase project `uyxwbvcqahbhdxqhiwqe`, Seoul. 12 MB, 12 members, 1 message, 0 recordings, 0 push subscriptions. | read-only `SELECT` counts |
| Backups | `supabase backups list`: no backups listed, point-in-time recovery off. Free plan: automatic backups "not included" [1]. No backup job in the repo. | Supabase CLI, `.github/workflows/` |
| Project pausing | Free projects are paused after a week with too little database activity [2]. The daily streak cron (from PR #29) touches the database once a day; real traffic does too. Low risk now, but a pause would take the whole site down. | Supabase docs |
| Error reporting | None. No Sentry or similar in `package.json`/`src/`. 49 `console.error` calls in `src/app/api` write to Vercel runtime logs, kept **1 hour** on Hobby [3]. No `src/app/error.js` or `global-error.js`, so a page crash shows Next.js's default error screen, not a friendly one. | code, Vercel docs |
| Uptime | No outside monitor. Vercel cron runs once a day (Hobby allows at most daily) [4]. No health-check route. | `vercel.json` |
| CI | GitHub Actions builds and lints every PR and push to `main`. No tests. | `.github/workflows/ci.yml` |
| Secrets | Held in Vercel env (names only checked): `DATABASE_URL`, `JWT_SECRET`, `INIT_SECRET`, `CRON_SECRET`, `VAPID_PRIVATE_KEY`, `NEXT_PUBLIC_*`. None in the repo. | `vercel env ls` |
| Repo visibility | **Public.** So a backup file must never be uploaded to GitHub unencrypted. | `gh repo view` |

## 2. Risks worth knowing (not urgent)

- **Recordings are stored inside the database** as text (`audio_clips.data`,
  base64, about a third bigger than the audio). Free databases are limited to
  500 MB [1]. At a few hundred recordings this is fine; at thousands we
  should move audio to Supabase Storage. I'll raise it when we pass ~250 MB.
- **Vercel Hobby is for non-commercial use only** [3]. tiagongSG has no income
  today, so it fits. Taking sponsorship, ads or paid features would mean
  Vercel Pro (US$20/month per member).
- **Connection limits:** each server instance opens up to 10 database
  connections (`src/lib/db.js`). Supabase's connection pooler ("transaction
  mode", port 6543) protects against running out when traffic spikes. I
  could not see which address `DATABASE_URL` uses (it's a secret); the owner
  can tell me the port shown in Vercel, or I check with them in the
  Supabase dashboard.

## 3. Recommended minimal setup (free)

In order of value. Each code step is a small PR; each account step needs the
owner's yes.

1. **Nightly encrypted backup (free).** A GitHub Actions job at ~3 am SGT runs
   `pg_dump` on the database, encrypts the file with a public key (the
   matching private key stays with the owner, offline, in their password
   manager), and keeps it as a workflow artifact for 30 days. Because it is
   encrypted, the public repo is fine. Needs: owner adds `DATABASE_URL` as a
   GitHub Actions secret, and keeps the private key safe. Plus a **restore
   drill once a month**: CTO restores the latest file into a local database
   and checks the row counts.
   Alternative: Supabase Pro, US$25/month, daily backups kept 7 days, no
   pausing [1][2]. Worth it once we have real member data to protect
   (recordings especially) or money from grants.
2. **Error alerts: Sentry free "Developer" plan** (5,000 errors/month, 1 user,
   also 1 uptime monitor and 1 cron monitor) [5]. Next.js 16 has an
   `onRequestError` hook in `instrumentation.js` that sends every server error
   (see `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/instrumentation.md`).
   Email alert to the owner on a new kind of error. Settings: don't send
   members' personal details (IP, email, cookies), and no session replay.
   Doing this adds "Crash logs" and "Diagnostics" to the Play data safety form
   and one line to the privacy policy (see `app-phase2.md`).
   Same PR: add plain-language `error.js` / `global-error.js` pages ("Something
   went wrong. Try again" with a big button).
3. **Uptime check:** a small `/api/health` route that runs `SELECT 1`, so the
   check covers the database as well as the site (and gives the database daily
   activity). Watch it with Sentry's included uptime monitor; if we don't use
   Sentry, UptimeRobot's free plan (50 monitors, every 5 minutes) [6], though
   its terms may now limit the free plan to non-commercial use [6].
4. **Streak reminder watch:** Sentry's one free cron monitor checks that
   `/api/cron/streak-reminders` ran each evening and alerts if it didn't. Until
   then, CTO checks Vercel's cron page weekly in the Monday check-in.

Cost of all four: S$0 a month. One-off CTO time: about a day.

## 4. Decisions for the owner

1. Backups: free nightly encrypted dump in GitHub Actions now, or Supabase Pro (US$25/month)?
2. OK to open a free Sentry account (in the owner's name, owner's email) for error alerts, uptime and cron checks?
3. OK to add `DATABASE_URL` as a GitHub Actions secret for the backup job (owner pastes it; it never appears in files or chat)?
4. Who gets alerts: owner's email only, or also a shared project inbox?

## Sources (checked 2026-12-19)

1. Supabase pricing (backups per plan, database size): https://supabase.com/pricing
2. Supabase, "Project pausing": https://supabase.com/docs/guides/platform/free-project-pausing
3. Vercel, Hobby plan (non-commercial use, 1-hour runtime logs): https://vercel.com/docs/plans/hobby
4. Vercel, cron jobs usage and pricing (Hobby: once a day): https://vercel.com/docs/cron-jobs/usage-and-pricing
5. Sentry pricing (Developer plan): https://sentry.io/pricing/
6. UptimeRobot pricing and free plan: https://uptimerobot.com/pricing/ ; note on free-plan terms (secondary): https://dev.to/r0tten0x/uptimerobot-free-plan-in-2026-the-limits-thatll-actually-bite-you-445g
