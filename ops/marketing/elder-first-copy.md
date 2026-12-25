# Elder-first copy (drafts)

> ⚠️ **No guest recording at launch (owner, 23 Dec):** people sign in to record, or use a family link, which needs no account. The lines below were corrected on 23 Dec. See `ux-handoff-copy.md` section 15.

> ⚠️ **Family links (owner decision, 21 Dec):** a Yes recording is public straight away; No stays private. The consent text below says this. For signed-in recording, the app's wording (#98) wins.

For the new focus in `ops/status/elder-first-plan.md` (PR #42): get older native speakers recording and checking words. These are drafts only. The owner approves anything public, and nothing here is posted.

Rules used throughout:
- Plain words, short sentences, large type.
- No claim that any word is recorded or checked until it is.
- Never ask anyone to share more than their voice and, if they want, a name or alias.
- Chinese text is marked **[CLO 中文]** for the CLO to write or check.

The Play listing, the shot list (#77) and the social launch kit (#43) are paused, as the plan says.

---

## 1. Home hero (for the Engineer)

Replaces "…with words recorded by native speakers across Singapore, then add your own voice." (`src/app/page.js:257`).

**N** is the one phrase count the Engineer is settling (3,011, 2,789 or 1,377 today). The **0** must come live from the database: the number of words with at least one approved real recording. Never hard-code it.

### Option A: the honest ask (**chosen**: GM for the owner, 21 Dec)
> **Our dialects, in real Singaporean voices**
> Every word here is an AI draft for now. Help us replace them with real voices: **0 of N words recorded.**
> [ 🎙 Record a word ]  [ Start learning ]

Small line under the buttons: *Speak Hokkien, Teochew, Cantonese, Hakka or Hainanese? Five words is enough to help.*

### Option B: the grandparent ask
> **Your grandparents' words, in their own voices**
> We've drafted N words with AI. Now we need the people who really speak them. **0 recorded so far.**
> [ 🎙 Add your voice ]  [ Learn a dialect ]

Small line: *Record with your parents or grandparents. It takes 2 minutes.*

**Buttons**
- **Record** is the main button (filled, first). Learn is secondary (outline).
- On phones both buttons sit above the bottom tab bar; the plan lists this fix.
- Main button labels to choose from: "Record a word" (A), "Add your voice" (B), or "Record 5 words" (goes with the sprint and the QR sheet).
- Secondary: "Start learning" or "Learn a dialect".
- Record opens a choice of dialects, then a word. People sign in to record it, or make a family link for an older relative.

**Progress line once recordings exist:** "**12 of N words** recorded by real speakers. Thank you, Founding Contributors." Change "0" to "only 3" style wording at 1–9 only if the owner wants it.

---

## 2. Consent note (for the CTO; 中文 by the CLO)

Show it beside every Record button (short version) and on `/signin` and the first record screen (full version). It must match `/privacy` and the voice consent in #83/#87; if they differ, those win and this changes.

**Short (beside Record, one line):**
> Your recording helps teach the dialect. You choose the name shown, and you can delete it any time. [How we use it]

**Full (on /signin and the first record screen):**
> **Before you record**
> - **What we do with it:** we keep your voice recording so people can hear how the word is really said. If you say Yes, anyone on tiagongSG can hear your recording straight away. If you say No, only the family member who sent you this link and the people checking words can hear it.
>   *(True for the family link. Today's signed-in recording is public straight away, so the app uses #98's wording; follow #98.)*
> - **Your name:** you choose what we show: your name, a nickname, or nothing at all.
> - **Deleting:** you can delete any of your recordings yourself, any time, from your profile. Or email tiagongsingapore@gmail.com and we'll do it for you.
> - **We never** sell your voice, use it for adverts or share it with other companies.
> - Under 18? Ask a parent first.
>
> [ I understand, start recording ]

- **"We never" line:** the CTO and the privacy page must confirm it is true before it is used; if not, drop it.
- **"From your profile":** this needs a working delete button. Until one exists, say "email us and we'll delete it within 7 days".
- **Family link:** when the family link exists, the member who made it reads this note to or with the older speaker. Add a line to the link screen: "Your grandchild made this link. They can delete these recordings for you."

**中文:** done by the CLO in PR #104 (`ops/linguistics/elder-first-zh.md`): the short line, the full note, the interim email line and the family-link line. The same two conditions apply.

---

## 3. A4 QR sheet (Community gives it out)

Used at clan associations, Active Ageing Centres and community centres. Print one sided, A4 portrait, black on white with one deep-red accent, so it photocopies well. Chinese first, because most readers will read Chinese first.

**Type sizes:** headline 48 pt or more, body 20 pt or more, nothing under 16 pt. A sans-serif font (e.g. Noto Sans SC). Lots of white space.

```
┌──────────────────────────────────────────────┐
│  [CLO 中文] 您的方言，值得被听见              │  ← headline, 48pt+
│  Your dialect deserves to be heard            │  ← 32pt
│                                               │
│  [CLO 中文 for the paragraph below]           │  ← 22pt
│  tiagongSG is a free website for learning     │
│  Hokkien, Teochew, Cantonese, Hakka and       │
│  Hainanese. Right now our words are computer  │
│  drafts. We need real voices like yours.      │
│                                               │
│  ┌─────────────┐   1. Scan with your phone    │
│  │             │   2. Sign in with Google      │
│  │  [QR CODE]  │   3. Say 5 words             │
│  │  4 × 4 cm+  │   [CLO 中文 for the 3 steps] │
│  └─────────────┘                              │
│  tiagongsg.com/sprint?from=poster             │  ← printed URL for typing
│                                               │
│  ✓ Free  ✓ No adverts  ✓ Use a nickname       │
│  ✓ Delete any time  [CLO 中文]                │
│                                               │
│  Need help? Ask a grandchild, or:             │
│  [venue/host name]                            │
│  tiagongsingapore@gmail.com                   │  ← blank box to fill in
└──────────────────────────────────────────────┘
```

- **QR:** placeholder. It will open `tiagongsg.com/sprint?from=poster`: the first-100 list, where a member picks a dialect and records. Test-scan from 1 m before printing.
- **Signing in:** the sheet must say that you sign in with Google to record, and that an older relative can record through a family link without an account. New lines, replacing "No account needed" and "Done! About 2 minutes" (**[中文]**):
  - Step 1: Scan with your phone
  - Step 2: Sign in with Google. It's free.
  - Step 3: Pick your dialect and say 5 words
  - Under the web address: Your recording is public as soon as you send it, with your first name. You can change the name in your profile.
  - In the help box: **No Google account?** Ask a family member to sign in at tiagongsg.com and send you a link. You tap it and record, without signing in.
- **Text:** no photos of people, no dialect words on the sheet (each would need its own CLO check).
- **Under 18:** the sheet says "Please ask an adult in your family to record" / 请让家里的大人来录音. Members aged 13 to 17 can record, but only the people checking words can hear them.
- **中文 for the sheet:** in PR #104 (`ops/linguistics/elder-first-zh.md`). The headline stays 您的方言，值得被听见.
- Pairs with the earlier "Record our elders" event poster (PR #62); this sheet is the standing one for a notice board.

---

## 4. Founding Contributors (for the CTO)

Shown in place of the empty leaderboards until the first 10 places fill.

**Card:**
> **Founding Contributors**
> **10 places open**
> The first 10 people whose recordings are approved become Founding Contributors. Your name (or nickname) stays here for good.
> [ 🎙 Record a word ]

**Count:** as places fill, "**7 places open**" over a row of 10 circles, with filled ones showing the chosen name or nickname, or "A contributor" if they chose no name. When full: "**Our first 10 Founding Contributors.** Thank you." The real leaderboard returns underneath.

**Rules to show on a small "How it works" line:**
> A place goes to anyone with at least one recording approved by a checker. One place per person.

**Decided (21 Dec):** the credit is permanent, but the person can switch to a nickname or remove their name any time. Add under the card: *"You can change or remove your name any time from your profile."*

---

## 5. Six "one debatable word" posts (Teochew)

**The idea:** show a word, admit our AI draft might be wrong, and ask Teochew speakers to record how their family says it.

- **No romanisation in the posts:** we show the characters and English only, so we never publish a spelling we haven't checked. **[CLO check]** on each word and caption before posting.
- **Link:** each post links straight to recording that word (CTO formats, 21 Dec). These links only work once the owner merges #110, then #115 and #118, so don't post before that.

| # | Link |
|---|---|
| 1 | `tiagongsg.com/record/teochew/grandmother-paternal?from={platform}` |
| 2 | `tiagongsg.com/record/teochew/father?from={platform}` |
| 3 | `tiagongsg.com/record/teochew/mother?from={platform}` |
| 4 | `tiagongsg.com/record/teochew/yesterday?from={platform}` |
| 5 | `tiagongsg.com/record/97d93fee-44b0-40cd-91e8-d94661f2a8ae?from={platform}` (not in the sprint list, so it uses the dictionary id) |
| 6 | `tiagongsg.com/record/5e31ea92-bcc1-4b32-ac39-34a2d7d11d8b?from={platform}` (same) |
| spare | `tiagongsg.com/record/teochew/fish?from={platform}` |

**Counting:** `?from=` is counted on every page, /record included, once #36 merges (CTO, 21 Dec). Only these labels count: ig, fb, tiktok, yt, wa, reddit, poster; the QR sheet uses `poster`. #36 counts visits and sign-ups; draft PR #131 adds recordings per label (signed-in, guest and family link), as daily totals. The `share` label needs #80.

Visitors with no account see the word and are asked to sign in to record it, or to make a family link for an older relative. For words the CLO isn't sure of, the page adds "We're not sure of this one yet…", which suits these posts.
- **When to post:** once the owner restarts posting. A card in the brand template (big characters, English, "How does your family say it?"), plus the caption.
- **Platform tag:** in each link, `{platform}` is ig, fb, tiktok or wa.

| # | Word (entry id) | Why it's debatable | Caption |
|---|---|---|---|
| 1 | 阿媽 Grandma (`de7945f4-7f51-4c80-8c0b-9e53557485e8`) | Teochew usually writes 阿媽 (CLO; our entry shows 阿嬤); and mum's mum is often different (外媽) | **What did you call your grandma in Teochew?** Teochew usually writes it 阿媽, but lots of families had a different word for Mum's mum. Record how *your* family said it 👇 [link] |
| 2 | 爸爸 Father (`fbcd4019-863b-4e00-8d8d-109f280dc667`) | The draft looks like Mandarin; Teochew is usually 阿爸 (CLO) | **What did you call your father in Teochew?** Our first draft said 爸爸, which is Mandarin. We now think 阿爸. Is that what your family said? Show us 👇 [link] |
| 3 | 媽媽 Mother (`67191a41-d980-401c-b030-f022c833ee4b`) | The draft looks like Mandarin; Teochew is usually 阿母 (CLO) | **And Mum?** Our first draft said 媽媽; we now think 阿母. Every Teochew family seems to say it a bit differently. Record yours, in your own voice 👇 [link] |
| 4 | 昨日 Yesterday (`45e7b18d-30a2-4ee9-a77b-28d41864973e`) | Wiktionary gives three Teochew forms (CLO); replaces 今仔日, whose draft is a Hokkien form | **How do you say "yesterday" in Teochew?** There are at least three ways. Which one did your family use? Record it 👇 [link] |
| 5 | 計程車 Taxi (`97d93fee-44b0-40cd-91e8-d94661f2a8ae`) | Singapore families may use a loanword (e.g. from English "taxi") rather than this | **How does your family say "taxi" in Teochew?** The textbook word, or something very Singapore? Record it 👇 [link] |
| 6 | 公車 Bus (`5e31ea92-bcc1-4b32-ac39-34a2d7d11d8b`) | Same: textbook vs Singapore everyday | **Last one: "bus".** Did your ah ma say the textbook word or the Singapore one? Tell us in your own voice 👇 [link] |

**CLO checked (21 Dec, #104 message):** all six are fine as questions, with the fixes above.
- **Cards 2 and 3:** show 爸爸 → 阿爸 and 媽媽 → 阿母. The record page shows the Teochew form (阿爸, 阿母), so the card and the page match.
- **Spares if any post falls through:** 魚 Fish (CLO's pick, he5/hu5 by town), then 去 Go and 明日 Tomorrow from the sprint list (#101). Same format, characters and English only. Hashtags, if any: #Teochew #潮州话 #SGdialects.

**After each post:** add a line in the comments the next day, e.g. "3 of you recorded it. Thank you!" Use real numbers only.

---

## Appendix: 中文 text (by the CLO, copied from PR #104, `ops/linguistics/elder-first-zh.md`)

If #104 changes, it wins. The consent note's app version lives in #98.

## 1. Consent note (for the CTO)

> **Superseded for the app (2026-12-21).** The CTO's build (#98, `src/lib/consentCopy.js`) changed the English to match what the app does today: recordings are public, the name is the profile name or a nickname, you delete with the Delete button, and "we never" covers only selling and adverts. The CLO sent the CTO matching 中文 by message, and the CTO commits it in #98. The text below is for family links only (Yes is public straight away; No is for the family member and the people checking words). The app's own screens (#98, #135) win if they differ.

**Short (beside every Record button, one line):**

> 您的录音会用来教大家说方言。显示什么名字由您决定，录音随时可以删除。［我们怎样使用录音］

**Full (on /signin and the first record screen):**

> **录音之前，请先看一看**
> - **录音做什么用：** 我们会保存您的录音，让大家听到这个词真正怎么说。按"可以"，录音一发送，大家就能听到。按"不可以"，只有您的家人和检查的人能听到。
> - **您的名字：** 显示什么由您决定：真名、化名，或者不显示名字。
> - **删除：** 您随时可以在"我的资料"里自己删除录音，也可以写电邮到tiagongsingapore@gmail.com，我们帮您删除。
> - **我们绝不** 出售您的声音，不拿来做广告，也不交给其他公司。
> - 未满 18 岁？请先问父母。
>
> ［ 我明白了，开始录音 ］

Two conditions carried over from the English:
- **"From your profile."** Until a working delete button exists, replace the
  删除 line with:
  > - **删除：** 写电邮到tiagongsingapore@gmail.com告诉我们，我们会在 7 天内删除您的录音。
- **"We never."** Use the 我们绝不 line only once the CTO and `/privacy`
  confirm it is true. If they don't, drop the line.

**Family link screen (one line):**

> 这个链接是您的孙儿做的。他们也可以帮您删除这些录音。

(孙儿 covers grandsons and granddaughters.)

## 2. A4 QR sheet (for the CMO and Community)

| Part | 中文 | English (CMO) |
|---|---|---|
| Headline (48 pt+) | **您的方言，值得被听见** | Your dialect deserves to be heard |
| Paragraph (22 pt) | tiagongSG 是一个免费网站，教大家学福建话、潮州话、广东话、客家话和海南话。现在网站上的词语都是电脑写的草稿。我们需要像您这样真正会说的人来录音。 | tiagongSG is a free website… We need real voices like yours. |
| Step 1 | 1. 用手机扫描二维码 | Scan with your phone |
| Step 2 | 2. 说 5 个词 | Say 5 words |
| ~~Step 3~~ | ~~3. 完成！大约 2 分钟~~ | ~~Done! About 2 minutes~~ Replaced: see section 3 |
| Ticks | ✓ 免费　✓ 没有广告　✓ 可以用化名　✓ 随时可以删除 | Free · No adverts · Use a nickname · Delete any time |
| Help | 需要帮忙？可以请孙儿帮忙，或者联系： | Need help? Ask a grandchild, or: |
| Under 18 (optional) | 未满 18 岁？请先问父母。 | Under 18? Ask a parent first. |

Notes:
- **The dialect names** are the everyday ones Singapore readers use: 福建话,
  潮州话, 广东话, 客家话, 海南话.
- **"No adverts"** (没有广告): keep this tick only if the site really carries
  no ads, the same condition as the English.
