# Roadmap

Updated by the GM; each role ticks off its own items. Now = this fortnight,
Next = this quarter, Later = when the numbers justify it.

## Now
- [ ] **CLO → CTO** Easy review screen for built-in entries, for all members (designed so older speakers can use it on phones): hear/see a word, answer "Correct / Not quite / Don't know", say or record the right version; two checks = verified. Normal sign-in.
- [ ] **Later (once the app is easy to use)** Owner invites relatives and people he knows to review; Community's invitation and how-to are ready for then.
- [ ] **CTO** App Phase 1: installable app, offline page, streak reminders, message alerts (branch `app-phase1`, GM finishing it; CTO takes over maintenance once merged).
- [ ] **CLO** Decide the Hokkien romanisation: `Golden_Standard.md` says POJ, but its own examples and the Qwen importer use Tâi-lô spellings (`tsia̍h`). Pick one, then plan the conversion.
- [ ] **CLO** Fix known errors: 你好 stored as `nei5 hou3` (should be `nei5 hou2`); ~226 Cantonese entries labelled `poj` instead of `jyutping`; Hakka entry "chit4 po3 mi5" looks like Hokkien.
- [ ] **CLO** Write the vetting workflow: how an AI draft or member submission becomes "verified" (who, how many checks, what custodians see).
- [ ] **Community** Recruit 12+ Android testers for the Play Store closed test (they keep the app 14 days). Draft the invitation. Invitation, join steps and 14-day plan drafted: `ops/community/play-testers.md`; owner sends once the CTO has the opt-in link.
- [x] **Community** List clan associations / community groups to approach for native-speaker reviewers (custodians): `ops/community/partners.md`.
- [x] **CMO** Brand voice guide for three audiences (grandparents, parents, students) and a first 4-week content calendar (drafts in `marketing/`; phrases await CLO sign-off).

## Next
- [ ] **CTO** Search that ignores spelling system + optional "Singapore spelling" field.
- [ ] **CLO** Dictionary fixes as PRs: relabel spelling systems → archive 155 broken entries → redraft batches.
- [ ] **CTO** Private `?from=` referral count (spec in `ops/marketing/channels.md`).
- [ ] **CTO + Community** All-ages Play listing: Families policy requirements, age check, what children can and can't do (messages, mentor matching, recordings), parental consent; plan before submitting. Community policy drafted: `ops/community/child-safety.md`, `consent-form.md`; children's privacy wording in `privacy-policy-children.md` (PR #45) and the CTO's `/privacy` (PR #49).
- [ ] **Owner** Create the project contact email; open Instagram, Facebook Page, TikTok.
- [ ] **CTO** App Phase 2: Play Store package (Bubblewrap TWA), `/.well-known/assetlinks.json`, privacy policy page, data-safety form answers.
- [ ] **CMO** Play Store listing: name, short + long description, screenshots brief (drafted: `marketing/play-listing.md`), launch campaign.
- [ ] **CTO** Remaining mobile audit items: shorter dictionary pages (15 at a time + "Show more"), slimmer page banners, faint text, plainer labels.
- [ ] **CLO** Weekly Qwen batch per dialect (rotate Hokkien, Cantonese, Teochew, Hakka, Hainanese); topics chosen from search terms with no results.
- [ ] **CLO** Game ideas backlog: Word of the day, listening quiz from real recordings, family-phrase challenges for grandparent + grandchild.
- [ ] **Community** Moderation guidelines for comments and messages; support inbox process. Draft: `ops/community/guidelines.md` (support contact: tiagongsingapore@gmail.com).
- [x] **Community** Grants and sponsorship shortlist (heritage, arts and community funds), with deadlines: `ops/community/grants.md`.
- [ ] **CTO** Error alerts, database backups check, uptime check.

## Later
- [ ] **CTO** App Phase 3: Capacitor app for iPhone App Store + Word of the day home-screen widget (Apple: US$99/year).
- [ ] **CTO + CMO** Text-size switch (A / A+) and a Chinese (中文) interface option.
- [ ] **GM** Metrics dashboard: weekly learners, contributions, verified words, retention.

## Done
- [x] 2026-12-13 Mobile pass (PR #27), AI-draft labels + 106 Qwen words (PR #26).
