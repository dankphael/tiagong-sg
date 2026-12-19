# Google Play listing (App Phase 2)

Ready for the owner to paste into Play Console when the CTO has the Play package ready (roadmap: App Phase 2). Written 19 Dec 2026 and updated the same day with the owner's decisions (`../decisions.md`). On the day you submit, check every feature line against the app; if something isn't live, cut the line.

**Owner decisions applied:** the app name is `tiagongSG: Learn SG Dialects`. The **target audience is all ages**, so Google's Families policy applies (see below). The contact email is a new project address, shown here as **[project email]**.

## Limits checked

| Field | Limit | Source |
|---|---|---|
| App name | 30 characters | [Google Play: best practice for your store listing](https://support.google.com/googleplay/android-developer/answer/13393723) |
| Short description | 80 characters | same |
| Full description | 4,000 characters | same |
| App icon | 512 × 512 px, 32-bit PNG, up to 1 MB | [Play Console help: preview assets](https://support.google.com/googleplay/android-developer/answer/9866151) |
| Feature graphic | 1024 × 500 px, JPEG or 24-bit PNG (no transparency); required to publish | same |
| Phone screenshots | Up to 8, in 9:16 portrait. Sources disagree on pixel limits (320–3,840 px vs 1,080–7,680 px), so use **1080 × 1920 PNG**, which meets both | same; [Adalo summary](https://studio.adalo.com/blog/google-play-screenshot-sizes) |

Metadata rules ([Android Developers Blog, April 2021](https://android-developers.googleblog.com/2021/04/updated-guidance-to-improve-your-app.html)):
- No emoji or ALL CAPS in the name, icon or developer name.
- No "free", "best", "#1", "top" or prices in the name or icon.
- No keyword stuffing.
- Don't repeat the short description in the full description.

## Families policy: what "all ages" changes

Because children are in the target audience, the [Google Play Families policies](https://support.google.com/googleplay/android-developer/answer/9893335) apply. Google judges the real audience from the listing's words and pictures as well as the age boxes ticked. The policies cover four areas:

**1. Listing copy (CMO, done below)**
- Family-friendly wording throughout.
- No line promises chatting, messaging or mentor matching with people you don't know. "Find a Sin Seh" and "send messages to other members" are gone from the description and the screenshots.
- The description talks about learning with your own family.
- Nothing invites children to share personal details.

**2. Social features (CTO and Community, already planning this)**
- Google says apps whose main purpose is chatting with strangers must not target children. Our main purpose is learning, but members can message each other and find a Sin Seh.
- A [policy preview](https://support.google.com/googleplay/android-developer/answer/17122218) (announced for July 2026; check whether it is now in force) sets two rules for social apps that include children:
  - Show an in-app reminder to stay safe online before child users can exchange free-form messages or media.
  - Require an adult's action before a child can share personal information.
- Recordings and comments are user-generated content, so they need moderation (Community's moderation guidelines).

**3. Data (CTO)**
- See [Data practices in Families apps](https://support.google.com/googleplay/android-developer/answer/11043825).
- No advertising ID and no precise location.
- Only trusted, Families-compliant third-party code.
- A privacy policy that covers children.
- The planned `?from=` referral count stores totals only, so it fits these rules.

**4. Content rating and ads**
- Answer the IARC content-rating questionnaire honestly, declaring that users can interact and share content.
- "Contains ads: No." Content shown to children must be suitable for them; ours is.

Don't submit with "all ages" until the CTO and Community confirm that points 2 and 3 are built.

## App name (30 max)

`tiagongSG: Learn SG Dialects` (28). **Decided by the owner.**

## Short description (80 max)

**Recommended:** `Learn Hokkien, Teochew, Cantonese, Hakka and Hainanese to talk with your family` (79)

Alternative: `Learn Singapore's Chinese dialects with games, a dictionary and your family.` (76)

## Full description (2324 of 4,000 characters)

```text
Hear the dialects your grandparents spoke.

tiagongSG helps Singapore families learn Hokkien, Teochew, Cantonese, Hakka and Hainanese: the languages of the kopitiam, the wet market and the family dinner table. It's free, with no ads.

We're not trying to replace your grandparents. We're trying to give you a reason to call them.

LEARN A LITTLE EVERY DAY
• Daily Challenge: 10 quick questions in your dialect
• Flashcards and Reverse Cards for new words
• Story Quiz with everyday scenes, Fill in the Blank, and a Speed Round
• Review the cards you don't know yet
• Keep a daily streak and earn points as you level up
• An evening reminder, only if you haven't kept your streak yet (you choose whether to turn it on)

LOOK UP ANY WORD
• A dictionary of more than 1,300 words and phrases across five dialects
• Chinese characters, romanisation and English meanings
• Greetings, family, food, numbers, time, kopitiam orders and more
• See how dialect words live on in everyday Singlish

WORDS START AS DRAFTS. SPEAKERS MAKE THEM REAL.
Our starting dictionary was drafted with the help of AI, and every one of those words is clearly labelled "AI draft" until a native speaker checks it. If you grew up speaking a dialect, you can:
• Correct a word or add your family's way of saying it
• Record your pronunciation, so learners hear a real voice
• Add words that are missing
• Vote for the recording that sounds right
Language Custodians, fluent speakers for each dialect, check new words before they join the dictionary.

LEARN AS A FAMILY
• Learn the words for Ah Ma, Ah Kong and the rest of the family
• Practise together after dinner, then try the words at the next family gathering
• Ask a grandparent to check a word, or to record it with you
• Browse Singapore's clan associations

FOR EVERY GENERATION
For children and students who want to talk to Ah Ma. For parents who understood every word as children and want to speak again. For grandparents who want to pass it on: one word and one recording at a time.

Five dialects: Hokkien 福建话 · Teochew 潮州话 · Cantonese 广东话 · Hakka 客家话 · Hainanese 海南话

乡音无改 · 方言长存

tiagongSG is a non-commercial project built in Singapore. Spotted a mistake? Flag it on the word, and help us get it right.
```

Checks before pasting:
- "More than 1,300 words": the dictionary had 1,377 entries on 19 Dec 2026; update to the current count.
- "Evening reminder": live on the site since 19 Dec 2026 (App Phase 1). Confirm it also works inside the Play app.
- Message alerts and Sin Seh matching are left out on purpose (Families policy, above). Add them back only once the CTO and Community have the child-safety steps in place, and then describe them as for adults or with a parent's approval, whichever they build.
- The Chinese dialect names are in simplified characters, as on the site. `[CLO check: Chinese]`

## Screenshots (phone, 1080 × 1920 PNG, 8)

- **Caption band:** each screenshot gets a short caption band at the top (6 words max, in the site's fonts and colours).
- **Demo account only:** take them on a demo account with no real members' names, photos or voices in view.
- **Nothing social:** no messages, no member profiles, no Sin Seh list.
- **No Hokkien yet:** show Teochew, Cantonese, Hakka or Hainanese until the CLO settles the Hokkien spelling system, so we don't publish spellings that are about to change.
- **Pictures that suit all ages:** grandparent and grandchild together is right. Avoid cartoon styles that read as "for young children only".

| # | Screen | Caption |
|---|---|---|
| 1 | Home page: hero and the five dialect cards | Hear the dialects your grandparents spoke |
| 2 | Daily Challenge, mid-question | 10 questions a day |
| 3 | Flashcards from the family category, card flipped (characters, romanisation, meaning) | Words for the whole family |
| 4 | Dictionary word page with the "AI draft" label, "Hear it" and "Record it" | Look up any word |
| 5 | Recording a pronunciation (demo account) | Add your family's voice |
| 6 | Streak and level on the home page (signed in) | Keep your streak going |
| 7 | Story Quiz scene | From kopitiam to family dinner |
| 8 | Singlish page: dialect words in everyday Singlish | Dialect you already speak |

Order matters: people see the first few before they scroll, so lead with what makes us different (the five dialects, the family, recording a voice).

## Feature graphic (1024 × 500)

- **Left:** the kopitiam illustration from `public/images/record-elder.webp`: a grandmother talking while a young man records her on his phone. It shows two generations together, which suits all ages.
- **Right:** "tiagongSG" and "Hear the dialects your grandparents spoke", with 乡音无改 · 方言长存 small beneath.
- Keep text away from the edges; Play crops them in some places.

## Other listing fields (for the owner and CTO)

- **Category:** Education. **Tags:** language learning, dictionary.
- **Target audience:** all ages (owner decision). See the Families section above.
- **Contains ads:** No.
- **Contact email:** [project email]. The owner is creating it; replace this before submitting.
- **Privacy policy URL:** the page the CTO builds in App Phase 2. It must cover children's data.
- **Content rating and data safety:** CTO, with Community for the child-safety answers.
- **Translations:** start with English (Singapore). Add a Simplified Chinese listing in a later release so Mandarin-reading parents and grandparents find the app too.

## Launch moments (to plan once a date is known)

First comes the closed test: 12+ testers for 14 days (Community recruits). The public launch posts go into the calendar for launch week, and none goes out before the listing is live.
