# First visit: a 2-minute, 3-screen script

This is for the CTO to consider later; nothing here is built yet. It covers what a brand-new visitor sees, written in plain words for grandparents, parents and students alike. It would replace or reshape today's `/welcome`, which currently has a single screen, "Pick a dialect to start", with a mournful line under it.

**Goal:** within 2 minutes, a visitor has picked their family's dialect, learned one real word, and knows what to do next. **The one number:** the share of first-time visitors who finish screen 2 (the CTO can count this as a total, with no tracking of who).

**Rules**
- Every screen can be skipped ("Skip for now" at the top right).
- No sign-in until screen 3, and even then it's optional.
- No notification permission on arrival: per the 19 Dec decision, we ask only after someone keeps a streak.
- No talk of meeting or chatting with other members (all-ages app, Families policy).
- Big text, one main button per screen, everything works on a phone.

---

## Screen 1 · "Which dialect does your family speak?" (about 20 s)

**Heading:** Which dialect does your family speak?
**Line under it:** Pick one to start. You can try the others any time.

Five large buttons, each with its seal and Chinese name:
**Hokkien 福建话 · Teochew 潮州话 · Cantonese 广东话 · Hakka 客家话 · Hainanese 海南话**

Small link: *Not sure?* opens a short note:
> Ask a parent or grandparent which town the family came from, or just start with Hokkien. It's the most common in Singapore, and you can switch later.

Main button: none, because tapping a dialect moves on.
Skip: "Skip for now" goes to the home page.

---

## Screen 2 · "Your first word" (about 60 s)

**Heading:** Your first {Dialect} word

One big flashcard with a word every family uses. Only CLO-approved words go here (19 Dec sign-off):

| Dialect | Word | Status |
|---|---|---|
| Hokkien | 食飽未 tsia̍h-pá-buē · *Have you eaten yet?* | CLO ✓ (corrected) |
| Cantonese | 食咗飯未 sik6 zo2 faan6 mei6 · *Have you eaten?* | CLO ✓ |
| Teochew | 阿嬤 a1 ma2 · *Grandmother* | CLO ✓ |
| Hakka | 多謝 do1 qia4 · *Thank you* | CLO ✓ (published Meixian form, not yet checked against Singapore usage; alternative: 阿婆 a1 po2 · *grandma*) |
| Hainanese | none approved yet | see below |

On the card:
- The characters, large; the romanisation; the meaning.
- **"Hear it"**, honest about what plays: "Computer voice for now." Once a recording exists, the top-voted one plays and the label reads "A speaker's voice".
- Under it: **"Grandparents ask this instead of 'How are you?'. Try it on yours."** (For Teochew 阿嬤: "Call her this next time you visit.")
- Hakka: under the card add "Hakka speakers: is this how your family says it?" with a link to add their version.
- Hainanese, until the CLO can source a first word (none found so far):
  > We're still checking our {Dialect} words with speakers. Here's one to start, and if your family says it differently, tell us.

  Show the CLO's chosen word with an "AI draft" tag.

Main button: **"Next"**
Secondary: *"I already speak {Dialect}"* jumps to the speaker version of screen 3.

---

## Screen 3 · "Keep going" (about 30 s)

**Heading:** That's your first word. Here's how to keep going.

Three cards, the first one highlighted:

1. **Ten questions a day.** "Today's challenge takes about 2 minutes." Button: **Start today's challenge**
2. **Keep it on your phone.** "Add tiagongSG to your home screen. It opens like an app." Button: **Add to home screen** (today's install card; on iPhone, show the Share → Add to Home Screen steps).
3. **Save your progress (optional).** "Sign in to keep your streak and words on any phone." Button: **Sign in**

**Speaker version** (if they tapped "I already speak {Dialect}"):
> **Your voice can be the one every learner hears.** Many words don't have a recording yet. Record one, or fix a word that's wrong.

Buttons: **Record a word** · **See words that need a voice**

Footer line on both versions: *Free, no ads. The dictionary started as AI drafts, and speakers are checking it word by word.*

---

## After the visit
- Remember the dialect they picked (on the device), so Learn and the Dictionary open on it next time.
- If they leave on screen 2 or 3, don't show the tour again automatically. The home page keeps a quiet "2-minute intro" link.
- The streak reminder offer stays where the 19 Dec decision put it: after they keep a streak, never on this tour.
