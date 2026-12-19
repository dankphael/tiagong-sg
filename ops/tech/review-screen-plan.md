# Build plan: the word-check screen

CTO, 2026-12-20 (revised the same day after the owner's correction). Plan
only: no code until the owner approves. The spec is the CLO's
[`ops/linguistics/review-screen.md`](../linguistics/review-screen.md), with
the rules in [`vetting.md`](../linguistics/vetting.md).

**What changed in this revision.** The owner's relatives won't be early
reviewers. He will bring in people he knows only once the app is fully
working and easy to use. So this plan no longer has invite links,
passwordless sign-in, optional email or remote sign-out. The screen is for
**signed-in members using the normal Google sign-in**. It is still built so
an older speaker can use it on a phone: big text, three buttons, record
instead of type, and real recordings only. Keeping people signed in while
they use the site is now a separate small proposal (section 9).

## 1. In short

- Any signed-in member can open **`/check`** ("帮忙看字 / Check words"),
  choose a dialect they speak, and check 10 words at a time.
- Each answer is saved as one row in a new `entry_reviews` table.
- Recordings go through the existing recordings system, with one new
  "review only" status for people who don't want their voice public.
- A small public route works out each word's label ("Checked by 1 speaker",
  "Checked by 2 speakers") from those rows. It is added to the dictionary the
  same way member variants are today.
- New database parts: 1 new table and 2 new columns on `users`, in one
  migration that goes to the GM and is not applied.

## 2. Who can check, and whose checks count

