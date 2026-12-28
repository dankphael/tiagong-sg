# Site copy review (tiagongsg.com, 20 Dec 2026)

I walked the live site signed out, on 20 Dec, as a first-time visitor from each audience: a **grandparent** (speaks dialect, reads English slowly), a **parent** (half-remembers it), and a **student** (curious, impatient, on a phone). I read every page and changed nothing.

Each item names the page and the exact current text, then gives the problem and a proposed replacement. **P1** = fix first: it's untrue, or it stops people at the door. **P2** = clearer. **P3** = polish. Rules followed: [brand-voice.md](brand-voice.md).

## P1: untrue or off-putting

| # | Page | Now | Problem | Proposed |
|---|---|---|---|---|
| 1 | Home hero | "…with words recorded by native speakers across Singapore, then add your own voice." | Not true yet. The Community page shows **0%** real audio in every dialect, and "Hear it" says "Synthesised voice". (The GM sent this to the CTO on 19 Dec; it's still live today.) | "Learn Hokkien, Teochew, Cantonese, Hakka and Hainanese, then help fix the words and record them in your own voice." |
| 2 | Footer (every page) | "Learn a word, hear it from a native speaker, record your own." | Same claim, on every page. | "Learn a word, check it with your family, record how they say it." |
| 3 | Dictionary, default list | The first results a visitor sees include garbled entries, e.g. "guán loo--e 我老的 *Oh my goodness!*", "guán aiuē 我爱", "sio2 sim1" filed under Hokkien. | First impressions decide trust. A Hokkien speaker sees errors in the first screen and leaves. | (CTO + CLO) Sort the default list to show the CLO-checked core words first (greetings, family, food), or show a search box and a few popular words instead of the whole list. Send these entries to the CLO's audit. |
| 4 | Community, "Real audio coverage" | "0% · 0/319" for every dialect | Honest, but reads as "nothing here". | Turn it into an invitation: "No one has recorded Hokkien yet. Be the first voice: pick a word below." Show the bar only once a dialect has recordings. |
| 5 | Community, "These words still need a voice" | "chiah-pá-buē" | It differs from the CLO's correction (tsia̍h-pá-buē), which our week-1 posts use. | Lands with the CLO's dictionary fixes (PR #39). Until then, our posts and this page disagree. |
| 6 | Dictionary heading | "1–60 of 3011 phrases" | Fine, but the store listing and calendar say "more than 1,300". | (CMO) Update `play-listing.md` to "about 3,000 words and phrases" when submitting. Noted here so it isn't missed. |

## P2: confusing words

| # | Page | Now | Problem | Proposed |
|---|---|---|---|---|
| 7 | Home, intro, learn: dialect cards | "about 40%", "~22% of Chinese Singaporeans" | 40% of what? Today, or their grandparents' generation? There's no source, and the percentages are a quiz none of our audiences asked for. | Either "Hokkien · the most common dialect group in Singapore" with a source link, or drop the numbers. If kept: "about 40% of Chinese Singaporeans have Hokkien roots (Census 2020)". The CLO or CTO should check the figure. |
| 8 | Header logo | "听讲方言" | Nice, but no English. Parents and students don't know what *tiagong* means. | About page FAQ: add "What does tiagong mean? It's Hokkien for 'I heard (people) say' (听讲)." `[CLO check]` |
| 9 | Intro and sign-in | "A language lost is a worldview lost." | Mournful, and abstract for a grandparent. Brand voice: hopeful, not mournful. | Intro: "Pick the dialect your family speaks. You can try the others any time." Sign-in: "Keep your streak and the words you've learned, on any phone." |
| 10 | Footer tagline | "乡音无改 · A language lost is a culture lost." | Same tone problem. The English isn't a translation of the Chinese, which confuses bilingual readers. | "乡音无改 · Keep the sound of home." `[CLO check: is this a fair gloss?]` |
| 11 | Learn, game list | "Fill in Blank", "Reverse Cards", "Speed Round · 60s rapid fire" | "Reverse Cards" means nothing to a grandparent; "rapid fire" is jargon. | "Fill in the blank", "English to dialect", "Speed round: 60 seconds". |
| 12 | Learn, word card | "very_common", "interjection", "[li˧˥ ho˧˥]" | A database label (with an underscore), a grammar term and phonetic symbols shown to every learner. | Show "Common word". Move part of speech and IPA behind "More details". |
| 13 | Learn, word card | "Synthesised voice — no community recording yet" | Accurate but technical. | "Computer voice for now. Know how it sounds? Record it." (links to Record it) |
| 14 | Learn, categories | 30 categories, including several with 1–2 words ("Interrogative 0/1", "Comparison 0/1", "Exclamation 0/1") | Too many choices on a phone; "Interrogative" is jargon. | Show the 8 biggest by default ("Greetings, Family, Food, Numbers, Daily life, Feelings, Time, Hawker") and put the rest under "More topics". Rename "Interrogative" to "Questions". |
| 15 | Community heading | "The tiagongSG kampung" | Charming for parents; fine. But "Builders", "Leaderboard", "Top builders" and "XP" all mean the same kind of points. | Pick one word for people who add things ("Builders" is fine) and one for points ("points", not "XP", anywhere a grandparent reads it). |
| 16 | Contribute (signed out) | "…earns Builder points." / "Each one earns XP and climbs you up the weekly Builders board." | Points first, purpose second. A grandparent doesn't care about a board. | "Your voice, your family's words. Record how a word sounds, add a word we're missing, or share how you'd use it. Everything you add is credited to you." Sign-in button: "Sign in to add your words". |
| 17 | Sign-in bullet | "Connect with Sin Sehs and fellow learners" | "Sin Seh" is unexplained here, and the app is going to all ages (Families policy): don't lead with meeting strangers. | "Learn alongside your family and other learners". Explain Sin Seh where it's used: "Sin Seh (先生): a fluent speaker who helps learners". |
| 18 | Associations | "Huay Kuan 会馆" above the title | Fine for grandparents; parents and students may not know it. | Keep it; add one line under the title: "Clan associations (huay kuan) bring together families from the same home town in China." |

## P2: weak or missing calls to action

| # | Page | Now | Problem | Proposed |
|---|---|---|---|---|
| 19 | Home hero | "Start learning" · "Search the dictionary" · "New here? 2-minute intro" | Three choices of equal weight; the newcomer path is the faintest. | Keep "Start learning" as the main button; make the intro link "New here? Start with a 2-minute tour". |
| 20 | Home, "Words start as drafts" band | "Record a word" | No "why should I care" for a grandparent. | Add a line above the buttons: "Grew up speaking it? Your voice can be the one every learner hears." |
| 21 | Home | (missing) | Nothing speaks to parents: "can my kids use this with me?" | A short band: "Learn together. Ten minutes after dinner: you and your kids do the Daily Challenge, then try the words on Ah Ma." Button: "Try today's challenge". |
| 22 | Learn, dialect page | "Choose another game" / "Ready for a challenge? Test yourself with story scenarios" | Fine. But there's no first step for a total beginner. | Top of page, for signed-out visitors: "New to Hokkien? Start with Greetings: 10 cards, 2 minutes." |
| 23 | Dictionary | "+ Add a new word" top right | Good. Each word row has "Hear it · Record it · More · Comment": four actions on every row is a lot on a phone. | Keep "Hear it" and "Record it" visible; put "Comment" inside "More". |
| 24 | Singlish | "Flashcards · Smart Search" | "Smart Search" is a feature name. | "Look up a phrase". |
| 25 | Singlish | "Every time you say 'walao' or 'paiseh', you're speaking dialect" | Lovely. It's buried at the bottom. | Move it up, under the heading, as the hook for students. Button: "Learn the dialect behind your Singlish" (links to Learn). |

## P3: polish

| # | Page | Now | Proposed |
|---|---|---|---|
| 26 | Learn, Hainanese card | "known for Hainanese chicken rice!" | "home of the kopitiam coffee and Hainanese chicken rice we all grew up with" (no exclamation mark). |
| 27 | Learn, Hakka card | "The 'guest people' language — Hakka communities are known for resilience and migration." | "Hakka (客家) means 'guest families': communities who moved often and kept their language wherever they went." `[CLO check]` |
| 28 | Page titles | /contribute, /signin, /welcome and / all show just "tiagongSG" in the browser tab | See `seo-and-sharing.md` (next PR). |
| 29 | Sitewide | Em dashes in body copy ("cultural preservation — no paywalls") | House style elsewhere is short sentences; replace them with a full stop or a colon as pages are touched. |

## Not in this list
Signed-in pages (profile, messages, member pages) and the admin and custodian screens: I can't see them signed out, and I won't sign in with anyone's account. Worth a second pass on a demo account.

## For the Engineer ("plainer labels")
Items **11–17, 22–24 and 26–27** are label and UI-text changes. Items 1–2 (hero and footer) may already be with the CTO. Item 3 needs the CLO. Item 7 needs a source check.
