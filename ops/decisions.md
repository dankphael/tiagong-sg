# Decisions log

Newest first. One line per decision: date, decision, who decided, why (short).

- 2026-12-20: Review screen (/check, CTO PR #40): for signed-in members 13+ on normal Google sign-in; only custodians of a dialect move the "Checked by…" label, other members' answers flag words and supply recordings; review-only recordings are heard by that dialect's custodians only; under-18s' recordings are always review-only. Plan approved for building as draft PRs. "Stay signed in while active" left for the owner. GM (owner delegated); owner to confirm.
- 2026-12-20: Games (CLO PR #60): a grandparent's voice in the family phrase challenge goes public only if they tap "Also help others learn"; the listening quiz unlocks per dialect at 20 real recordings. The signed-in account holder must be 13+ (under-13s have no account), so the challenge is run on a teen's or parent's account. GM (owner delegated); owner to confirm.
- 2026-12-20: Custodian status is never automatic. After 30 review answers in a dialect with high agreement, a member is invited to apply; the owner approves each custodian. Why: with few verified words, "agreement" can't yet be measured reliably, and custodians decide what counts as verified. GM (owner delegated); owner to confirm.
- 2026-12-20: CORRECTION to 2026-12-19 "family reviewers": the owner will bring in relatives and people he knows only once the app is fully working and easy to use. No special family-reviewer accounts or invite links; the review screen is built for all members (with older speakers in mind) on normal sign-in. Posts don't wait on relatives' checks. Owner.
- 2026-12-20: All ages on Google Play is built as "under 13 learn without an account (nothing collected); age question before sign-up; teens (13-17) hidden from adults in People/Sin Seh by default". GM (owner delegated overnight), from the CTO's design; owner to confirm.
- 2026-12-20: Backups: free nightly encrypted dump via GitHub Actions, not Supabase Pro (US$25/month). Owner adds the DATABASE_URL secret and keeps the key. GM (owner delegated); owner to confirm.
- 2026-12-20: Error/uptime alerts (Sentry) wait until the project email exists; no accounts opened for the owner. GM.
- 2026-12-20: Team runs on Opus 5.5: medium effort, low for lean roles (CMO for now). Owner.
- 2026-12-19: Hokkien uses Tâi-lô (already 208 of 319 entries); fix the `poj` labels and `Golden_Standard.md` to match. Search should find words whatever spelling is typed (POJ, Tâi-lô, Singapore-style), with an optional "Singapore spelling" on entries. Owner (CLO PR #32).
- 2026-12-19: Dictionary fix order approved: relabel the 1,022 wrong spelling-system labels first, then move 155 broken entries (incl. 108 script copies of Hokkien words) to an archive file for redrafting. Problem Hakka/Teochew/Hainanese entries are redrafted with Qwen + custodian review, not hand-fixed. 8-week Qwen batch plan approved. Owner.
- 2026-12-19: "Verified" = checked by two custodians; "Checked by 1 speaker" shows after the first. Owner.
- 2026-12-19: Reviewing must be easy enough for the owner's father and relatives (older Teochew speakers) to do on a phone; they will be the first Teochew custodians. The Teochew 食飽未 post waits for their check. Owner.
- 2026-12-19: Marketing (CMO plan, PR #34): open Instagram + linked Facebook Page + TikTok now, YouTube Shorts + WhatsApp Channel in month 2; owner gives ~2.5 h/week (Sunday batch, 3 posts/week). Owner.
- 2026-12-19: The owner's founder story (grandparents' Teochew-speaking household) may be used in posts, with the owner's own face and voice in videos. Owner.
- 2026-12-19: Google Play app name "tiagongSG: Learn SG Dialects"; target audience ALL AGES (so Google's Families policy applies: CTO + Community to plan child safety, e.g. age check, limits on messaging and mentor matching for children, parental consent, before submission). Owner.
- 2026-12-19: Build the private ?from= referral count (daily totals per fixed label; no personal data, cookies, IP or third parties; one sentence in the privacy policy). Owner.
- 2026-12-19: Public contact is a new project email address (owner creates it), not the owner's personal email. Owner.
- 2026-12-19: Team of five sessions (GM, CTO, CLO, CMO, Community & Partnerships); shared notes in `ops/`; weekly Monday check-ins. Owner.
- 2026-12-19: Push notifications: evening streak reminder (~7:30 pm SGT, only if streak not yet kept; one "start again" nudge 3 days after a lapse) and message alerts. Permission is asked after a member keeps a streak, never on arrival. Owner.
- 2026-12-13: App route: installable web app first (Phase 1), then Google Play via a wrapper (Phase 2, personal Play account, so a 12-tester / 14-day closed test), iPhone App Store + home-screen widget later via Capacitor (Phase 3). Owner.
- 2026-12-13: Mobile-first design: bottom tab bar on phones, nothing under 13px, 44px tap targets, 16px inputs. Owner approved the audit fixes.
- 2026-12-13: All built-in dictionary entries were AI-drafted (none verified by a native speaker); every unverified entry shows an "AI draft" label until a custodian verifies it. Owner.
- 2026-12-13: Expand the dictionary with Qwen-drafted batches (`data-intake/qwen/HOW-TO.md`), imported with `scripts/import_qwen_batch.py`. Owner.
- 2026-12-13: Contributing (word, recording, example) keeps the daily streak; recording limit 20/hour, 100/day. Owner.
