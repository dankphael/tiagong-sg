# Learning games: Word of the day, listening quiz, family phrase challenge

CLO, 2026-12-20. These are specs for the CTO and the Engineer. The CLO writes
the content and the rules; they build them.

**Order by effort:**
1. Word of the day (smallest, being built now)
2. Family phrase challenge
3. Listening quiz (needs enough recordings first)

**Rules that apply to all three:**
- **No computer voice for dialect words.** Browsers read Teochew, Hokkien,
  Hakka and Hainanese in Mandarin. Only real member recordings are played.
- **Everything AI-drafted keeps its "AI draft" label.**
- **Recordings follow Community's consent and child-safety rules**
  (`ops/community/guidelines.md`, `child-safety.md`).

---

## 1. Word of the day

**How it teaches:** one word a day, the same for everyone, with the five
dialects taking turns. Short daily exposure that's easy to share ("Ah Ma, how do
you say this?"). Every day it also asks speakers to record the word.

**Selection rules** (the CLO applies them through `scripts/word_of_day.py`, which
writes `public/word-of-the-day.json`):
- **Only pleasant, everyday words with a photo** (owner, 28 Dec 2026). Never a
  negative or sensitive one (hate, angry, afraid, alcohol, knives and so on).
  The allowed meanings are in `src/data/everydayWords.json`; the photos are in
  `src/data/wordPictures.json`. The site checks this again when it shows the
  word, and `scripts/test-word-of-day.mjs` checks it before every build.
- **An entry qualifies only if all of these hold:**
  - the audit (`scripts/audit_dictionary.py`) finds no content problem with it;
  - it has characters, a romanisation, an English meaning and at least one
    example;
  - it isn't vulgar;
  - its frequency is `very_common` or `common`.
- **Order:** the dialects take turns, in a fixed pseudo-random order, with no
  photo twice within 20 days.
- **Today's word,** using the date in Singapore time:
  - If `dated[today]` exists, show that word. This is for festivals: the CLO
    adds dates in line with the CMO calendar. It must keep the photo rule too.
  - Otherwise show `order[days since start % length]`.
  - If that word may no longer be shown, take one from half the list away.
- **Counts now:** 120 days before a word repeats.
- **The CLO re-runs the script** after every import, fix, withdrawal or new
  photo.

**What it shows:**
- the characters, large;
- the romanisation, the meaning and the first example;
- the AI-draft label;
- Listen, only if a member recording exists;
- otherwise "Know how to say it? Record it".

Show simplified characters only when they are the same word (the same number of
characters). Many entries still store a Mandarin word in that field; see the
audit.

**Data:** `public/word-of-the-day.json` plus the dictionary and recordings.
Nothing new in the database.

**Smallest first version:**
- A card on the home screen with the day's word.
- No push notification yet. The evening streak reminder can mention it later.

**Next versions:**
- "I said it to someone today" tick, which counts for the streak.
- A share card the CMO can use.

---

## 2. Family phrase challenge (grandparent + grandchild)

**How it teaches:**
- The grandchild learns the phrase **from their own grandparent's mouth**: the
  family's real pronunciation, which no dictionary can give.
- They say it back, and the grandparent tells them whether it was right.
- It's speaking practice with the most motivating teacher there is. And the
  grandparent's voice is saved for the family and, with consent, for the
  dictionary.

**Who holds the phone** (decided 2026-12-20): children under 13 have no
account, so the challenge always runs on a **signed-in account of someone 13
or over**: a teenage grandchild, or a parent playing with a younger child. The
grandparent needs no account.

