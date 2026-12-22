# UX handoff: final English for the new lines

For the Engineers and the CTO, building from `ops/design/ux-handoff-plan.md` (PR #137). Each line was checked against `integration/next` (e3829c3) and #135 (32c763d) on 22 Dec 2026. Owner's wording is kept unless it isn't true or breaks `brand-voice.md`; every change has a reason.

- **X** and **N** are live numbers. Never hard-code them.
- **[中文]** means the line is shown in both languages. The CLO writes the Chinese; it goes in section 7.
- A line marked **only if** must not ship before the thing it describes works.

## Fix these first, or the words aren't true

| # | What | Where | Who |
|---|---|---|---|
| 1 | The hero counts 100-word-list recordings as dictionary words. They're saved as `sprint:<word>`, and `isSyntheticWordId` only excludes `s_` and `n_`. Most aren't dictionary entries, and one word recorded in two dialects counts once. Count only ids that are in the dictionary, as `/community` does. If list recordings should move the hero number too, the line and N both have to change. | `src/lib/recordedCount.js` | Engineer |
| 2 | "Record a word" opens `/sprint/teochew`. The 100-word list has only Teochew and Hokkien, so the other three dialects reach a page they can't use. I suggest sending it to `/contribute` once section 2 is built. Until then, use the small line given in section 1. | `src/app/page.js` | Engineer, GM to confirm |
| 3 | The spec's example word, `s_15ema1b`, is a lesson phrase. `/record/<id>` only finds dictionary words, so `/record/s_15ema1b` would be a 404. "Record it" on lesson phrases needs another route or must be hidden. | `src/app/record/[id]/page.js` | CTO |

---

## 1. Home hero

Headline stays: **Our dialects, in real Singaporean voices**

> Help build a community-recorded archive of Singapore's dialects: Hokkien, Teochew, Cantonese, Hakka and Hainanese. So far, **X of N** dictionary words have a real voice.
>
> **[ Record a word ]**  [ Learn a dialect ]
> New here? Take the 2-minute intro

Progress line: **X of N words recorded. Pick a dialect to add the next one.**
When X is 0: **0 of N words recorded. Pick a dialect to add the first.**

Small line, once "Record a word" works for all five: *Speak one of these dialects? Five words is enough to help.*
While it opens the Teochew list: *Speak Teochew? Five words is enough to help.*

| Owner's wording | Changed to | Why |
|---|---|---|
| "Singapore's first community-recorded dialect archive" | "a community-recorded archive of Singapore's dialects" | We can't show it's the first. "Singapore's … archive" still sounds like the only one. |
| "1,377 priority words" | "N dictionary words" | 1,377 was the whole dictionary, not a priority list, and it has shrunk as wrong entries are removed. |
| "have real native voices" | "have a real voice" | Any member can record, and we don't check that they're native speakers. |
| "Pick a dialect to add the first" | Two versions | "First" stops being true after one recording. |

"Pick a dialect" must lead somewhere that dialect can be recorded. If it only opens lessons, end the line after "recorded."

English only, like the rest of the hero.

---

## 2. Signed-out /contribute

> # Your voice keeps a dialect alive. **[中文]**
> Record one word on your phone. You don't need an account. **[中文]**

*Second sentence only if guest recording (#115) is live.*

**Three steps [中文]**
1. **Pick a word you know.** You'll see it in Chinese characters and English.
2. **Tap the big button and say it.** Say it the way you do at home. Tap again to stop.
3. **Listen, then send.** Not happy with it? Record it again.

> **[ Pick a word ]** **[中文]**
> [ Sign in ] **[中文]**

Under the buttons **[中文]**:
> **No account:** a checker listens before anyone else hears it.
> **Signed in:** your recording is public straight away, with your first name.
> You must be 18 or older to record without an account.

**Mic test: only if the clip never leaves the phone [中文]**
> ### Try your microphone
> Record up to 5 seconds and hear yourself. This test stays on your phone. We don't save it or send it anywhere.
> [ Try it ] → [ Stop ] → [ Listen ]  [ Try again ]
>
> Worked: *That's all there is to it. Ready to record a real word?* [ Pick a word ]
> Microphone blocked: *Your phone didn't let us use the microphone. Allow it in your browser's settings, then try again.*
> No sound: *We couldn't hear anything. Hold the phone closer and try again.*

| Owner's wording | Changed to | Why |
|---|---|---|
| "Press the big red button" | "Tap the big button" | The button is dark until recording starts, then it turns red. If the CTO makes it red from the start, "big red button" is fine. |
| "(3–5 seconds)" | Left out | The recorder allows 10 seconds. A time limit makes people rush. |
| "Play it back & send — done!" | "Listen, then send." | Guest recordings aren't done: a checker listens first. |
| "Pending review queue" | "a checker listens before anyone else hears it" | Plain words, and the same line the recorder uses. |
| "before creating an account" | Left out | They may never need one. |

"Pick a word" should open the 100-word list for Teochew and Hokkien, and dictionary words that need a voice for the others.

---

## 3. Family link card (on /contribute)

> ### Have a parent or grandparent who speaks dialect? **[中文]**
> Make a link and send it on WhatsApp. They tap it and record, one big word at a time. They don't need an account. **[中文]**
>
> **[ Make a family link ]** **[中文]**
>
> Signed out, under the button: *You'll sign in first. They won't need to.*
> Small line: *For speakers aged 18 and over. They choose who can hear their recordings.* **[中文]**

After sign-in, land on the family link card in Profile, not the top of the page.

| Owner's wording | Changed to | Why |
|---|---|---|
| "a simple 3-word WhatsApp link" | "a link" | A link holds up to 40 words. |
| "to record them in 60 seconds" | Left out | We haven't timed it, and older speakers shouldn't feel timed. |
| "Create" | "Make" | Matches the button already in Profile. |

**Picture shown when the link is shared.** The same for every link, with no names:
> Title: **Record a few words in your dialect** **[中文]**
> Description: **Tap the link and say one word at a time. No account needed.** **[中文]**

It doesn't say who made the link, because helpers at centres make them too and every link shares one preview.

---

## 4. /welcome, step 3

> **Nice work!**
> # You earned 30 points
> You're ready to keep going in {dialect}.
>
> **[ Start learning {dialect} ]**
> [ Now record 1 greeting with your family ]
>
> Small line: *Ask someone at home how they say "thank you". You don't need an account, but the speaker must be 18 or older.*

- Keep "30" live: it's the points earned on this screen. "Points", not "XP", like the rest of the site.
- *"You don't need an account" only if #115 is live.*
- Owner's wording is kept. The "→" can be an icon hidden from screen readers.

The button must open one word. "Thank you" exists in all five dialects:

| Dialect | Opens |
|---|---|
| Teochew | `/record/teochew/thank-you` |
| Hokkien | `/record/hokkien/thank-you` |
| Cantonese | `/record/da33c4ff-4a57-4ff2-907d-01ad6fd1a72b` |
| Hakka | `/record/3f520bd5-de3d-4628-a1c2-3e1b21e23000` (spelling corrected to do1 qia4 in #143) |
| Hainanese | `/record/536f5cc3-3e08-4393-802f-471eaa752d6b` (still an unchecked draft) |

Picture alt text: *A grandparent and grandchild recording a word together on a phone.* (Check it against the final picture.)

English only.

---

## 5. Signed-out Sin Seh preview

Page: `/community/people?show=sinsehs`

> ## Meet a Sin Seh
> A **Sin Seh** (先生) is a fluent speaker who mentors learners for free. Sign in to see who's here and ask one to mentor you.
> **[ Sign in to see who's here ]**
>
> ### Speak a dialect well? We're looking for Sin Sehs.
> Sign in, then choose "Mentor" in your profile. Learners can then find you and send you a request. You decide whether to accept.
> [ Become a Sin Seh ]
>
> Small line: *Only members can see the list, to keep people's details private.*

| Owner's wording | Changed to | Why |
|---|---|---|
| "3 Sin Seh mentors available across Hokkien & Cantonese" | Not used | The number was made up. #150 now adds a real count, shown from 3 up. |
| "Recruiting our first Sin Seh mentors" | "We're looking for Sin Sehs" | We can't say "first" without knowing whether anyone has already chosen the role. |
| "fluent speakers can apply here" | "choose 'Mentor' in your profile" | There's no application. People choose the role themselves. (Custodians do apply.) |

#150 adds a live public count. Show it only from 3 up: **{n} Sin Sehs are here, for {dialects}.** Don't say "available": we don't know who has time.

English only.

---

## 6. "Know the real voice? Record it"

Beside "Hear it" on flashcards, **only when there's no real recording**:

> Computer voice. No real recording yet.
> **Know the real voice? Record it**

| Wording | Changed to | Why |
|---|---|---|
| "Synthesised voice — no community recording yet" (on the site now) | "Computer voice. No real recording yet." | "Synthesised" is jargon, and the voice guide says "computer voice". |
| "Know the real voice? Record it →" (owner) | Kept, without the typed arrow | Screen readers read the arrow aloud. |

- With a real recording, show neither line. "Hear it" already names the speaker.
- Hide the link on lesson phrases (`s_…`) until fix 3 is done.
- The word page's "Record the real thing" should become **Record it**, so the same action has one name.

English only, like the rest of the flashcard.

---

## Badges (already settled, for reference)

- **AI draft:** nobody has checked it.
- **Real voice** (jade): it has a recording. This doesn't mean the word was checked.
- **Checked:** two custodians agreed. Use "Checked" on screen: the voice guide avoids "verified", and the plan's filter is already called "Checked".

Filters: **Needs a voice** · **Checked**. The spec's "Verified / Real audio" mixes two different things.

---

## 7. 中文 (CLO)

From the CLO, 22 Dec 2026. Sections 2 and 3 only.

### Section 2: signed-out /contribute

| English | 中文 |
|---|---|
| Your voice keeps a dialect alive. | 您的声音，能让方言传下去。 |
| Record one word on your phone. You don't need an account. | 用手机录一个词就行，不用登入。 |
| 1. Pick a word you know. You'll see it in Chinese characters and English. | 选一个您会说的词。屏幕上会有中文字和英文。 |
| 2. Tap the big button and say it. Say it the way you do at home. Tap again to stop. | 按一下大按钮，用您家里平时的说法说。说完再按一下，就停了。 |
| 3. Listen, then send. Not happy with it? Record it again. | 听一听，再发送。不满意？可以再录。 |
| Pick a word | 选一个词 |
| Sign in | 登入 |
| No account: a checker listens before anyone else hears it. | 不登入：别人听到之前，检查的人会先听。 |
| Signed in: your recording is public straight away, with your first name. (Shortened: the recorder explains the rest.) | 登入后：录音一发送，大家就能听到，也会显示您的名字，不显示姓氏。 |
| You must be 18 or older to record without an account. | 不登入录音的人，必须年满 18 岁。 |

**Mic test**

| English | 中文 |
|---|---|
| Try your microphone | 试一试麦克风 |
| Record up to 5 seconds and hear yourself. This test stays on your phone. We don't save it or send it anywhere. | 最多录 5 秒，听听自己的声音。这个测试只留在您的手机里，我们不会保存，也不会发送出去。 |
| Try it / Stop / Listen / Try again | 试一试 / 停 / 听一听 / 再试一次 |
| That's all there is to it. Ready to record a real word? | 就是这么简单。现在录一个真正的词，好吗？ |
| Your phone didn't let us use the microphone. Allow it in your browser's settings, then try again. | 手机没有让我们使用麦克风。请在浏览器的设置里允许使用麦克风，再试一次。 |
| We couldn't hear anything. Hold the phone closer and try again. | 我们听不到声音。请把手机拿近一点，再试一次。 |

### Section 3: family link card

| English | 中文 |
|---|---|
| Have a parent or grandparent who speaks dialect? | 您家里有会说方言的长辈吗？ |
| Make a link and send it on WhatsApp. They tap it and record, one big word at a time. They don't need an account. | 做一个链接，用 WhatsApp 发给他们。他们按一下链接就可以录音。屏幕上一次只有一个词，字很大。他们不用登入。 |
| Make a family link | 做一个家人录音链接 |
| You'll sign in first. They won't need to. | 您要先登入，他们不用。 |
| For speakers aged 18 and over. They choose who can hear their recordings. | 录音的人必须年满 18 岁。谁可以听到录音，由他们自己决定。 |
| Share title: Record a few words in your dialect | 用您的方言录几个词 |
| Share description: Tap the link and say one word at a time. No account needed. | 按一下链接，一次说一个词。不用登入。 |

---

## 8. Name lines for /terms and the consent text (go live with #142, not before)

#142 shows a member's **first name** by default. In their profile they can choose their **full name**, a **nickname** or **no name** ("A community member") instead. The choice also applies to recordings they've already made. These lines are true for all four. Until #142 is live, keep the current lines.

| Where | Now | Replace with |
|---|---|---|
| `/terms`, section 3 (`src/app/terms/page.js`, #93 and #112) | **Your name goes with your recordings.** Recordings show the name on your profile. You can change it to a nickname any time. | **You choose the name on your recordings.** Recordings show your first name, unless you choose your full name, a nickname or no name in your profile. You can change this any time. |
| Consent, short (`src/lib/consentCopy.js`, #98) | Your recording helps teach the dialect. It shows with your profile name or a nickname, and you can delete it any time. | Your recording helps teach the dialect. It shows your first name, unless you choose another name or no name in your profile. You can delete it any time. |
| Consent, full, "Your name:" (same file) | we show the name on your profile. You can change it to a nickname any time. | we show your first name. In your profile, you can choose your full name, a nickname or no name instead. You can change this any time. |
| Signed-in recorder (`src/components/record/RecordWord.js`, #115) | Your recording is public with your profile name or nickname, and you can delete it any time. | Your recording is public. It shows your first name, unless you choose another name or no name in your profile. You can delete it any time. |

- `/terms` is English only. The recorder line is English only today. The two consent lines go live with their 中文, below.
- These lines are about members' own recordings. Family link and guest recordings keep their own wording.
- `/privacy` on `integration/next` already has the right wording.
- Set the "Last updated" date on `/terms` to the day this goes live. If members have already agreed to the old text by then, the CTO decides whether to ask them again (`TERMS_VERSION`).

**中文 for the two consent lines (CLO, 22 Dec 2026)**

| Line | 中文 |
|---|---|
| Consent, short | 您的录音会用来教大家说方言。录音会显示您的名字，不显示姓氏。您可以在个人资料里改用别的名字，或者不显示名字。您随时可以删除录音。 |
| Consent, full, after 您的名字： | 我们会显示您的名字，不显示姓氏。您可以在个人资料里改成全名、化名，或者不显示名字，随时都可以改。 |

The signed-in line in sections 2 and 7 follows the same rule, so it also goes live with #142.

**Hint under "First name" at sign-up (in #151)**

| English | 中文 |
|---|---|
| This is the name others see. Leave out your family name if you'd rather not show it. | 别人会看到这个名字。如果不想让人看到您的姓氏，这里就不要写。 |

---

## 9. Privacy page and age question (go live with #180)

Checked against `cto/age-box` on 22 Dec 2026. `/privacy` is English only. Set "Last updated" to the day this goes live.

### A. Age

**Table, "What you tell us in your profile":** take out "age".

**Table, new row under "Your name and email":**

| What | Details | Why |
|---|---|---|
| Your month and year of birth | You choose them when you make an account. We don't ask for the day. If you once typed your age in your profile, we still have it, and use it only until you give your month and year of birth. | To check you're 13 or over, to keep younger members safe, and to show an age group to signed-in members if you're 18 or over. |

**"Who can see what", Signed-in members:** change the end to "…and, if you're 18 or over, an age group (such as "25–34"), never your exact age." Start the sentence about the people list with "if you're 18 or over", because younger members aren't in it.

**"Who can see what", Never shown to other members:** your email address, your month and year of birth, and your exact age. The people who run the site can see your email address.

**Age question** (`AgeGate.js`):
- Now: We keep only the month and year, never show them to anyone, and use them to keep younger learners safe.
- New: **We keep only the month and year, and never show them to other members. We use them to keep younger learners safe. If you're 18 or over, signed-in members see an age group, such as 25–34.**
- Why: the month and year aren't shown, but an age group made from them is, and people should know that before they answer.

### B. Recording without an account (missing from the page today)

"Without an account" says nothing is sent to us. That's still true for progress, but not for guest or family link recordings. Add after that paragraph:

> **If you record a word without an account,** we keep the recording, the name you add (if you add one), and your answers about being 18 or over and who can hear it. We also keep a coded form of your internet address, which changes every day, to limit how many recordings one connection can send. A checker listens first. Everyone can hear the recording only if you said Yes and the checker approves it.
>
> **If you record through a link someone sent you,** we keep the same things, except the internet address. The person who made the link can hear your recordings and delete them. If you said Yes, everyone can hear them as soon as you send them. If you said No, only that person and our checkers can. If they delete their account, your recordings are deleted too.
>
> To delete a recording you made without an account, email us your delete code. If you used a link, ask the person who sent it, or email us.

### C. Smaller lines that are out of date

| Where | Now | New |
|---|---|---|
| Table, "What you add", Why | To share them with other learners. They are public. | To share them with other learners. They are public, except new words waiting for a check, and recordings you make while checking words if you said No or are under 18. |
| 13 to 17, recordings | If you record your voice, it's public so learners can hear it. | If you record a word for the dictionary, it's public so learners can hear it. Recordings you make while checking words are heard only by the people checking. |
| Your choices, delete | Delete your account and everything in it: email us… | **Delete your account and everything in it:** open Profile, scroll to the bottom and tap "Delete my account…". It happens straight away. Can't sign in? Email us at {email} from the address you sign in with, and we'll do it within 7 days. |

---

## 10. Sign-up form, for speakers as well as learners

For the Engineer. Checked against `integration/next` (f21be05), 23 Dec 2026. All lines are **[中文]**: a grandparent may be filling this in.

The Engineer's list of 25 lines (`signup-wording.md` in the shared notes) is the base. All of it is fine except these rows:

| Row | English | Why |
|---|---|---|
| 3 | **Family name (optional)** | Matches the hint above it, which says "family name". |
| 5 | **Your family name shows only to signed-in members, in the People list.** | Same word as row 3. |
| 9 | **I speak it.** | Being asked for help is now a separate choice (row 26). |
| 11 | **Both. I speak some and want to learn more.** | Same. |
| 18 | **Please pick one: I speak it, I want to learn it, or both.** | Matches the buttons. |
| 26, new | ☐ **Learners can ask me to teach them.** | Shown after row 9 or 11 is chosen, to members 18 and over. **Not ticked.** |
| 27, new | **It's free, and you can say no to anyone. We call this being a Sin Seh (先生).** | Small text under row 26. |

**If family name is left blank, save it blank.** Today the server fills it in again from Google (`lastName || googleData.lastName`), and signed-in members would then see a name the person chose to leave out.

**What to save.** No database change is needed:

| Answer | Tick box | `role` |
|---|---|---|
| I speak it | ticked | `mentor` |
| I speak it | not ticked | `none` |
| Both | ticked | `both` |
| Both | not ticked | `mentee` |
| I want to learn it | not shown | `mentee` |

Why the tick box: `mentor` and `both` list someone as a Sin Seh, with an "Ask to be my Sin Seh" button. Someone who only wants to record words shouldn't be signed up for that without being asked.

`none` shows as "Exploring" on the People list and "You're exploring the community" in Profile. That's odd for a speaker, so change them to:
- People list: **Member**
- Profile: **You're a member. If you'd like learners to find you, or want to find a Sin Seh, change your role in your profile.**

After "Finish", with no page to return to, open `/contribute?mode=record` for someone who speaks a dialect.

The profile's own role buttons should use the same words:

| Now | New | Small text |
|---|---|---|
| Mentee | **Learner** | I want to learn |
| Mentor | **Sin Seh** | Learners can ask me to teach them |
| Both | **Both** | I teach and learn |
| Observer | **Member** | I'm not teaching or looking for a teacher |

If those change, section 5's "choose 'Mentor' in your profile" becomes **choose "Sin Seh" in your profile**.

**Sign-in page above it:** "A language lost is a worldview lost." breaks the voice guide (hopeful, not mournful). New: **Keep your progress, and get credit for the words you record.**

---

## 11. Recording without an account: agree once per visit

> **On hold (owner, 23 Dec): the site launches without guest recording.** Don't show any of this. Section 15 replaces it, and the "No account" lines in sections 2, 3, 7, 9, 13 and 14 too. Family links still need no account.

For Engineer 2. **[中文]** throughout. "This visit" must mean the same thing in the code as here: until they close or refresh the page, tap "Start again", or go 30 minutes without recording.

**First screen.** Keep the first two points. Replace the third with:
> - **We ask you this once.** Your answers cover every word you record this visit. You can change who hears any word before you send it.
> - **You get one delete code.** It deletes every recording you make this visit. You can also delete a recording straight after you make it.
> - If you don't record for 30 minutes, we'll ask again and give you a new delete code.

**"Can everyone hear your voice?"**
> If you say Yes, anyone on tiagongSG can hear your recordings once a checker approves them. If you say No, only the people checking words can hear them.
> **This is your answer for every word this visit. You can change it for any word before you send it.**

**On each word, above Send:**
- Yes: **Once it's checked, everyone can hear this word.** [ Change ]
- No: **Only the people checking words can hear this one.** [ Change ]

**After "Change":**
> **Can everyone hear this word?** [ Yes ] [ No ]
> *This changes only this word. Your next words keep your first answer.*

**Another person on the same phone.** Small link on each word: **Someone else recording? Start again**
> **Is someone else recording now?** They need to agree for themselves. We'll ask them the questions again, and they'll get their own delete code.
> [ Yes, start again ] [ No, it's still me ]
> *Write down your delete code first: {code}*

The last line matters: without it the first speaker could lose their code.

**Thank-you screen**
> # Thank you!
> 1 word: **You've recorded 1 word this visit.** / More: **You've recorded {n} words this visit.**
> A checker listens before anyone else hears {it / them}.
>
> **Your delete code: {code}** [ Copy code ]
> 1 recording: **This code deletes this recording.** / More: **This one code deletes these {n} recordings.**
> It stays the same if you record more within 30 minutes. After that you get a new code, and this one still deletes {this recording / these recordings}. Write it down or copy it before you close or refresh this page: we can't show it to you again.
> To delete your recordings later, email the code to {email}. If you want only one word deleted, tell us which.
>
> **[ Record another word ]**
> [ Delete this recording ]  [ Delete all {n} recordings ] *(only from 2)*

**Before deleting**
- **Delete your recording of {word}?** This can't be undone. [ Delete it ] [ Keep it ]
- **Delete all {n} recordings from this visit?** This can't be undone. [ Delete them ] [ Keep them ]

**After:** *It's deleted.* / *All {n} are deleted.* If it fails: *Not deleted. Please check your internet and try again.*

---

## 12. Family link: speakers delete their own recordings

> **Built differently (#191, 23 Dec):** speakers can delete **until they close the page**, and the maker can delete after that. The words in #191 are approved and replace the ones below, except "Someone else recording? Start again", which is still wanted.

For the CTO. **[中文]** throughout. Two things to settle in the code first: a speaker may delete **only** what was recorded on this phone, since several people can use one link; and whether it still works after the link ends. The words below assume **this phone only, and only while the link is open**.

**First screen**, third point:
> - **You can delete your recordings yourself,** on this phone, while the link is open. {Your family member / The helper at Bedok AAC} can delete them for you any time.

**Thank-you screen**, under the count:
> **Your recordings**
> *These are the words recorded on this phone.*
> {word}, {English}  [ Listen ] [ Delete ]

**Before deleting**
> **Delete your recording of {word}?**
> Nobody will be able to hear it. This can't be undone.
> [ Delete it ] [ Keep it ]

**After:** *It's deleted. You can record this word again if you like.* [ Record it again ]
**If it fails:** *Not deleted. Please check your internet and try again.*
**The link has ended:** add *To delete a recording, ask the person who sent you the link.*

**If two people share one phone and one link:** the list must clear when a new person starts, or they could play and delete each other's recordings, even after a No. Small link on each word: **Someone else recording? Start again**
> **Is someone else recording now?** They need to agree for themselves, so we'll ask them the questions again. This phone will stop showing the recordings made so far. {Your family member / The helper at Bedok AAC} can still delete them.
> [ Yes, start again ] [ No, it's still me ]

**On the link maker's list in Profile**, so they aren't puzzled: *Deleted by the speaker* in place of the recording.

---

## 13. Privacy page lines for sections 11 and 12

Each goes live with its own feature, not before. English only.

| Goes live with | Where | New text |
|---|---|---|
| 11 | Recording without an account | Add: "Your answers cover every word you record in one visit, unless you change them for a word. You get one delete code for all of them. A visit ends when you close or refresh the page, when someone else starts recording, or after 30 minutes without a recording." |
| 11 | To delete a recording | "You can delete one word, or all the words from your visit, before you close the page. Later, email us your delete code. It covers every word from that visit; if you want only one deleted, tell us which." |
| 12 | Recording through a link | Add: "You can delete them yourself before you close the page. After that, ask the person who sent the link, or email us." |
| 12 | How long we keep it, first point | "**You delete it, or ask us to.** Without an account, you can delete it before you close the page, or email us your delete code later. If you used a link, you can delete it before you close the page. After that, ask the person who sent it, or email us." |
| Address code deleted | How long we keep it, last sentence | "Done in #195, in the section 'Without an account': a coded form of your internet address for up to two days" Also take out "for as long as we keep the recording". |

---

## 14. 中文 for sections 10, 11 and 12 (CLO, 23 Dec 2026)

Copy the Chinese exactly. If an English line changes, ask the CLO for the matching Chinese.

### Section 10: sign-up form (Engineer)

Rows not listed here are fine as drafted: 1, 2, 4, 6, 7, 8, 10, 13, 14, 15, 16, 17, 19, 20, 22, 23, 25.

| Row | English | 中文 |
|---|---|---|
| 3 | Family name (optional) | 姓氏（可以不填） |
| 5 | Your family name shows only to signed-in members, in the People list. | 只有已登入的会员，才能在会员名单里看到您的姓氏。 |
| 9 | I speak it. | 我会说。 |
| 11 | Both. I speak some and want to learn more. | 两样都是。我会说一些，还想多学。 |
| 12 | Gender (optional, tap again to clear) | 性别（可以不填，再按一次取消） |
| 18 | Please pick one: I speak it, I want to learn it, or both. | 请选一项：我会说、我想学，或两样都是。 |
| 21 | Your Google sign-in has timed out. Please sign in again. | Google 登入的时间过了，请再登入一次。 |
| 24 | This account has been closed. | 这个账户已经关闭了。 |
| 26 | Learners can ask me to teach them. | 我愿意教，想学的人可以来找我。 |
| 27 | It's free, and you can say no to anyone. We call this being a Sin Seh (先生). | 这是免费教的，您也可以拒绝任何人。我们把愿意教的人叫做“先生”（Sin Seh），就是老师的意思。 |

Not on the Engineer's list:

| Where | English | 中文 |
|---|---|---|
| Label that stays in English today | Name people will see | 别人会看到的名字 |
| Sign-in page | Keep your progress, and get credit for the words you record. | 保存您的学习进度，您录的词也会记在您的名下。 |
| Role | Learner / I want to learn | 学习者 / 我想学 |
| Role | Sin Seh / Learners can ask me to teach them | 先生（老师） / 想学的人可以找我教 |
| Role | Both / I teach and learn | 两样都是 / 我教别人，自己也学 |
| Role, and People list | Member / I'm not teaching or looking for a teacher | 会员 / 我不教，也不找老师 |
| Profile | You're a member. If you'd like learners to find you, or want to find a Sin Seh, change your role in your profile. | 您是会员。如果您想让学习的人找到您，或者想找一位先生，可以在个人资料里更改身份。 |
| Section 5 | choose "Sin Seh" in your profile | 在个人资料里选“先生（老师）” |

先生 on its own usually means "Mr", so it always comes with 老师 beside it.

### Section 11: recording without an account (Engineer 2)

"This visit" is 在您关掉这个网页之前 ("before you close this page"). It can't be read as "today".

**First screen, third point**
- 这些问题只问一次。在您关掉这个网页之前，您录的每个词都用同样的回答。发送每个词之前，您都可以改由谁来听。
- 您会拿到一个删除码。在您关掉这个网页之前录的词，都可以用它来删除。录完以后，您也可以马上删除。
- 如果超过30分钟没有录音，我们会再问一次，也会给您一个新的删除码。

**Can everyone hear your voice?** 可以让大家听到您的声音吗？
- 按“可以”，检查的人通过后，大家就能听到。按“不可以”，只有检查的人能听到。
- **在您关掉这个网页之前，每个词都用这个回答。发送每个词之前，您都可以改。**

**On each word, above Send**
- Yes: 检查的人通过后，大家就能听到这个录音。 [ 更改 ]
- No: 只有检查的人能听到这个录音。 [ 更改 ]

**After "Change"**
- 可以让大家听到这个录音吗？ [ 可以 ] [ 不可以 ]
- 只改这一个词。后面的词还是用您原来的回答。

**Another person on the same phone**
- Link: 换别人录音？请重新开始
- 现在换别人录音了吗？
- 新来的人要自己同意。我们会再问一次这些问题，也会给一个新的删除码。
- [ 是，重新开始 ] [ 不是，还是我 ]
- 请先抄下您的删除码：{code}

**Thank-you screen**
- 谢谢您！
- 您录了 {n} 个词。 (the same for 1 and more)
- 别人听到之前，检查的人会先听。
- 您的删除码：{code} [ 复制 ]
- More than 1: **这一个删除码，可以删除这 {n} 个录音。** 如果您在30分钟内再录别的词，删除码不会变。超过30分钟，您会拿到一个新的删除码，但这个还是可以删除这些录音。请在关掉或刷新网页之前抄下来或复制，因为我们不能再给您看一次。
- 1: **这个删除码，可以删除这个录音。** 如果您在30分钟内再录别的词，删除码不会变。超过30分钟，您会拿到一个新的删除码，但这个还是可以删除这个录音。请在关掉或刷新网页之前抄下来或复制，因为我们不能再给您看一次。
- 以后想删除录音，请把删除码用电邮发到 {email}。如果只想删除一个词，请告诉我们是哪个词。
- [ 再录一个词 ]
- [ 删除这个录音 ] [ 全部删除（{n} 个录音） ]

**Before deleting**
- 确定要删除“{word}”的录音吗？删除以后不能恢复。 [ 删除 ] [ 不删除 ]
- 确定要把这 {n} 个录音全部删除吗？删除以后不能恢复。 [ 全部删除 ] [ 不删除 ]

**After**
- 已经删除了。 / {n} 个录音都已经删除了。
- If it fails: 没有删除。请检查网络，再试一次。

### Section 12: family link, speakers delete their own (CTO)

**First screen, third point**
- Family: 链接还能用的时候，您可以在这部手机上自己删除录音。您的家人也随时可以帮您删除。
- Centre: 链接还能用的时候，您可以在这部手机上自己删除录音。在{place}帮您的人也随时可以帮您删除。

**Thank-you screen**
- 您的录音
- 这些是在这部手机上录的词。
- [ 听一听 ] [ 删除 ]

**Before deleting**
- 确定要删除“{word}”的录音吗？
- 删除以后，谁也听不到，也不能恢复。
- [ 删除 ] [ 不删除 ]

**After**
- 已经删除了。如果您愿意，可以再录一次。 [ 再录一次 ]
- If it fails: 没有删除。请检查网络，再试一次。
- Link ended: 如果想删除录音，请找给您链接的人。

**Link maker's list in Profile:** 录音的人自己删除了

**Two people sharing one phone**
- Link: 换别人录音？请重新开始
- 现在换别人录音了吗？
- 新来的人要自己同意，所以我们会再问一次这些问题。这部手机不会再显示之前的录音。
- Family: 您的家人还是可以删除那些录音。
- Centre: 在{place}帮您的人还是可以删除那些录音。
- [ 是，重新开始 ] [ 不是，还是我 ]

---

## 15. "Sign in to record" (launch without guest recording)

Owner's decision, 23 Dec 2026: recording needs an account, except through a family link. All lines are **[中文]**.

### /record, signed out (replaces the 18+ questions and the nickname box)

The word stays at the top, large, as now.

> # Sign in to record this word
> It's free, and you'll come straight back to this word. Your recordings stay in your account, so you can delete them any time.
> **[ Sign in to record ]** → sign-in, then back to this word
>
> **Is an older relative recording?**
> They don't need to sign in. Make a family link and send it to them. They tap it and record.
> [ Make a family link ] → `/signin?next=/profile#family-link`
> *You'll sign in first. They won't need to.*

### /contribute, signed out

| Where | Now | New |
|---|---|---|
| Under "Your voice keeps a dialect alive." | Record one word on your phone. You don't need an account. | **Record words on your phone. Pick a word, then sign in to record it. It's free, and you can delete your recordings any time.** |
| Buttons | Pick a word / Sign in | No change |
| Under the five dialects | The three "No account" / "Signed in" / "18 or older" lines | **Your recording is public straight away, with your first name. You can choose another name, or no name, in your profile. If you're under 18, only the people checking words can hear it.** |
| After the microphone test | Ready to record a real word? | No change |
| Family link card | They don't need an account. | No change. It's still true. |

### /sprint/{dialect}

"No account needed. Recordings made without an account are checked before anyone else hears them." → **You'll need to sign in to record. It's free.**

### End of the welcome lesson

"You don't need an account, but the speaker must be 18 or older." → **Ask someone at home how they say "thank you". Sign in to record it, or make a family link so they can record without signing in.** ("make a family link" links to `/signin?next=/profile#family-link`)

### Privacy page

- Paragraph "If you record a word without an account": take it out.
- "If you record through a link someone sent you, we keep the same things, except the internet address." → **If you record through a link someone sent you, you don't need an account. We keep the recording, the name you add (if you add one; it shows with your recording if that's public), and your answers about being 18 or over and who can hear it.** The rest of the paragraph stays.
- "To delete a recording you made without an account: …" → **To delete a recording you made through a link: you can do it yourself before you close or refresh the page. After that, ask the person who sent it, or email us.**
- "Recordings made without an account have no end date." → **Recordings made through a link have no end date.**
- First point → **You delete it, or ask us to. You can delete it before you close or refresh the page. After that, ask the person who sent the link, or email us.**
- Third point → **The person who made the link deletes the recording or their account.**

Terms, the consent text, the home page and /about don't promise recording without an account. No change.

### 中文 for section 15 (CLO, 23 Dec 2026)

| Where | 中文 |
|---|---|
| /record heading | 登入后，就可以录这个词 |
| /record text | 免费的。登入后会回到这个词。录音会保存在您的账户里，您随时可以删除。 |
| /record button | 登入，开始录音 |
| Is an older relative recording? | 是家里的长辈要录音吗？ |
| They don't need to sign in… | 他们不用登入。您做一个家人录音链接，发给他们。他们按一下链接，就可以录音。 |
| Make a family link | 做一个家人录音链接 |
| You'll sign in first… | 您要先登入，他们不用。 |
| /contribute intro | 用手机就可以录音。先选一个词，再登入录音。免费的，您随时可以删除录音。 |
| /contribute, under the dialects | 录音一发送，大家就能听到，也会显示您的名字，不显示姓氏。您可以在个人资料里改用别的名字，或者不显示名字。如果您未满18岁，只有检查的人能听到。 |
| /sprint | 录音之前要先登入。免费的。 |

The end of the welcome lesson is in English only today. If it gets Chinese: 问问家里人，“谢谢”用方言怎么说。您可以登入后录音，也可以做一个家人录音链接，让他们不用登入就能录音。 (link on 做一个家人录音链接)

---

## 16. Opened inside Facebook or Instagram

For the Engineer. Google often blocks sign-in inside these apps. All lines are **[中文]**.

The Engineer's draft and mine, merged. It names the right browser for the phone: Safari on iPhone, Chrome on Android.

**Where:** on the sign-in page only, above the usual sign-in steps, which stay. Not on other pages, and never on family links (`/r`).

> ## Open this page in Safari to sign in
> Google often won't let you sign in from inside another app, like Facebook or Instagram.
>
> 1. Tap the menu (⋯ or ⋮), usually in a top corner of the screen.
> 2. Tap "Open in browser". It may say "Open in Safari" or "Open in external browser". *(Android: "Open in Chrome")*
>
> **Can't find it?** Copy the link and open Safari. Press and hold the bar where you type a web address, tap Paste, then open the page.
> **[ Copy link ]** → **✓ Copied. Now open Safari.**

- **If copying fails:** *Couldn't copy. Press and hold the link below to copy it.* Then show the link as text.
- **What to copy:** the sign-in address with its `next`, so they come back to the word they wanted, with its `?from=` label.

---

## 17. Everyone can make old recordings private

For the CTO, with #199 (owner's yes, 23 Dec 2026). For members whose account doesn't show they're 18 or over. All lines are **[中文]**, except the privacy page and terms.

**Profile, under the note,** only if they have a public recording:
> **[ Make my old recordings private ]**

**Before saving:**
> **Make your old recordings private?**
> Only you and the people checking words will be able to hear them. You can't make them public again. Recordings other people made through your links don't change.
> [ Make them private ] [ Cancel ]

**After:** *Saved. Your recordings aren't public now.* **If it fails:** *Not saved. Please try again.*

**Lines in #199 that change:**
- Profile note: "Any that are already public stay public until you delete them, under…" → **Any that are already public stay public until you make them private here, or delete them under "Your contributions" in Contribute.**
- Privacy, 13 to 17: → **Any that are already public stay public until you make them private in Profile, or delete them.**
- Terms: → **Any that are already public stay public until you make them private in your profile, or delete them.**

---

## 18. 中文 for sections 16 and 17 (CLO, 23 Dec 2026)

**Section 16** (final; on Android, Safari becomes Chrome everywhere)
- Heading: 请用 Safari 打开这个网页，再登入
- Reason: 在 Facebook、Instagram 这类 App 里面，常常不能用 Google 登入。
- Step 1: 按 ⋯ 或 ⋮，通常在屏幕上方的角落。
- Step 2, iPhone: 选“在浏览器中打开”（Open in browser）。有些手机写的是“Open in Safari”或“Open in external browser”。
- Step 2, Android: 选“在浏览器中打开”（Open in browser）。有些手机写的是“Open in Chrome”或“Open in external browser”。
- Below the steps: 找不到？请按“复制链接”，再打开 Safari。按住输入网址的地方，选“粘贴”（Paste），再打开网页。
- Button: 复制链接 → ✓ 已复制。现在请打开 Safari。
- Copying fails: 没有复制。请按住下面的链接来复制。

**Section 17**
- Button: 不再公开我以前的录音
- Question: 要让您以前的录音不再公开吗？
- Text: 以后只有您自己和检查的人能听到。这些录音不能再改回公开。别人用您的链接录的音不受影响。
- Buttons: 不再公开 / 不改
- After: 已经保存。您的录音现在不公开了。
- If it fails: 没有保存。请再试一次。
- Profile note: 以前已经公开的录音会继续公开。如果不想公开，可以按下面的“不再公开我以前的录音”，也可以打开“Contribute”页面，在“Your contributions”下面删除。
