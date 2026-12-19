# Community guidelines (draft)

Owner: Community. Status: draft for the owner to approve, then for the CTO to
put on a page (e.g. `/guidelines`, linked from the footer, the comment box
and the recorder). The member-facing text is the first section, one page.
Team notes on moderation tools follow it.

---

## tiagongSG community guidelines

tiagongSG is a place for grandparents, parents and grandchildren to keep our
dialects alive together. Please help keep it warm and safe.

**1. Be kind, especially to elders and learners.**
Everyone here is learning something. Correct gently. No insults, mocking of
accents, or arguments about which dialect is "better".

**2. Keep comments about the words.**
Comments under a word are for meanings, memories, how your family says it.
No adverts, politics, religion debates, or links to sell things.
(Comments are 3 to 500 characters; you can post one every 10 seconds.)

**3. Messages are private, but not secret from the rules.**
You can only message someone after they accept your connection request.
Don't send anything you wouldn't say in front of their family. Never ask for
money, bank details, NRIC numbers or passwords. If someone makes you
uncomfortable, **remove the connection**: they can no longer message you.

**4. Meeting a teacher (Sin Seh) or a learner?**
Meet first in a public place (a hawker centre, library or community centre),
tell a family member where you're going, and agree on any fees between
yourselves. tiagongSG doesn't handle payments and isn't part of any
arrangement you make.

**5. Record only voices that agree to be recorded.**
- Your own voice: go ahead.
- Someone else (your grandmother, an uncle at the clan association): **ask
  first**, and tell them in words they understand: "This will be on the
  internet so learners everywhere can hear how you say it. It will show my
  name, not yours. We can take it down whenever you want."
  Only record if they say yes.
- **Children under 18:** only with a parent's permission. Don't say their
  full name or school in the recording.
- No background voices of strangers, no music, no TV.
- Every recording is public and can be heard by anyone using the site.
  You (or the person you recorded) can ask for it to be removed at any time.

**6. Add what's true.**
Add words, meanings and recordings you know from real life. Don't copy from
books or other websites without permission, and don't make things up.
Custodians (native-speaker reviewers) may remove anything that's wrong.

**7. Children and young people.**
You should be 13 or older to make an account. If you're under 18, ask a
parent before messaging anyone or meeting anyone from the site.

**8. Your details stay yours.**
Don't post phone numbers, addresses or other people's personal details in
comments. Use the app's messages instead.

### How to report a problem

- **A wrong word, meaning or recording:** open the word, tap **Flag issue**.
  A custodian for that dialect will look at it.
- **An unkind comment, a worrying message, or a person:** contact us at
  [support channel: owner to decide] with the person's name and what happened.
  A screenshot helps.
- **Danger right now** (threats, someone at risk): call the police on 999
  first, then tell us.

### What happens next

- We aim to reply **within 3 days**; serious reports (threats, scams,
  anything involving a child) **the same day**.
- Depending on what happened: we remove the content, send a reminder of these
  guidelines, or **close the account**. Threats, scams, harassment and
  anything sexual involving a minor mean the account is closed straight away,
  and we may tell the police.
- We tell the person who reported us what we did (without private details).
- If your content was removed and you think it was a mistake, reply to us and
  someone other than the original reviewer will look again.

---

## Team notes: moderation tools today (from the code, 2026-12-19)

| Need | Tool today | Where |
|---|---|---|
| Wrong word / recording | **Flag issue** → custodian queue at `/custodian` | `ContributionModal.js`, `api/contributions` (`error_flag`) |
| Bad recording, example, meaning or correction | Custodian or admin taps **Remove** on the entry | `VariantChips.js`, `api/variants/[id]` DELETE |
| Community quality signal | Up/down votes on every contribution | `api/recordings/vote` |
| Bad comment | Author, custodian of that dialect, or admin can **Delete** (soft delete) | `WordComments.js`, `api/comments/[id]` DELETE |
| Comment spam | 3–500 characters; 1 comment per 10 seconds | `api/comments` |
| Message spam | Max 1,000 characters; 200 messages an hour; only between accepted connections | `api/messages` |
| Unwanted contact | Decline a request; either side can **remove** a connection | `api/connections/[id]` |
| Recording spam | 20 an hour, 100 a day; ~10 seconds max | `contribRules.js`, `api/contributions` |
| Bad actor | Admin can **deactivate** an account (blocks all posting) | `/admin`, `api/admin/users/[id]` |

**Gaps** (ask the GM to route to the CTO; none block the closed test, but 1–3
should exist before the public Play launch):

1. **No "Report" button** on comments, messages or profiles. Reports can only
   come by the support channel. Needed: a report button that lands in the
   admin page with the reported item attached.
2. **No block.** Removing a connection stops messages, but the person can send
   a new connection request. Needed: block = no requests, no messages.
3. **No consent prompt on the recorder.** Add one line under the record
   button: "Only record people who agreed. Recordings are public." with a
   link to rule 5. Google Play's data-safety form will also ask about audio.
4. **No guidelines, privacy or terms page.** The CTO's Phase 2 already plans
   a privacy policy page; this page should ship with it.
5. **No age check.** Age is an optional profile field. Decide (owner) whether
   sign-up asks "Are you 13 or older?"; this also affects the Play Store
   target-audience answers.
6. **Admins can't see messages.** Good for privacy; it means a message report
   relies on the reporter's screenshot. Say so in the privacy policy.

**Support channel:** the owner needs to pick one (a dedicated email address
or a form). Don't use a personal number. Once chosen, it replaces the
placeholder above and goes in the CTO's footer and the Play listing.
