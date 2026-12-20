# Elder-first plan (from 2026-12-21)

**Goal:** get older native speakers recording and checking words first, so the archive becomes reliable. Learners and growth come after that. Everything not on this page is paused.

Source: an outside review (Gemini) of the live site, 2026-12-21. The owner agreed with all of it. Each owner checks a claim on the live site before fixing it.

Checked by the GM on 2026-12-21 01:33 KST: /privacy and /terms return 404 on the live site; the home hero still says "recorded by native speakers across Singapore"; 0 real recordings in any dialect.

## Paused

Play packaging and the closed test (#79), fonts, the Story Quiz switch (Story Quiz stays hidden, #76), Word of the day, Qwen weeks 2–4, the social launch kit, the Play shot list. Open PRs stay open; nothing is closed.

## This week: trust and phone basics

| Item | Owner | Where |
|---|---|---|
| Merge order so /privacy, /terms and voice consent can go live | Engineer 2 | merge rehearsal → `ops/status/merge-plan.md` |
| /privacy, /terms, voice consent | built | #49, #93 (+#69), #83/#87 |
| Short consent note on /signin and beside every Record button (how recordings are used, name or alias shown, how to delete) | CTO, wording CMO + CLO (中文) | new |
| Honest hero: "Help us replace AI drafts with real Singaporean voices: 0 of N words recorded"; Record as a main button | copy CMO, build Engineer | home |
| Hero and buttons hidden behind the bottom tab bar on phones | Engineer | home |
| "Custodiansfocus" typo, `very_common`, "phrase s" | Engineer 2 / Engineer | check #82, #85 first |
| Review mode says "All caught up" at 0 known | Engineer 2 | learn |

## Next 2 weeks: first real recordings

| Item | Owner |
|---|---|
| **Family Recording Link**: a member makes a link, sends it on WhatsApp; the older speaker opens it with no sign-in, sees one big word at a time (characters + English), records; clips go to a review queue, nothing public until approved; the member who made the link can delete them | CTO |
| **Record 1 word** without Google sign-in (guest path into the same queue, rate-limited) | CTO, after the family link |
| Big tap targets, high contrast, text-size control, one prompt per screen on the recording and checking screens | CTO + Engineer |
| **100-word sprint** "First 100 Kopitiam & Family Words", one dialect first, with a visible progress bar | list CLO, build CTO |
| Hide empty leaderboards; show "Founding Contributors: first 10 places open" | CTO |
| Alias / no-name option for public credit (incl. the "Just happened" feed) | CTO |
| Nested buttons in dictionary cards (Engineer) and flashcards + /welcome (Engineer 2) | Engineers |
| Missing alt text, dark-grey-on-black banner, blank image boxes while loading, blue link on leaderboard | Engineer |
| One phrase count everywhere (3,011 / 2,789 / 1,377 today) | Engineer |
| Flashcard layout (Hear it off-centre, EXAMPLE clipped), Fill in Blank orphan slot, /welcome scroll and +10 XP toasts, merge 1-word categories | Engineer 2 |

## Month 1: quality and outreach

| Item | Owner |
|---|---|
| "How we write dialects" page: one romanisation + character standard per dialect | CLO text, Engineer page |
| Hand-check the 100 sprint words; fix the wrong readings the review named (唔 in Hokkien, 恭喜 kiong-hoo, 我爱 aiuē, 畏痛 hui-tshia, Hainanese ni2 hau2) | CLO |
| Show "AI draft" on the list card itself, before opening; a "Checked only" filter once there are checked words | Engineer |
| Finish the Singlish check (it's the quality benchmark) | CLO |
| Printable A4 QR sheet (big type, English + 中文) for clan associations, Active Ageing Centres, CCs | CMO design, Community outreach |
| Recruit 10 grandchild + grandparent pairs; script for a "recording afternoon" at a centre | Community |
| One debatable word per post ("How does your family say … in Teochew?") linking straight to record that word; drafts only, the owner posts | CMO |
| "Record with your family" quest (XP for 3 real family voices) | CTO, after the family link |

## Rules that still hold

Nothing goes public until checked. No accounts created or posts made for the owner. Merges and live database changes wait for the owner.
