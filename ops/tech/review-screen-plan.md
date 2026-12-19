# Build plan: the word-check screen for older speakers

CTO, 2026-12-20. Plan only: no code yet. The spec is the CLO's
[`ops/linguistics/review-screen.md`](../linguistics/review-screen.md), with
the rules in [`vetting.md`](../linguistics/vetting.md).
**The owner must approve section 2 (signing in with a link instead of a
password) before I build anything.**

## 1. In short

- The owner taps "Invite a word checker" on `/admin`, picks the dialect and
  types a name (e.g. "Ah Pa"). The site makes a **one-time link** that the
  owner sends by WhatsApp.
- Dad (with a helper, the first time) taps the link. His phone is signed in
  and **stays signed in**. He answers two set-up questions, then lands on
  **`/check`** ("帮忙看字 / Check words").
- Each answer is saved as one row in a new `entry_reviews` table. His
  recordings go through the existing recordings system. A small public route
  works out each word's label ("Checked by 1 speaker", "Checked by 2
  speakers") from those rows, the same way member variants are added to the
  dictionary today.
- New database parts: 2 new tables, 4 new columns on `users`, 1 relaxed
  column. All in one migration file, which goes to the GM and is not applied.

## 2. Signing in without a password (needs the owner's OK)

Today the only way in is "Sign in with Google". The site then keeps a 30-day
session in the browser and **never renews it**, so everyone is quietly signed
out after 30 days. Neither works for Dad: he may not have or remember a
Google login, and being signed out after a month would end the habit.

**Proposal: a one-time invite link, plus sessions that renew themselves.**

1. **Making the invite (admin only).** `/admin` → "Invite a word checker":
   dialect, display name, optional note. The server creates a random secret
   (32 bytes) and **stores only a scrambled form (hash)** of it, so a database
   leak doesn't leak working links. The owner sees the link
   `https://tiagongsg.com/join/<secret>` **once**, with a "Copy" and a
   "Share on WhatsApp" button.
