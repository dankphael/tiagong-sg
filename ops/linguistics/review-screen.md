# Spec: the word-check screen (designed for older speakers)

CLO, 2026-12-19; revised 2026-12-20. For the CTO.

**Goal:** any member who speaks a dialect can check words on their phone. It
must be easy enough for a first-time member over 60 to use with no help.

Older speakers will join as ordinary members, through the normal sign-up and
sign-in. There is no invitation and no special account type. So the screen is
designed around them, and it works for everyone.

This screen is the simple way in to the vetting workflow (`vetting.md`).
Custodians who read romanisation keep the detailed six-point screen; both feed
the same review records.

## Who uses it

- **Any signed-in member** who says they speak the dialect.
- **Designed for older native speakers**, often 60+:
  - Many read Chinese (some only traditional characters, some only simplified).
  - Few read English, and almost none read romanisation.
  - They may type with difficulty or not at all.
- **Nobody is assumed to be helping them.**

## Getting in

- **Normal sign-up and sign-in.** No application form, and no admin step.
- **Entry point:** a big **"帮忙看字 / Check words"** button on the home screen
  and on every word page.
- **The first time** a member opens it, there are three one-tap screens, each a
  single question with big buttons:
  1. "您会说哪种方言？ / Which dialects do you speak?" (five big buttons; tap
     all that apply). This is saved on their profile and can be changed later.
  2. Allow the microphone. Show a picture of the phone's "Allow" prompt so they
     know what to tap. If they refuse, the screen still works; it just can't
     record.
  3. "可以让其他学习的人听到您的声音吗？ / Can learners hear your voice?" (可以
     Yes / 不可以 No).

     With "No", their recordings are kept for checking only and never played to
     the public (Community's consent rules apply).
- **Later visits** go straight to the first word.

## One word per screen

```
 ┌──────────────────────────────┐
 │  潮州话 Teochew        3 / 10 │
 │                              │
 │           食飽未              │   ← the word, very large (traditional;
 │          （食饱未）            │     simplified underneath if different)
 │                              │
 │   意思：吃饱了吗？              │   ← meaning in Chinese
 │   "Have you eaten?"          │   ← meaning in English, smaller
 │                              │
 │   [ ▶  听一听  Listen ]        │   ← only if a recording exists
 │                              │
 │   您是这样说的吗？              │
 │   Is this how you say it?    │
 │                              │
 │  [ ✓  对  Correct          ] │
 │  [ ✗  不太对  Not quite     ] │
 │  [ ?  不知道  Don't know     ] │
 │                              │
 │        停一下  Stop for now    │
 └──────────────────────────────┘
```

**Sizes**
- The word is at least 56px.
- Meanings are 22px.
- All other text is at least 20px.
- Buttons are full width and at least 64px tall, with a gap between them.
- High contrast, cream background, no small grey text.
- The three answers always appear in the same place and the same colours:
  green, amber and grey.

**Language**
- Every label is Chinese first (simplified, as Singapore uses), with English
  underneath.
- No jargon: never "romanisation", "entry", "verify", "tone" or "custodian".

**What the screen shows**
- **Romanisation is hidden by default.** It confuses more than it helps. A
  small "拼音 / spelling" link at the bottom shows it, for members who read it.
  The site remembers the choice.
- **The Chinese meaning** comes from `definitions[0].mandarin`; fall back to
  the characters of a Mandarin equivalent. If neither exists, show English
  only. 106 entries lack a Mandarin meaning, so put those last in the queue.

**Sessions**
- **10 words.** Then "谢谢您！ / Thank you!" with a count of words checked, and
  "再来十个 / 10 more" or "今天到这里 / Done for today".
- Leaving at any point loses nothing.

## Hearing the word

- **Play only real recordings by another member.** Choose the best-voted
  recording that isn't the reviewer's own. One big Listen button, never
  autoplay, and it can be replayed any number of times.
- **No computer voice on this screen.** Browsers have no Teochew, Hokkien,
  Hakka or Hainanese voice. Today's `tts.js` falls back to Mandarin (zh-CN,
  zh-TW), so an older speaker would hear Mandarin and either reject a correct
  word or be confused. Cantonese (zh-HK) is a real Cantonese voice, but it reads
  the characters its own way, not our stored spelling. It doesn't check what
  we've stored, so leave it out here too.
- **With no recording,** the question becomes "潮州话里是这样说吗？ / Do you say
  this in Teochew?" They judge from the characters and meaning, which they'll
  read in their head in their dialect. After a "Correct", ask "请您说一遍 / Please
  say it for us" (record, or "跳过 / Skip"). That recording becomes the "Listen"
  sound for the next reviewer.

## The three answers

**对 Correct**
- One tap, then the next word.
- If there was no recording, it first asks them to say it, as above.

