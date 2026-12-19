# Custodian onboarding guide

Owner: Community. Status: draft. Written for the custodian to read (plain
words, can be printed or sent as a PDF); notes for the team are in the boxed
sections marked **Team note**. Based on the site's code as of 2026-12-19.

---

## Welcome, custodian (守护人)

Thank you for helping keep your dialect alive. You are one of a small group of
native speakers who look after the words on tiagongSG for your dialect.

### What a custodian does

Most words on tiagongSG were first written with the help of a computer (AI).
They show a small **"AI draft"** label, because the meaning, spelling or
tones may be wrong. Your job is to **be the native speaker who checks**.

In practice that means four things, in any order:

1. **Check new words members add.** When someone adds a word that isn't in the
   dictionary yet, it waits for you. You say yes (it goes live) or no (with a
   short note to the person).
2. **Check problems members report.** When someone taps **Flag issue** on a
   word, the report comes to you. If the problem is real, accept it and then
   fix the word (see below).
3. **Fix and add.** Suggest a better meaning or spelling, add an example
   sentence, or **record how the word is said**. Your recording is often the
   most valuable thing you can give.
4. **Remove what shouldn't be there.** Recordings, examples and corrections
   from members go up straight away and other members vote on them. If
   something is wrong, rude or not your dialect, you can **Remove** it.

You only see work for the dialect(s) you were approved for.

### How much time

- **About one hour a week** is plenty. Ten minutes at a time is fine.
- There is no deadline and no minimum. If you're busy for a month, nothing
  breaks.
- On your phone, anywhere.

### How to do it on the site

**Becoming a custodian**

1. Sign in on tiagongsg.com (with Google).
2. Go to **Contribute** (bottom bar on phones), scroll to **Become a Language
   Custodian**.
3. Tick your dialect(s). Write a line about your background (e.g. "Teochew is
   my mother tongue; I grew up in Hougang"). Credentials and your clan
   association are optional.
4. Tap apply. The owner reviews it, usually within a few days. When approved,
   you'll see the **Custodian** badge on your profile.

**Your review queue** (tiagongsg.com/custodian)

- The page shows how many items are waiting for your dialect.
- Each card shows the word or the problem reported, and what the dictionary
  currently says.
- Tap **Accept** or **Reject**. If you reject, add a kind note ("This is the
  Hokkien word, not Teochew") so the person learns something.
- "All caught up" means nothing is waiting. Come back later.

**Fixing a word**

1. Open the word in the **Dictionary**.
2. Under **Community-sourced — add your version**, tap **Add a
   pronunciation** to record (up to about 10 seconds), **Add an example**, or
   **Add your interpretation** (a better meaning). On "AI draft" words there
   is also **Suggest a correction** (spelling, romanisation, meaning or usage).
3. It publishes straight away under your name.

**Removing a member's contribution**

1. Open the word in the **Dictionary**.
2. Under the recordings / meanings / examples, tap **Remove** on the one
   that's wrong. (Only custodians of that dialect see this button.)
3. You can also delete unkind comments under a word.

**Voting**

- Tap thumbs-up on recordings and meanings that are right. Members earn
  points when their work is upvoted, so your vote means a lot.

### Good practice

- **When unsure, leave it.** Another custodian can decide. Don't accept a word
  you don't know.
- **Singapore usage counts.** If the word is how people say it here, it's
  right, even if it differs from the dialect in China. Note it in the usage
  field.
- **Be kind in notes.** Many members are learners or grandchildren trying
  for the first time.
- **Recordings:** quiet room, phone 20 cm from your mouth, say the word once
  clearly, then once in a short sentence if you like.
- **Spelling of sounds (romanisation):** follow the system shown on the site
  for your dialect. If you think it's wrong, tell us rather than changing
  many words; the Chief Linguistic Officer sets the rules.

### Recognition

What you get today:

- **Custodian badge** (🏮 lantern pin) on your public profile.
- **Your name on everything you add:** recordings, examples and corrections
  show "Contributed by [your name]".
- **Contributor ranks** from points for your own contributions: Sound
  Collector 拾音人 → Keeper of Words 守字人 → Village Voice 乡音使者 → Living
  Archive 活字典. A recording earns 10 points at once and 30 more when
  upvoted.
- A place on the **community leaderboard**.

What we plan (not built yet, see Team note):

- **"Checked by [name]"** on every word you verify, and the "AI draft" label
  removed.
- A **custodians page** listing every custodian and their clan association
  (with permission).
- A yearly **thank-you certificate** and invitation to a custodians' tea.

### Your privacy

- Only your display name appears publicly. You can use a nickname.
- Your recordings are public on the site so learners can hear them. You can
  ask us to remove any of your recordings at any time.
- See the community guidelines (`guidelines.md`) for how recordings are used.

---

> **Team note: gaps between this guide and the code (for the GM to route)**
>
> 1. **No "verify" action exists.** An AI-draft entry stops showing the label
>    only when `words.verified_by` is set (`src/components/ui.js`
>    `isDraftEntry`), and nothing in the site sets it: only the import
>    scripts write it (as null). So custodians **cannot clear the "AI
>    draft" label today**. Needs: a CTO "Mark as checked ✓" button for
>    custodians of that dialect on each draft entry (records who and when),
>    plus the CLO's vetting rules (`roadmap.md`: "Write the vetting workflow")
>    deciding whether one custodian is enough. Until then, the guide's
>    "checking" means correcting, recording and flagging.
> 2. **Accepting a flag doesn't change the word.** In
>    `src/app/api/contributions/[id]/review/route.js`, accepting an
>    `error_flag` marks it accepted and pays the reporter 10 points; the
>    custodian must then fix the entry separately. The guide says so; a "fix
>    now" link from the queue card would help.
> 3. **Custodians earn nothing for reviewing.** Reviews award points only to
>    the submitter. Suggest a small "reviewed" count on the custodian's
>    profile (not points, to avoid rush-approving).
> 4. **The review note is only saved on reject**
>    (`SubmissionReviewCard.js`), which matches the guide.
> 5. Approval is in `/admin` → applications (owner only); approving sets
>    `users.custodian_dialects`.
> 6. "Checked by" credit and a custodians page are needed before
>    `partners.md`'s first-contact letter promises them.

## Onboarding steps (team checklist per new custodian)

1. Owner: first contact via a partner organisation (`partners.md`), or an
   application arrives on the site.
2. Owner: approve in `/admin` within 3 days; reply with this guide (PDF or
   link) and a welcome message in the custodian's dialect if possible.
3. Optional 15-minute call or visit to walk through the queue on their phone.
4. After 2 weeks: a thank-you message with what they've done ("You checked 14
   words and recorded 9").
5. Every quarter: ask what's annoying or slow; send notes to the GM.