- **Anyone signed in (13+, after the age screen in PR #65)** can use the
  screen.
- **Only custodians of that dialect count toward the labels.** The owner
  decided that "Verified" means two custodians. Admins count only if they are
  also custodians of that dialect.
- Answers from other members are kept and used, but don't move a label:
  - they raise a word in the custodians' queue (for example, 2 members say
    "Not quite");
  - they give us recordings;
  - a member who checks often is a natural person to invite as a custodian
    (Community's process).
- **Owner decision 1** asks whether that's right, or whether members' checks
  should count too.
- **Under 18:** the screen works, but their recordings are always kept review
  only, never public (Community's child-safety rules).

## 3. Database (one migration, not applied)

```sql
-- One row per answer (spec: review-screen.md "Data to store")
CREATE TABLE entry_reviews (
  id SERIAL PRIMARY KEY,
  entry_id VARCHAR(64) NOT NULL,              -- dictionary.json "id"
  entry_hash CHAR(16) NOT NULL,               -- fingerprint of characters + spelling + meaning when answered
  dialect VARCHAR(50) NOT NULL,
  reviewer_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  screen VARCHAR(10) NOT NULL CHECK (screen IN ('family','full')),
  counted BOOLEAN NOT NULL,                   -- reviewer was a custodian of this dialect when answering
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
ALTER TABLE entry_reviews ENABLE ROW LEVEL SECURITY;

ALTER TABLE users ADD COLUMN voice_public BOOLEAN;           -- "Can learners hear your voice?" (null = not asked yet)
ALTER TABLE users ADD COLUMN voice_consent_at TIMESTAMPTZ;
```

**Why `entry_hash`.** The spec says a corrected entry "needs fresh checks".
Each answer stores a short fingerprint of the entry's characters, spelling
and meaning. When the CLO's weekly fix changes the entry, the fingerprint
changes, so old answers stop counting. Nobody has to reset anything by hand.

**Why `counted`.** It records whether the person was a custodian of that
dialect at the time. A later change to custodian status doesn't rewrite
history.

## 4. Recordings: reuse what exists

Recordings already work like this: `contributions` (type
`pronunciation_audio`) + `audio_clips` (the sound) + `word_variants` (shown
on the word page), with votes in `recording_votes`. The recorder already
stops at 10 seconds (`AudioRecorder.js`). `/api/audio/[id]` already serves
non-public clips only to the person who made them, custodians of that
dialect and admins.

- **First time on `/check`:** two questions:
  1. "Allow the microphone". A test recording ("说一句话试试 / Say
     something") plays back.
  2. "可以让其他学习的人听到您的声音吗？ / Can learners hear your voice?"
     (可以 Yes / 不可以 No), saved in `voice_public`. It can be changed in
     Profile.
- **Yes (18+):** published as today (a `word_variants` row). It becomes the
  Listen sound for the next checker and is heard by learners.
- **No, or under 18:** saved with a new status **`review_only`** and no
  variant, so it never appears on the public site. The existing audio rules
  let custodians of that dialect hear it, so it can still serve as the Listen
  sound for custodians checking that word.
- **"Not quite" recordings** are saved the same way and linked from the
  `entry_reviews` row. If the checker says others say it the first way too,
  a public recording is labelled as an "also said" variant.
- **The Listen sound** is the best-voted recording for that word that isn't
  the checker's own. A non-custodian hears only public recordings. There is
  **no computer voice** on this screen: I add a `noTts` option rather than
  using `HearItButton`'s Mandarin fallback.

The recorder needs one new mode: big tap-to-start / tap-to-stop, plays back
automatically, then "发送 Send / 再录 Again". The code underneath is the same.

## 5. Routes

| Route | Who | What |
|---|---|---|
| `POST /api/users/voice-consent` | signed-in | Save the set-up answer. |
| `GET /api/review/queue?dialect=teochew` | signed-in | The next 10 words (section 6). |
| `POST /api/review/answer` | signed-in | Save one answer, with an optional recording in the same request. Sets `counted` from the reviewer's custodian dialects. |
| `DELETE /api/review/answer/[id]` | the reviewer | "上一个 Back": undo their own last answer (within 30 minutes). |
| `GET /api/review/status` | public | Per word: counted speakers, sound confirmed, spelling checked → label. Cached for 60 s. Added to the dictionary like `/api/contributions/overlay`. |
| `GET /api/admin/review/fixes` | admin | The "Needs a fix" list and a CSV export for the CLO's weekly fix run. |

Every write uses `requireActiveAuth`. There is a rate limit of 200 answers a
day per member, using the existing `assertUnderLimit`.

## 6. The queue (10 at a time)

The server reads entries from `public/dictionary.json`, then:
- **Leaves out:**
  - entries with no characters;
  - entries on the CLO's withdrawal list;
  - entries this person has already answered (any answer);
  - entries already at "Checked by 2 speakers" or better.
- **Orders:**
  1. a priority list kept by the CLO, `data-intake/review-priority/<dialect>.json` (e.g. 食飽未, 阿公);
  2. audit-flagged entries;
  3. family words;
  4. food words;
  5. `very_common` words;
  6. everything else.
- Entries with no Chinese meaning go last.
- Within each group, fewer counted checks come first.
- The dialect chooser lists the member's own dialects first.

## 7. Working out the label (from the spec's rules)

For each word, count only `counted` answers whose `entry_hash` matches the
entry as it is today:
- **Speakers who said Correct:** different custodians of that dialect who
  weren't the entry's author or fixer. Built-in AI drafts have no author.
- **Sound confirmed:** at least one of them heard *someone else's*
  recording.
- **Spelling checked:** one `full`-screen answer that covers spelling. That
  detailed screen isn't built yet (out of scope), so words reach **"Checked by
  2 speakers"** at most until it is. That's what the spec intends.
- **"Not quite"** answers (counted or not) go to the "Needs a fix" list for
  the CLO.

On word pages, the AI-draft label changes to "Checked by 1 speaker" or
"Checked by 2 speakers".

## 8. Screens

- **`/check`:** one word per screen, exactly as the spec's sketch.
  - Sizes: the word at least 56px, meanings 22px, all other text at least
    20px, buttons full width and at least 64px tall.
  - Colours: green / amber / grey.
  - No romanisation; a small "拼音 / spelling" link shows it.
  - The bottom tab bar and header are hidden, with one "停一下 Stop for now"
    link.
  - Each answer is saved as it's given, so leaving loses nothing.
- **After 10:** "谢谢您！" with the count, plus "再来十个 / 10 more" and
  "今天到这里 / Done for today".
- **Ways in:**
  - a "帮忙看字 / Check words" card on Contribute and in Profile;
  - for custodians, also a card at the top of the home page.
- **XP and streak** count quietly (5 XP per check, the vetting rule). No
  timers or scores are shown on the screen.
- **Chinese labels:** written by the CLO, checked by the CMO.

## 9. Separate small proposal: stay signed in while active

Today every member is signed out exactly 30 days after signing in, even if
they use the site every day. Their session is never renewed. That will
frustrate older members most.

Proposal: a small `/api/auth/refresh` route. Once a day, when the site is
opened, a session older than 7 days is swapped for a fresh 30-day one, as
long as the account is still active. A phone left unused still signs out
after 30 days. About half a day of work, as its own PR, and independent of
the check screen. **Owner decision 4.**

## 10. Order of work, testing, effort

1. Migration, queue, answer and undo routes, voice consent (about 1.5 days).
2. `/check` screen and the big recorder mode (about 1.5 days).
3. Status route, labels on word pages, and the "Needs a fix" admin list
   (about 1 day).
4. Testing (about 1 day):
   - lint and build;
   - phone sizes 320–414px;
   - Android Chrome and iPhone Safari, including the home-screen app (the
     microphone permission there);
   - large system text sizes;
   - a non-custodian's answers don't move labels;
   - an entry edited after checks needs fresh checks.

About **5 working days**, delivered as 2–3 PRs. The spec's "done when" test
can wait until the owner brings people in. Until then, the CTO and GM run it
with a test account at phone size.

## 11. Decisions for the owner

1. **Who counts:** any signed-in member can check words, but only
   **custodians** of that dialect move the "Checked by…" label. Other
   members' answers flag words for custodians and supply recordings. Or
   should members' checks count too?
2. **"Can learners hear your voice?" = No** (and all recordings by under-18s):
   kept review-only. Custodians of that dialect can hear them when checking;
   the public never can. (Community to confirm the wording.)
3. **Approve the plan and the migration** (1 table, 2 columns) so the build
   can start.
4. **Separate:** stay signed in while active (section 9).
