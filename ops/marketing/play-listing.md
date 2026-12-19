# Google Play listing draft (App Phase 2)

Draft for the owner to paste into Play Console when the CTO has the Play package ready (roadmap: App Phase 2, "Next"). Written 19 Dec 2026. Re-check every feature line against the app on the day of submission: if something isn't live, cut the line.

## Limits checked

| Field | Limit | Source |
|---|---|---|
| App name | 30 characters | [Google Play: best practice for your store listing](https://support.google.com/googleplay/android-developer/answer/13393723) |
| Short description | 80 characters | same |
| Full description | 4,000 characters | same |
| App icon | 512 × 512 px, 32-bit PNG, up to 1 MB | [Play Console help: preview assets](https://support.google.com/googleplay/android-developer/answer/9866151) |
| Feature graphic | 1024 × 500 px, JPEG or 24-bit PNG (no transparency); required to publish | same |
| Phone screenshots | up to 8; 9:16 portrait. Sources disagree on pixel limits (320–3,840 px vs 1,080–7,680 px), so use **1080 × 1920 PNG**, which meets both | same; [Adalo summary](https://studio.adalo.com/blog/google-play-screenshot-sizes) |

Metadata rules (Google's 2021 policy update, [Android Developers Blog](https://android-developers.googleblog.com/2021/04/updated-guidance-to-improve-your-app.html)): no emoji or ALL CAPS in the name, icon or developer name; no "free", "best", "#1", "top" or prices in the name or icon; no keyword stuffing; don't repeat the short description in the full description.

## App name (30 max)

**Recommended:** `tiagongSG: Learn SG Dialects` (28)

Alternatives:
- `tiagongSG: Hokkien & Dialects` (29): Hokkien is the most-searched dialect, but the other four lose out.
- `tiagongSG: Speak with Ah Ma` (27): warmest, but says nothing to someone searching.

## Short description (80 max)

**Recommended:** `Learn Hokkien, Teochew, Cantonese, Hakka and Hainanese to talk with your family` (79)

Alternative: `Learn Singapore's Chinese dialects with games, a dictionary and your family.` (76)

## Full description (2282 of 4,000 characters)

```text
Hear the dialects your grandparents spoke.

tiagongSG helps Singapore families learn Hokkien, Teochew, Cantonese, Hakka and Hainanese: the languages of the kopitiam, the wet market and the family dinner table. It's free, with no ads.

We're not trying to replace your grandparents. We're trying to give you a reason to call them.

LEARN A LITTLE EVERY DAY
• Daily Challenge: 10 quick questions in your dialect
• Flashcards and Reverse Cards for new words
• Story Quiz with real-life scenes, Fill in the Blank, and a Speed Round
• Review the cards you don't know yet
• Keep a daily streak and earn points as you level up
• An evening reminder, only if you haven't kept your streak yet (you choose whether to turn it on)

LOOK UP ANY WORD
• A dictionary of more than 1,300 words and phrases across five dialects
• Chinese characters, romanisation and English meanings
• Greetings, family, food, money, time, kopitiam orders and more
• See how dialect words live on in everyday Singlish

WORDS START AS DRAFTS. SPEAKERS MAKE THEM REAL.
Our starting dictionary was drafted with the help of AI, and every one of those words is clearly labelled "AI draft" until a native speaker checks it. If you grew up speaking a dialect, you can:
• Correct a word or add your family's way of saying it
• Record your pronunciation, so learners hear a real voice
• Add words that are missing
• Vote for the recording that sounds right
Language Custodians, fluent speakers for each dialect, check new words before they join the dictionary.

LEARN TOGETHER
• Find a Sin Seh: fluent members who are happy to help you practise
• Send messages to other members, with alerts when someone replies
• Browse Singapore's clan associations
• See what the community has added and recorded

FOR EVERY GENERATION
For students who want to talk to Ah Ma. For parents who understood every word as children and want to speak again. For grandparents who want to pass it on: one word and one recording at a time.

Five dialects: Hokkien 福建话 · Teochew 潮州话 · Cantonese 广东话 · Hakka 客家话 · Hainanese 海南话

乡音无改 · 方言长存

tiagongSG is a non-commercial project built in Singapore. Spotted a mistake? Flag it on the word, and help us get it right.
```

Checks before pasting:
- "more than 1,300 words": 1,377 entries on 19 Dec 2026; update to the current count.
- "evening reminder" and "alerts when someone replies": App Phase 1, live on the site since 19 Dec 2026 (GM checked); confirm they also work inside the Play app before submitting.
- Chinese dialect names are in simplified characters, as on the site. `[CLO check: Chinese]`

## Screenshots (phone, 1080 × 1920 PNG, 8)

Each gets a short caption band at the top (6 words max, site fonts and colours). Take them on a demo account with no real members' names, photos or voices in view; anything showing a member needs their written consent (Community). Show Teochew, Cantonese, Hakka or Hainanese in screenshots until the CLO settles the Hokkien spelling system (roadmap, Now), so we don't publish spellings that are about to change.

| # | Screen | Caption |
|---|---|---|
| 1 | Home page: hero and the five dialect cards | Hear the dialects your grandparents spoke |
| 2 | Daily Challenge, mid-question | 10 questions a day |
| 3 | Flashcards, card flipped (characters, romanisation, meaning) | Learn words your family uses |
| 4 | Dictionary word page with "AI draft" label, "Hear it" and "Record it" | Look up any word |
| 5 | Recording a pronunciation | Add your voice |
| 6 | Streak and level on the home page (signed in) | Keep your streak going |
| 7 | Story Quiz scene | From kopitiam to family dinner |
| 8 | Community: recent activity / Sin Seh list | Learn together |

Order matters: the first few are what people see before they scroll, so lead with what makes us different (the five dialects, recording your voice).

## Feature graphic (1024 × 500)

The kopitiam illustration from `public/images/record-elder.webp` (grandmother being recorded over kaya toast) on the left, on the right: "tiagongSG" and "Hear the dialects your grandparents spoke", with 乡音无改 · 方言长存 small beneath. No text near the edges (Play crops it in some places).

## Other listing fields (for the owner and CTO)

- **Category:** Education. **Tags:** language learning, dictionary.
- **Contains ads:** No.
- **Contact email:** the owner's choice (the About page currently shows a personal address; a project address may be better).
- **Privacy policy URL:** the page the CTO builds in App Phase 2.
- **Target age, content rating and data safety:** CTO and Community. Note: the app has member-to-member messages and mentor matching, so a "13 and over" target audience avoids Google's Families rules, which apply if the app is aimed at children. Owner to decide with Community.
- **Translations:** start with English (Singapore); add a Simplified Chinese listing in a later release so Mandarin-reading parents and grandparents find it too.

## Launch moments (to plan once a date is known)

Closed test with 12+ testers for 14 days first (Community recruits). Public launch posts go in the calendar for that week, never before the listing is live.