A younger grandchild can still take part (listen, say it back, get the
grandparent's rating), but:
- nothing is saved as theirs;
- **no recording of a child under 13 is kept**. The say-it-back recording in
  step 4 plays back once and is then discarded, never uploaded.
- At step 4 the app asks "Who is saying it back? Me / A child under 13". If
  the answer is "A child under 13", that rule applies.

**Flow** (the account holder holds the phone):
1. **This week's phrase** shows large, in characters, with the meaning in
   Chinese and English. Example: 食飽未 / 吃饱了吗？ / "Have you eaten?". The
   grandchild picks the dialect their grandparent speaks.
2. **"请您说一遍 / Please say it"**, in big text for the grandparent. The
   grandchild taps Record; it stops at 10 seconds and plays back.
3. **Consent**, asked of the grandparent in Chinese on one screen:
   - "可以保存您的声音吗？ / May we keep your voice?" with two choices:
     - 只给家人 / Only for my family
     - 也帮助别人学 / Also to help others learn
   - Without a choice, nothing is saved beyond this session.
4. **The grandchild says it back** and records it.
5. **The grandparent rates it** with three big buttons: 对了 Right / 差不多
   Almost / 再试 Try again. On "Try again", play the grandparent's recording and
   repeat steps 4–5.
6. **Done screen:** both recordings, and "Same time next week?".

**What happens to the recordings:**
- **"Only for my family":** stored privately, visible only to the grandchild's
  account.
- **"Also to help others learn":** the grandparent's recording goes in as a
  normal pronunciation contribution for that word, labelled "recorded by a
  member's grandparent". It is then voted on like any other recording.
- **If the grandparent says the phrase differently from the dictionary,** that
  is the most valuable outcome. The recording goes to the CLO's fix list as
  "family says it differently". It feeds the review queue in the same way as a
  "Not quite" answer in `review-screen.md`.

**Content:**
- **One phrase per week per dialect,** chosen by the CLO from entries that pass
  the Word of the day rules.
- **Themed to what families do that week**, in line with the batch plan and the
  CMO calendar: greetings and eating first, then what to call relatives, then
  New Year greetings before 6 Feb.
- **Only short phrases** of 1–4 syllables that a grandparent would actually
  say.

The CLO keeps the list in `public/family-challenge.json`, in the same shape as
the Word of the day file: `{ "weeks": { "2027-01-04": { "teochew": id, … } } }`.

**Data:**
- **The phrase list:** that file, written by the CLO.
- **The recordings:** use the existing contribution + audio storage. Add a
  `consent` value (`family` | `public`) and a `speaker` value (`self` |
  `grandparent`).
- **Child safety:** under-13s have no account, and no recording of a child
  under 13 is ever stored (see "Who holds the phone"). A 13–17 account
  holder's own say-it-back recording is family-only, whatever the grandparent
  chooses for theirs. This follows Community's child-safety rules
  (`ops/community/child-safety.md`).

**Smallest first version:**
- One phrase per week; steps 1–3 and 6 only.
- With "Also to help others learn", the grandparent's recording is submitted as
  a normal recording.

Saying it back with the grandparent's rating (steps 4–5) comes in version 2.

---

## 3. Listening quiz (real recordings only)

**How it teaches:** you hear a real speaker and pick what they said. This trains
the ear for tones and the sounds that differ from Mandarin. It also shows
which recordings people understand, a free quality signal.

**Which recordings it uses:** only recordings that meet all of these:
- a member pronunciation recording (`word_variants` of type `pronunciation`);
- net votes of +1 or more;
- not hidden;
- public consent;
- not made by the player.

At most one recording per word, the best-voted. The entry must pass the Word
of the day rules, so the right answer isn't a known-bad entry.

**How a question works:**
- Play the recording (replay as often as wanted).
- Pick the meaning from 4 big options, each showing characters and English.
- **Wrong options** come from the same dialect and the same topic tag, so
  they're plausible. They must also have different characters and a different
  English meaning.
- **After answering:** show the word, the romanisation and "Recorded by
  <member>". Wrong answers come back later in the same round.
- **A round is 5 questions.**

**When it switches on:** a dialect gets the quiz once it has **20 qualifying
recordings**. Until then the quiz screen says: "We need 20 recordings to start
the Teochew quiz. We have 7. Record a word?" That turns the quiz into a
recording drive.

**Data:**
- The existing recordings and votes.
- A query for qualifying recordings per dialect.
- Answers are stored so the CLO can see which recordings people often mishear.
  Those are candidates for re-recording.

**Smallest first version:**
- Multiple choice on meaning, one dialect at a time, 5 questions, no XP beyond
  the normal game XP.

**Next versions:**
- "Which word did you hear?": two words that differ only in tone.
- Speed rounds.

---

## Decisions needed

Both approved by the GM on 2026-12-20 (recorded in #42):
1. **Family phrase challenge:** the grandparent's voice is public only when
   they tap "Also to help others learn".
2. **Listening quiz:** it switches on per dialect at 20 recordings.