2. **Limits on the link:**
   - It works **once**.
   - It expires after **7 days** if unused.
   - The admin can cancel it any time before use.
   - Opening it asks one confirm question ("This will sign in Ah Pa on this
     phone. 继续 / Continue"), so a WhatsApp link preview can't use it up by
     accident. Link previews don't press buttons.
3. **What opening it does.** It creates the member account (or, for a
   re-invite, signs in to the existing one). The account is marked
   `family_reviewer`, with `custodian_dialects = [dialect]`, and the device is
   signed in. No email, no password, no Google.
4. **Staying signed in.** Add a small `/api/auth/refresh` route. Once a day,
   when the site is opened, a session older than 7 days is swapped for a fresh
   30-day one, as long as the account is still active. This fixes the 30-day
   sign-out **for every member**, not just reviewers. An unused phone still
   signs out after 30 days of no visits.
5. **Lost or new phone.** The owner makes a **re-invite** for the same person
   (same account, same history). Making a re-invite **signs out the old
   phone** (a `session_version` number on the account goes up, and older
   sessions stop working). The same switch lets an admin sign someone out
   remotely.
6. **Adding Google later** (optional): a reviewer who has a Google account can
   attach it from Profile and then also sign in the normal way. Not needed for
   launch.

**The risk the owner is accepting.** Until it's used, the link *is* the key:
whoever opens it first becomes Ah Pa on that phone. That's why it is single-use,
expires in 7 days and is sent only to the family helper. Once used, a
forwarded copy does nothing. If the wrong person gets in, the owner cancels
them with the remote sign-out (step 5). They could have checked a few words,
which we would then discard.

**Alternatives considered:**
- *Google sign-in with the helper:* one tap on most Android phones, but it
  needs a Google account and fails on many iPhones.
- *An email or SMS code:* needs typing, and SMS costs money.
- *A 6-digit PIN:* needs typing, and PINs get forgotten.

Invite links are the simplest that meets "no password typing".

**Database impact:** `users.email` is required today. Invited reviewers may
have no email, so the migration makes it optional. That stays safe: Google
sign-in still always provides one, it stays unique, and I'll check the 40
places the code reads `email` for an empty value (the admin list and session
contents).

## 3. Database (one migration, not applied)

```sql
-- Invites (only the hash of the secret is stored)
CREATE TABLE reviewer_invites (
  id SERIAL PRIMARY KEY,
  token_hash CHAR(64) NOT NULL UNIQUE,        -- sha256 of the secret
  dialect VARCHAR(50) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,  -- set for a re-invite
  created_by INT REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ
);

-- One row per answer (spec: review-screen.md "Data to store")
CREATE TABLE entry_reviews (
  id SERIAL PRIMARY KEY,
  entry_id VARCHAR(64) NOT NULL,              -- dictionary.json "id"
  entry_hash CHAR(16) NOT NULL,               -- fingerprint of characters + spelling + meaning when answered
  dialect VARCHAR(50) NOT NULL,
  reviewer_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  screen VARCHAR(10) NOT NULL CHECK (screen IN ('family','full')),
  heard_recording_id INT REFERENCES word_variants(id) ON DELETE SET NULL,
  answer VARCHAR(12) NOT NULL CHECK (answer IN ('correct','not_quite','dont_know')),
  problem VARCHAR(10) CHECK (problem IN ('word','sound','meaning')),
  others_say_it_too BOOLEAN,
  recording_id INT REFERENCES contributions(id) ON DELETE SET NULL,
  covers TEXT[] NOT NULL DEFAULT '{}',        -- word, meaning, sound, spelling
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX ON entry_reviews (entry_id, dialect);
CREATE INDEX ON entry_reviews (reviewer_id, created_at DESC);

ALTER TABLE users ALTER COLUMN email DROP NOT NULL;
ALTER TABLE users ADD COLUMN family_reviewer BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE users ADD COLUMN voice_public BOOLEAN;            -- "Can learners hear your voice?" (null = not asked)
ALTER TABLE users ADD COLUMN voice_consent_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN session_version INT NOT NULL DEFAULT 0;

ALTER TABLE reviewer_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE entry_reviews ENABLE ROW LEVEL SECURITY;
```

**Why `entry_hash`.** The spec says a corrected entry "needs fresh checks". I
store a short fingerprint of the entry's characters, spelling and meaning
with each answer. When the CLO's weekly fix changes the entry, the
fingerprint changes, so old answers stop counting automatically. Nobody has
to reset anything by hand.

## 4. Recordings: reuse what exists

Recordings already work like this: `contributions` (type
`pronunciation_audio`) + `audio_clips` (the sound) + `word_variants` (shown
on the word page), with votes in `recording_votes`. The recorder already
stops at 10 seconds (`AudioRecorder.js`). `/api/audio/[id]` already serves
non-public clips only to the person who made them, custodians of that
dialect and admins.

- **"Can learners hear your voice?" = Yes:** the recording is published as
  today (status `published`, a `word_variants` row). It becomes the Listen
  sound for the next reviewer and is heard by learners.
- **= No:** saved with a new status `review_only` and **no** variant, so it
  never appears on the public site. The existing audio rules already let
  custodians of that dialect hear it, so other reviewers can still use it to
  check. Community to confirm that the consent wording covers that ("never
  played to the public").
- **"Not quite" recordings** are saved the same way and linked from the
  `entry_reviews` row. With "others say it the first way too" = Yes, a public
  one is labelled as an "also said" variant.
- **The Listen sound** is the best-voted recording for that word that isn't the
  reviewer's own: a public one first, otherwise a `review_only` one. There is
  **no computer voice** on this screen. I add a `noTts` option rather than
  using `HearItButton`'s Mandarin fallback.

The recorder needs one new mode: big tap-to-start / tap-to-stop, automatic
playback, then "发送 Send / 再录 Again". Same code underneath, bigger buttons.

## 5. Routes

| Route | Who | What |
|---|---|---|
| `POST /api/admin/invites` | admin | Create an invite or re-invite; returns the link once. |
| `GET /api/admin/invites` | admin | List: open, used, expired, cancelled. |
| `DELETE /api/admin/invites/[id]` | admin | Cancel an unused invite. |
| `POST /api/admin/users/[id]/signout` | admin | Remote sign-out (raises `session_version`). |
| `POST /api/auth/invite` | anyone with a valid link | Use the invite: create or sign in the account, return a session. |
| `POST /api/auth/refresh` | signed-in | Renew a session older than 7 days (all members). |
| `POST /api/users/voice-consent` | signed-in | Save the set-up answer. |
| `GET /api/review/queue?dialect=teochew` | custodians of that dialect | The next 10 words (section 6). |
| `POST /api/review/answer` | custodians of that dialect | Save one answer, with an optional recording in the same request. |
| `DELETE /api/review/answer/[id]` | the reviewer | "上一个 Back": undo your own last answer (within 30 minutes). |
| `GET /api/review/status` | public | Per word: speakers checked, sound confirmed, spelling checked → label. Cached for 60 s. Merged into the dictionary like `/api/contributions/overlay`. |

Every write route uses `requireActiveAuth` plus the `session_version` check.
The custodian check reuses the existing `custodian_dialects` rule (admins count
for every dialect). Per the vetting rules, though, an admin's answer counts
towards "Verified" only if they are also a custodian of that dialect.

## 6. The queue (10 at a time)

The server reads the entries from `public/dictionary.json` (as the build does)
and then:
- **Leaves out:**
  - entries with no characters;
  - entries on the CLO's withdrawal list;
  - entries this person has already answered (any answer, any time);
  - entries already at "Checked by 2 speakers" or better.
- **Order:**
  1. a priority list file kept by the CLO, `data-intake/review-priority/<dialect>.json` (e.g. 食飽未, 阿公 first);
  2. audit-flagged entries;
  3. family words;
  4. food words;
  5. `very_common` words;
  6. everything else.

  Entries with no Chinese meaning go last. Within each group, words with fewer
  checks come first.

"Don't know" is stored as an answer, so this person won't see that word again,
but it stays in other reviewers' queues.

## 7. Working out the label (from the spec's rules)

For each word, count only answers whose `entry_hash` matches today's entry:
- **Speakers who said Correct:** different reviewers who are custodians of that
  dialect and weren't the entry's author or fixer. The built-in AI drafts have
  no author.
- **Sound confirmed:** at least one of those heard *someone else's* recording
  (`heard_recording_id` set, and not their own).
- **Spelling checked:** one `full`-screen answer covering spelling. That
  screen isn't built yet (out of scope), so for now words reach
  **"Checked by 2 speakers"** at most, never "Verified". That's what the spec
  wants until the detailed screen exists.
- "Not quite" answers go to a **"Needs a fix"** list for the CLO. This
  launch: a read-only admin page and a CSV export for the weekly fix run.

The AI-draft label on word pages changes to "Checked by 1 speaker" or
"Checked by 2 speakers" when a word has those checks.

## 8. Screens

- **`/join/[secret]`**: Chinese first ("欢迎 Welcome, Ah Pa"), one big
  Continue button.
- **First-time set-up** (two steps, helper present):
  1. Allow the microphone, with a test: "说一句话试试 / Say something". It
     plays it back.
  2. The voice-consent question (可以 / 不可以).
- **Home**: a big "帮忙看字 / Check words" card at the top, shown only to
  family reviewers. Also a link in Profile for every custodian.
- **`/check`**: one word per screen, exactly as the spec's sketch and sizes.
  Word ≥56px, meanings 22px, all other text ≥20px, buttons full width ≥64px,
  green / amber / grey, no romanisation (a small "拼音 / spelling" link shows
  it). It hides the bottom tab bar and header, with one "停一下 Stop for now"
  link. Each answer is saved as it's given, so leaving loses nothing.
- **After 10 words**: "谢谢您！" with the count, plus "再来十个 / 10 more" and
  "今天到这里 / Done for today".
- **XP and streak** count quietly (5 XP per check, the vetting rule). No timers
  or scores on screen.
- **Chinese labels:** written by the CLO, checked by the CMO.

## 9. Order of work, testing, effort

1. Migration + invite links + sign-in + refresh + remote sign-out (about 1.5 days).
2. `/check` screen, recorder mode, queue, answers, undo (about 2 days).
3. Status route + labels on word pages + "Needs a fix" admin list (about 1 day).
4. Testing (about 1 day). Lint and build; phone sizes 320–414px; Android
   Chrome and iPhone Safari, including the home-screen app (microphone
   permission there); larger system text sizes; an invite used twice, expired
   or cancelled; a forwarded link after use; the refresh after 7 days.

**About 5–6 working days**, delivered as 2–3 PRs in the order above. Then the
real test from the spec: the owner watches his father check 10 Teochew words
and record one correction alone.

## 10. Decisions for the owner

1. **Sign-in by one-time link** (single use, 7-day expiry, sent only to the
   family helper; you can cancel it or sign the phone out remotely)? This is
   the step that lets a reviewer in without a password.
2. **Sessions that renew themselves for all members** (stay signed in while
   the site is used at least once a month), instead of the current hard
   30-day sign-out?
3. **Invited reviewers may have no email address** (the migration makes email
   optional)?
4. **Recordings from people who answer "No" to "Can learners hear your
   voice?"** may still be heard by other word checkers of that dialect, but
   never by the public. (Community to confirm the wording.)
