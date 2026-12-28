# Moderation: what exists, what's missing, smallest fixes

Owner: Community, for the CTO (via the GM). Read-only code review of
`origin/main` on 2026-12-20. No code changed.

Why it matters now: Google Play's user-generated content policy requires, for
**every** audience, that members accept terms before posting, can **report
content and users in the app**, can **block users** (required wherever there
is one-to-one messaging), and that reports are acted on in good time
([Google: User Generated Content](https://support.google.com/googleplay/android-developer/answer/9876937),
[moderation requirements](https://support.google.com/googleplay/android-developer/answer/12923286)).
The all-ages audience adds the Families rules (`child-safety.md`, PR #33).

## What exists today

| Content | Who can see it | Report | Hide / remove | Where |
|---|---|---|---|---|
| **Word entries** | Everyone | **Flag issue** on the word → custodian queue | Custodian accepts/rejects the flag; accepting doesn't change the entry | `ContributionModal.js`, `api/contributions` (`error_flag`), `api/contributions/[id]/review` |
| **Recordings, examples, meanings, corrections** ("variants") | Everyone | None (votes only) | Members vote; at net **−3** it folds away (`HIDDEN_SCORE_THRESHOLD`). A custodian of that dialect or an admin can **Remove** (deletes the variant; the contribution becomes `removed` and its audio stops being served) | `VariantChips.js`, `api/variants/[id]` DELETE, `api/audio/[id]` |
| **New words from members** | After approval | n/a | Custodian approves/rejects in `/custodian` | `api/contributions/[id]/review` |
| **Comments under words** | Everyone | None | Author, custodian of that dialect, or admin can **Delete** (soft delete, hidden from lists) | `WordComments.js`, `api/comments/[id]` DELETE |
| **Messages** | The two people in an accepted connection | None | None. Either side can **remove the connection**, which deletes the connection row | `api/messages`, `api/connections/[id]` DELETE |
| **Connection requests** | Receiver | None | Receiver can decline | `api/connections/[id]` PATCH |
| **Profiles** (name, username, bio, region, huay kuan…) | Signed-in members in Find people; public profile page | None | None except deactivating the account | `api/users/profile`, `api/users/profiles`, `member/[id]` |
| **Accounts** | | | Admin can **deactivate**: blocks sign-in and posting; hides them from Find people, leaderboard and activity | `/admin` → Users, `api/admin/users/[id]` |

**Limits already in place:** comments 3–500 characters, 1 per 10 seconds;
messages up to 1,000 characters, 200 an hour, only after a request is
accepted; recordings ~10 seconds, 20 an hour, 100 a day; all contributions 40
an hour.

**What admins see in `/admin`:** two tabs only, **Applications** (custodian
applications: approve/reject) and **Users** (list with verified and
deactivate toggles). Admins see **no reports, no flagged content, no
comments and no messages**. Flags go to custodians, and with no custodians
yet, to nobody but the admin's own `/custodian` view.

## Gaps, smallest fix first within each

Priority **P1** = needed before the Play submission (Google policy);
**P2** = needed before inviting the public; **P3** = later.

| # | Gap | Risk | Smallest fix | P |
|---|---|---|---|---|
| 1 | **No report button** on comments, recordings/variants, messages or profiles | Google UGC policy; harmful content only reaches us by email | One `reports` table (`reporter_id`, `target_type` comment/variant/message/user, `target_id`, `reason` from 4 choices + optional note, `status`, timestamps) and one POST route. A small "Report" link in the comment row, variant chip menu, message long-press/menu, and profile page. Rate-limit (e.g. 20/day). | P1 |
| 2 | **Admins can't see reports** | Reports would go nowhere | A **Reports** tab in `/admin`: newest first, child-related first, with the reported item shown inline and buttons **Dismiss / Remove content / Deactivate user**. Remove reuses the existing delete routes. | P1 |
| 3 | **No block** | Google requires it for one-to-one messaging; harassment | A `blocks` table (`blocker_id`, `blocked_id`). When either has blocked the other: no connection requests, no messages, and they don't see each other in Find people. "Block" on the profile and in the chat menu. Blocking also removes the connection. | P1 |
| 4 | **A declined request can be re-sent at once** | Repeated unwanted requests; `api/connections` flips `rejected` back to `pending` | Until block exists: refuse a re-send to someone who declined in the last 30 days (check `updated_at`). Block (#3) covers it properly. | P1 |
| 5 | **No terms of use accepted before posting** | Google UGC policy | Store `terms_accepted_at` on users; show a one-screen "Community guidelines: I agree" before the first comment, recording, word or message. Community drafts the text from `guidelines.md`. | P1 |
| 6 | **Deactivated members' content stays up** | A banned harasser's comments and recordings remain | Hide comments and variants whose author is deactivated (join on `users.deactivated` in `api/comments` GET and the variants overlay), so reactivating restores them. | P2 |
| 7 | **No way to remove a message** | A reported abusive message can't be taken down; only the whole connection | Admin "remove message" in the Reports tab (soft delete: `messages.removed_at`, shown as "Message removed"). | P2 |
| 8 | **Message text appears in push notifications** | Abusive or personal text on a lock screen; children's phones | Send "New message from [name]" without the text (`api/messages` → `sendToUser` body). | P2 |
| 9 | **Profile text isn't moderated** | Usernames and bios are free text, visible to members | Covered by #1 and #2 (report a profile; admin edits or deactivates). Optional: a short blocked-words list for usernames. | P2 |
| 10 | **Flags with no custodian for a dialect go to nobody** | Today there are no custodians; flags sit unseen | Show the admin all pending flags for dialects without an active custodian (admin already passes the dialect check; add an admin view or include them in the Reports tab). | P2 |
| 11 | **Accepted flag doesn't change the entry** | Confirmed errors stay live | A "Fix this word" link on the accepted flag that opens a correction pre-filled (or the CLO's fix list in `vetting.md`). | P3 |
| 12 | **No log of moderation actions** | Can't answer "why was this removed?" or spot a rogue custodian | `moderation_log` (who, what, when, why) written by remove/delete/deactivate routes; read-only list in `/admin`. | P3 |
| 13 | **No appeals path** | Members can't contest a removal | Policy only: "reply to us at tiagongsingapore@gmail.com; someone else will look again" (in `guidelines.md`). No code. | P3 |
| 14 | **Custodians can't be removed** | A bad custodian keeps powers | Admin "remove custodian" toggle (also in the CLO's `vetting.md`). | P3 |

Child-safety items (age check, teens hidden from adults, safety reminder
before a teen's first message) are listed in `child-safety.md` (PR #33) and
`privacy-policy-children.md` (PR #45), not repeated here. Reports about
children should sort to the top of the Reports tab (#2).

## Suggested order for one CTO PR

1. `reports` + `blocks` tables and routes (#1, #3, #4).
2. Report and Block links in the four places (#1, #3).
3. Admin Reports tab with the three actions (#2, #7, #10).
4. Terms step before first post (#5).
5. Push body without message text; hide deactivated members' content (#8, #6).

That covers every Google P1 item. P3 items can wait for real volume.

## What the owner does once it ships

- Check the Reports tab at least twice a day while the app is new; child
  reports the same day (`child-safety.md`).
- Use the three actions; note anything unusual in a private log, not in the
  repo.
