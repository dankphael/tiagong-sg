# Google Play: screenshot captions, shot list and 15-second preview

For the owner (or whoever captures). This is ready to use once the fixes below have merged and deployed. Background on why: `screenshots-readiness.md` (PR #64). Listing rules: `play-listing.md`.

## Before you capture: these must be live
- [ ] **#31**: no "recorded by native speakers" claim (shot 1)
- [ ] **#38 → #39 → #41**: dictionary spellings fixed, broken entries withdrawn (shots 2, 3, 4, 7)
- [ ] **#71**: dictionary on phones; `/dictionary?q=` pre-fills the search (shot 4)
- [ ] **#74**: home hero picture fixed on phones, slimmer banners, better contrast (shot 1, and all others)
- [ ] A **demo account** (the CTO creates it) with about 5 days of streak and one demo recording made by the owner (shots 5, 6)
- [ ] CLO ticks for the three items marked "CLO pick" below

If an Engineer label PR merges after you capture, retake any shot showing the old labels.

## How to capture (all shots)
- Use the installed home-screen app (Add to home screen), so there's no address bar. Keep the bottom tab bar in view.
- Phone portrait. Export or crop to **1080 × 1920 PNG**.
- Then, in Canva, add a cream caption band across the top: the caption in deep red, 6 words max, in the site font. Same layout on all 8.
- Signed out for shots 1–4, 7 and 8; demo account for 5 and 6. No real member's name, face, voice or message anywhere.
- **No Hokkien** on screen until the owner confirms Tâi-lô is final. Use Teochew, Cantonese and Singlish.

## The 8 shots

| # | Caption (≤ 6 words) | Where | Exactly what to show |
|---|---|---|---|
| 1 | **Learn the dialects your grandparents spoke** | `/` home | The top of the page: hero picture, headline, the "Start learning" button. *(Changed from "Hear the dialects…": our voices are synthesised for now, so "learn" is the honest verb.)* |
| 2 | **10 questions a day** | `/learn/teochew` → Daily Challenge tile | Scroll so the question and its 4 answers fill the screen. Use a question about a CLO-approved word (阿嬤 a1 ma2 or 阿公 a1 gong1); skip ahead to it if needed. |
| 3 | **Words for the whole family** | `/learn/teochew` → Flashcards → Family | The 阿嬤 card flipped: 阿嬤 · a1 ma2 · grandma. Crop out any part-of-speech or IPA line still showing. |
| 4 | **Look up any word** | `/dictionary?q=恭喜` | Cantonese 恭喜 gung1 hei2 at the top, with its "AI draft" label, Hear it and Record it all in view. Keep the AI-draft label. |
| 5 | **Add your family's voice** | Record it (demo account) | The record screen for 恭喜, with the demo recording's play button. No names. |
| 6 | **Keep your streak going** | Signed-in home (demo account) | The streak count (5 days or more) and the level bar. |
| 7 | **From kopitiam to family dinner** | `/learn/cantonese` → tap the Story Quiz tile (the `?mode=` link doesn't open it) | One story, mid-question. **CLO pick:** the CLO picks and checks the story first. |
| 8 | **Dialect you already speak** | `/singlish` | One flashcard, not the top banner. **CLO pick:** a phrase the CLO approves (e.g. Bo Liao 無聊, Hokkien origin to check). |

Order in the listing is as numbered: 1 and 2 are what most people see without swiping.

**CLO picks needed:** the Daily Challenge question (shot 2), the story (7) and the Singlish phrase (8). Everything else uses words already approved: 阿嬤 a1 ma2, 阿公 a1 gong1 (Teochew), 恭喜 gung1 hei2 (Cantonese).

## 15-second preview video (storyboard)
Google Play takes a preview video as a **YouTube link** (public or unlisted, ads off), shown at the top of the listing. Record the screen in the installed app (phone screen recorder), then edit in CapCut. No voice-over is needed; use the app's own sounds or quiet music from CapCut's licensed library. Burn the captions in, since many people watch muted.

| Time | On screen | Caption |
|---|---|---|
| 0–2 s | Home, hero and headline (shot 1) | Your grandparents' dialects |
| 2–5 s | Tap Teochew → Flashcards → flip 阿嬤 | 阿嬤 a1 ma2 · grandma |
| 5–8 s | Daily Challenge: tap the right answer, it turns green | 10 questions a day |
| 8–11 s | Dictionary: type 恭喜, tap Hear it | Look up any word |
| 11–13 s | Demo account home: streak count | Keep your streak |
| 13–15 s | End card: logo, "tiagongSG · free, no ads" | Learn with your family |

Rules: show no Hokkien, no member data and no messaging. The words shown are only the approved ones above. Don't say "native speakers", and don't use "recorded" over the Hear it moment, since the voice is synthesised.

## When it's done
- [ ] 8 PNGs named `play-01.png` … `play-08.png`, uploaded in order.
- [ ] Unlisted YouTube video with ads off; link pasted into the Play listing.
- [ ] Tell the CMO, so `play-listing.md` can be ticked and its shot 1 caption updated to match.
