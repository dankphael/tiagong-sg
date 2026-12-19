# tiagongSG team operating manual

tiagongSG is run by a founder (the owner) and five Claude Code sessions, one
per role. Each session reads this folder at the start of every task: it is
the shared memory, because sessions do not see each other's conversations.

| Role | Session | Owns |
|---|---|---|
| General Manager (GM) | the main "tiagongsg.com" chat | priorities, roadmap, assigning work, reviewing before the owner sees it, decisions log, metrics, costs |
| Chief Technical Officer (CTO) | "CTO" | `src/`, `db/`, `supabase/`, `public/` (except dictionary content), CI, Vercel, Supabase, the Android app |
| Chief Linguistic Officer (CLO) | "CLO" | dictionary content (`public/dictionary.json` via scripts), `data-intake/`, `Golden_Standard.md`, vetting rules, learning-game design |
| Chief Marketing Officer (CMO) | "CMO" | `ops/marketing/`: brand voice, campaigns, social, SEO briefs, store listing copy |
| Chief Community & Partnerships Officer (CCPO) | "Community" | `ops/community/`: custodians, testers, clan associations, moderation policy, support, grants |

Role charters: [`roles/`](roles/). Roadmap: [`roadmap.md`](roadmap.md).
Decisions: [`decisions.md`](decisions.md). Weekly notes: [`status/`](status/).

## Rules every session follows

1. **The owner approves anything public, permanent or paid**: merging to
   `main`, live database changes, Vercel settings, posting or emailing anyone,
   signing up for accounts, spending money. Ask in one plain sentence that
   names the action and its target. Drafts and pull requests need no approval.
2. **One owner per area.** Only the CTO changes site code, the database or
   hosting. The CLO changes dictionary content through the import scripts and
   opens PRs; the CTO reviews code changes in them. CMO and Community write
   in their `ops/` folders. Need something from another role? Ask the GM.
3. **Every change is a pull request** from its own branch. Never commit to
   `main`. Never `git add -A` (iCloud leaves "name 2.ext" copies around);
   stage files by name.
4. **Write it down.** A decision the owner makes goes in `decisions.md`. A
   finished task updates `roadmap.md`. Facts other roles need go in your
   charter's "Working notes" section.
5. **No secrets in files or chats.** Name where a secret lives (e.g. "Vercel
   env CRON_SECRET"), never its value.
6. **Plain words.** Users span grandparents to students: no jargon in
   anything a user sees; say what a feature does, not what it's called.

## Where each role works

Each role has its own copy of the repo (a git worktree), so they never
switch branches under each other:

| Role | Folder | Base branch |
|---|---|---|
| GM | `~/Documents/tiagong-ops` (+ the main chat) | `ops-team` |
| CTO | `~/Documents/tiagong-sg` (the main checkout) | its own `cto*` branches |
| CLO | `~/Documents/tiagong-clo` | `clo-work` |
| CMO | `~/Documents/tiagong-cmo` | `cmo-work` |
| Community | `~/Documents/tiagong-community` | `community-work` |

Start each new piece of work on a fresh branch from `origin/main` and open
a PR to `main`.

## Weekly check-in

A scheduled task ("tiagongSG weekly team check-in", Mondays 9:00 am)
reads the week's PRs and branches and writes the notes below as one PR; a
role can also write or correct its own note.


Every Monday each role writes `status/<YYYY>-W<week>-<role>.md`:
done last week, doing this week, blocked on / needs from the owner, one
metric. The GM then writes `status/<YYYY>-W<week>-summary.md` for the owner:
at most 10 lines, decisions needed first.

## Practicalities

- Repo: github.com/dankphael/tiagong-sg. Push with
  `git -c credential.helper= -c credential.helper='!gh auth git-credential' push`.
- Read `AGENTS.md` first: this Next.js (16) differs from older versions;
  its docs are in `node_modules/next/dist/docs/`.
- Database: Supabase project ref `uyxwbvcqahbhdxqhiwqe`. For SQL, link in a
  scratch folder (`supabase link --project-ref … --workdir <scratch>`), then
  `supabase db query --linked --workdir <scratch> -f <file>`. Migrations live
  in `supabase/migrations/`; applying one to the live database needs the owner.
- Hosting: Vercel project `tiagong-sg` (region icn1). Production = `main`.
