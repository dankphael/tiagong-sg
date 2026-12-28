# Play screenshots: are they ready to take?

I checked the 8 screenshots in `play-listing.md` against the live tiagongsg.com on 20 Dec 2026, in the built-in browser at phone size (375 × 812), signed out, changing nothing. Capture size stays 1080 × 1920 (9:16). Captions are unchanged from the listing; 6 words max.

**Short answer: none of the 8 is ready today.** Two problems block almost all of them: the home page's "recorded by native speakers" claim, and dictionary entries that look wrong to a speaker. Both have open PRs. Screenshots 5 and 6 also need a demo account, which I didn't use.

## Screenshot by screenshot

| # | Caption | Live page | Ready? | Must change first | Fixed by |
|---|---|---|---|---|---|
| 1 | Hear the dialects your grandparents spoke | `/` (home, hero) | **No** | (a) The hero still says "with words recorded by native speakers across Singapore", which is untrue; real audio is 0%. (b) At phone size the hero picture area shows as a large, mostly empty dark block above the headline. Check that the street illustration loads on mobile, or crop the shot to start at the headline. (c) The dialect cards below the hero say "about 40%" with no source (copy review #7). | #31 (soften claims) for (a). (b) is not in any open PR: CTO. (c) copy review, PR #53 |
| 2 | 10 questions a day | `/learn/teochew?mode=daily-challenge` | **Not yet** | (a) On a phone, the question sits below seven game tiles, so the shot has to be taken scrolled to the question. (b) The question I got was "Third 第三" with answer options that the CLO hasn't checked (e.g. "di6 suan1"). Pick a question with a CLO-approved word, or wait for the fixes. (c) "Synthesised voice — no community recording yet" appears under the question; fine to show (honest), but it's cluttered, and the plainer wording is coming. | #38, #39, #41 (dictionary fixes and withdrawing broken entries); Engineer's "plainer labels" work for (c) (no PR open yet) |
| 3 | Words for the whole family | `/learn/teochew` → Flashcards → Family (46 cards) | **Close** | Flip a CLO-approved card: Teochew 阿嬤 a1 ma2 (approved) or 阿公, but only once #39 lands, since it still shows `a1 kong1`. Hide the "very_common", part-of-speech and IPA lines or crop them out (copy review #12). | #39 (阿公 a1 gong1); #44 (readable romanisation names); Engineer labels |
| 4 | Look up any word | `/dictionary` | **No** | (a) The first screen of results includes entries a speaker would call wrong, e.g. "guán aiuē 我爱", "sio2 sim1" labelled Hokkien. (b) Searching via the address bar (`?q=grandmother`) doesn't filter, so the screenshot must be set up by typing in the search box. (c) Show one word with its "AI draft" label, "Hear it" and "Record it". Keep the label: it's honest and the Families/AI-draft policy needs it. | #41 (withdraws 155 broken entries); #38 (standard romanisation labels); #39; a default sort showing checked words first is not in any PR (copy review #3) |
| 5 | Add your family's voice | Record it (needs sign-in) | **Not checked** | Needs a demo account and a demo recording: no member's voice or name may appear. Check that the record screen fits a phone without scrolling. | Demo account: owner/CTO |
| 6 | Keep your streak going | Signed-in home (streak, level) | **Not checked** | Needs a demo account with a few days' streak. "XP" and "Beginner · 100 XP to Learner" show to signed-out learners too; plainer points wording is pending. | Demo account; Engineer labels |
| 7 | From kopitiam to family dinner | Story Quiz | **No** | `?mode=story-quiz` doesn't open the Story Quiz (it opens Flashcards), so reach it by tapping the tile. Story text and answers have not had a CLO check; check one story before using it. | CLO check of one story (no PR); #38/#39/#41 for its words |
| 8 | Dialect you already speak | `/singlish` | **Nearly** | The page looks good at phone size. Show a flashcard rather than the top banner (e.g. "Bo Liao 無聊", whose Hokkien origin needs a CLO check). "Smart Search" → "Look up a phrase" if the Engineer's labels land first. | CLO check of the chosen phrase; Engineer labels |

## Order to take them

1. When **#31, #38, #39 and #41** have merged and deployed: re-check shots 1, 3 and 4 and take them.
2. Shots 2, 7 and 8: pick specific CLO-approved questions, cards and phrases, then take them.
3. Shots 5 and 6: once a demo account exists (the CTO can create one; never use a real member's account).
4. After the Engineer's label PRs: retake any shot that shows old labels.

## Other notes
- There's a bottom tab bar on every page at phone size. Keep it in the shots, as it shows "works like an app". Crop the browser's address bar out, or take the shots in the installed home-screen app, which has no address bar.
- No Hokkien in the screenshots until the owner confirms the Tâi-lô decision is final (`play-listing.md`). Teochew, Cantonese and Singlish shots are safe sooner.
- **Engineer's mobile PRs:** none were open at the time of writing. Re-check this table once they appear.