**不太对 Not quite.** One screen asks what's wrong, with three big buttons:
- 字不对 / It's a different word
- 读音不一样 / We say it differently
- 意思不对 / The meaning is wrong

Then a big record button: **"请说出对的说法 / Say the right way"**.
- **Recording:**
  - Tap to start, tap to stop. It stops by itself at 10 seconds.
  - It plays back automatically.
  - Then the reviewer picks "发送 / Send" or "再录 / Again".
- **Typing:** none is needed. There's an optional "写下来 / Write it" link for
  members who want to type.
- **Last question:** "别人也这样说吗？ / Do other people say it the first way
  too?" with 会 Yes / 不会 No / 不知道 Not sure.

  "Yes" means both forms are said. The entry is kept, and the recording is added
  as a variant ("also said"). See `vetting.md` on disagreements.

**不知道 Don't know**
- Skips the word with no penalty.
- The word goes to another reviewer, and this person isn't shown it again.

**Other rules**
- **Undo:** a small "上一个 / Back" link lets them change their last answer.
- **No scores, timers or streak pressure** on this screen. Checks still count
  for the streak and XP quietly.

## What counts toward "Verified"

The owner has decided that **Verified = two custodians**, and that the site shows
"Checked by 1 speaker" after the first.

**Members and custodians use the same screen**, so their answers count
differently:
- **A custodian's answer is a check.** The rules below apply to it.
- **A member's answer is a signal.** It is stored, but it doesn't change the
  public label. It does two things:
  - A member's "Correct" moves the entry up the custodian queue.
  - **Two members answering "Not quite"** send the entry to the fix list
    straight away.
- **Members are invited to become custodians, never made one automatically**
  (owner decision, 2026-12-20).
  - After **30 answers in a dialect** that agree with the other speakers' answers
    on the same words at least 80% of the time, the member sees an invitation:
    "您很懂潮州话！想帮忙把关吗？ / You know Teochew well! Would you like to become a
    word checker?"
  - Tapping it opens the custodian application, already filled in with their
    dialect and their answer record.
  - **The owner approves each custodian**, as today.

Speakers can judge the word and the sound, but not the spelling. So a
custodian's check is counted by what it covered:

| Answer | Counts as |
|---|---|
| **Correct**, after listening to another member's recording | 1 check of the **word, meaning and sound** |
| **Correct**, with no recording to hear | 1 check of the **word and meaning**. Their recording, if they made one, becomes the sound to check next time. |
| **Not quite** | No check. The entry goes to "needs a fix", with the recording and the reason. |
| **Don't know** | Nothing |

**For an entry to become "Verified" it needs all of these:**
1. **Two different speakers** of that dialect said Correct to the word and
   meaning.
2. **At least one of them heard a recording** by someone else and said Correct.
   That confirms the sound.
3. **The spelling has been checked once** by a custodian who reads the
   romanisation, using the detailed screen. That custodian may be one of the
   two. The checker compares the spelling with the confirmed recording.

**Labels**
- After the first Correct: "Checked by 1 speaker".
- After two Corrects but before the spelling check: "Checked by 2 speakers".
  It doesn't say "Verified" yet.
- **Nobody counts twice** on one entry. The person who drafted, suggested or
  last fixed it doesn't count either.

**How "Not quite" answers lead to fixes**
- They go to the CLO's weekly fix list. The CLO drafts the corrected spelling
  from the recording and the reason given.
- The corrected entry then goes back into the queue, and it needs fresh checks.
- The CLO never counts as a check.

## Which words they see first (each dialect)

1. Words the CMO is about to post.
2. Words the audit flagged as uncertain.
3. Family words.
4. Food words.
5. Very common words.
6. Everything else.

Leave out entries without characters.

## Data to store

One row per answer, in the `entry_reviews` table proposed in `vetting.md`:
- `entry_id`, `dialect`, `reviewer_id`;
- `screen` ('simple' | 'full');
- `as_custodian` (true if the reviewer was a custodian of that dialect at the
  time);
- `heard_recording_id` (null if nothing was played);
- `answer` ('correct' | 'not_quite' | 'dont_know');
- `problem` ('word' | 'sound' | 'meaning' | null);
- `others_say_it_too` (true | false | null);
- `recording_id` (their recording, if any);
- `covers` (['word', 'meaning', 'sound', 'spelling']);
- `created_at`.

The entry's state is worked out from these rows by the rules above.

## Done when

A first-time member over 60 who speaks the dialect can do all of this on their
own phone, with no help and no explanation beforehand:
- sign in;
- find "Check words";
- check 10 words;
- record one correction;
- stop.

**Test:** watch three such people do it; at least two must succeed unaided.
Anything they get stuck on is fixed before launch.

## Not in scope here

- The detailed custodian screen.
- Admin tools.
- Reviewer rewards beyond normal XP.

Those are covered in `vetting.md`.
