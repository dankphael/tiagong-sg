# Decisions log

Newest first. One line per decision: date, decision, who decided, why (short).

- 2026-12-19: Team of five sessions (GM, CTO, CLO, CMO, Community & Partnerships); shared notes in `ops/`; weekly Monday check-ins. Owner.
- 2026-12-19: Push notifications: evening streak reminder (~7:30 pm SGT, only if streak not yet kept; one "start again" nudge 3 days after a lapse) and message alerts. Permission is asked after a member keeps a streak, never on arrival. Owner.
- 2026-12-13: App route: installable web app first (Phase 1), then Google Play via a wrapper (Phase 2, personal Play account, so a 12-tester / 14-day closed test), iPhone App Store + home-screen widget later via Capacitor (Phase 3). Owner.
- 2026-12-13: Mobile-first design: bottom tab bar on phones, nothing under 13px, 44px tap targets, 16px inputs. Owner approved the audit fixes.
- 2026-12-13: All built-in dictionary entries were AI-drafted (none verified by a native speaker); every unverified entry shows an "AI draft" label until a custodian verifies it. Owner.
- 2026-12-13: Expand the dictionary with Qwen-drafted batches (`data-intake/qwen/HOW-TO.md`), imported with `scripts/import_qwen_batch.py`. Owner.
- 2026-12-13: Contributing (word, recording, example) keeps the daily streak; recording limit 20/hour, 100/day. Owner.
