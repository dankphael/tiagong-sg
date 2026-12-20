# Google Play: screenshot captions, shot list and 15-second preview

For the owner (or whoever captures). This is ready to use once the fixes below have merged and deployed. Background on why: `screenshots-readiness.md` (PR #64). Listing rules: `play-listing.md`.

## Before you capture: these must be live
- [ ] **#31**: no "recorded by native speakers" claim (shot 1)
- [ ] **#38 → #39 → #41**: dictionary spellings fixed, broken entries withdrawn (shots 2, 3, 4, 7)
- [ ] **#71**: dictionary on phones; `/dictionary?q=` pre-fills the search (shot 4)
- [ ] **#74**: home hero picture fixed on phones, slimmer banners, better contrast (shot 1, and all others)
- [ ] A **demo account** (the CTO creates it) with about 5 days of streak and one demo recording made by the owner (shots 5, 6)
- [x] CLO picks received (20 Dec): Daily Challenge 唔該, story "At the Kopitiam", Singlish Kiasu
- [ ] **Story Quiz switched to the CLO-checked story set** (Engineer 2; stories from PR #86). Until then the live Story Quiz shows the old stories, so don't shoot shot 7.

If an Engineer label PR merges after you capture, retake any shot showing the old labels.

## How to capture (all shots)
- Use the installed home-screen app (Add to home screen), so there's no address bar. Keep the bottom tab bar in view.
- Phone portrait. Export or crop to **1080 × 1920 PNG**.
- Then, in Canva, add a cream caption band across the top: the caption in deep red, 6 words max, in the site font. Same layout on all 8.
- Signed out for shots 1–4, 7 and 8; demo account for 5 and 6. No real member's name, face, voice or message anywhere.
- Hokkien on screen uses Tâi-lô only (owner decision, 19 Dec). Show only the words this list names.

## The 8 shots

| # | Caption (≤ 6 words) | Where | Exactly what to show |
|---|---|---|---|
| 1 | **Learn the dialects your grandparents spoke** | `/` home | The top of the page: hero picture, headline, the "Start learning" button. *(Changed from "Hear the dialects…": our voices are synthesised for now, so "learn" is the honest verb.)* |
| 2 | **10 questions a day** | `/learn/cantonese` → Daily Challenge tile | Scroll so the question and its 4 answers fill the screen. **CLO pick:** Cantonese 唔該 m4 goi1, "Thank you / excuse me / please" (entry `d491c4ba-f440-4da6-8835-b7e07c70e25c`). Questions come at random, so play until it appears, or shoot from that word's card. Don't use 早晨 (a wrong duplicate entry exists). |
| 3 | **Words for the whole family** | `/learn/teochew` → Flashcards → Family | The 阿嬤 card flipped: 阿嬤 · a1 ma2 · grandma. Crop out any part-of-speech or IPA line still showing. |
| 4 | **Look up any word** | `/dictionary?q=恭喜` | Cantonese 恭喜 gung1 hei2 at the top, with its "AI draft" label, Hear it and Record it all in view. Keep the AI-draft label. |
| 5 | **Add your family's voice** | Record it (demo account) | The record screen for 恭喜, with the demo recording's play button. No names. |
| 6 | **Keep your streak going** | Signed-in home (demo account) | The streak count (5 days or more) and the level bar. |
| 7 | **From kopitiam to family dinner** | `/learn/hokkien` → tap the Story Quiz tile (the `?mode=` link doesn't open it) | **CLO pick:** "At the Kopitiam" (id 102), scene 1, "Order a coffee", with the 3 answers showing. The right one is "Guá beh tsi̍t-pue ko-pi." Only after the story-set switch. Hokkien in Tâi-lô, which the owner confirmed on 19 Dec (`ops/decisions.md`). Fallback: the Cantonese version of the same story (id 102 in #86), whose right answer is "Ngo5 jiu3 jat1 bui1 gaa3 fe1." |
| 8 | **Dialect you already speak** | `/singlish` | One flashcard, not the top banner. **CLO pick:** Kiasu 驚輸, "fear of losing out" (Hokkien kiann-su). Avoid Chio Bu, Walao Eh, Wah Piang and Gam Siah until the CLO fixes them. |

Order in the listing is as numbered: 1 and 2 are what most people see without swiping.

**Approved words only:** 阿嬤 a1 ma2 (Teochew), 恭喜 gung1 hei2 and 唔該 m4 goi1 (Cantonese), the Kopitiam story (Hokkien, shot 7) and Kiasu 驚輸 (Singlish).

## 15-second preview video (storyboard)
Google Play takes a preview video as a **YouTube link** (public or unlisted, ads off), shown at the top of the listing. Record the screen in the installed app (phone screen recorder), then edit in CapCut. No voice-over is needed; use the app's own sounds or quiet music from CapCut's licensed library. Burn the captions in, since many people watch muted.

| Time | On screen | Caption |
|---|---|---|
| 0–2 s | Home, hero and headline (shot 1) | Your grandparents' dialects |
| 2–5 s | Tap Teochew → Flashcards → flip 阿嬤 | 阿嬤 a1 ma2 · grandma |
| 5–8 s | Cantonese Daily Challenge on 唔該: tap the right answer, it turns green | 10 questions a day |
| 8–11 s | Dictionary: type 恭喜, tap Hear it | Look up any word |
| 11–13 s | Demo account home: streak count | Keep your streak |
| 13–15 s | End card: logo, "tiagongSG · free, no ads" | Learn with your family |

Rules: show no member data and no messaging. The words shown are only the approved ones above. Don't say "native speakers", and don't use "recorded" over the Hear it moment, since the voice is synthesised.

## When it's done
- [ ] 8 PNGs named `play-01.png` … `play-08.png`, uploaded in order.
- [ ] Unlisted YouTube video with ads off; link pasted into the Play listing.
- [ ] Tell the CMO, so `play-listing.md` can be ticked and its shot 1 caption updated to match.
