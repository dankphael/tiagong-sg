# UX handoff: what's done, what's new, who builds it

The owner's spec is `ux-handoff.md` (22 Dec 2026). Its assets are in `public/images/`, `public/icons/ui/` and `public/textures/`. Most of it was audited on the live site, where our drafts aren't merged yet. **Check the "already drafted" list before building anything.**

## Already drafted (check against the spec, fix only what differs)

| Spec | PR |
|---|---|
| 1.1 honest hero, live count | #113, #128 (new text and button order below) |
| 1.2 guest recording, family link | #115, #110, #134, #135 |
| 1.3 /privacy, /terms, consent note | #49, #93/#112, #98 |
| 1.4 Founding Contributors, blue link | #117, #108 |
| 2.1 dark banner | #74, #76 |
| 2.3 hero above the tab bar | #99 |
| 2.4.1 flashcard clipping; 2.5 nested buttons | #120, #105 |
| 2.6 image sizes, alt text | #108 |
| 3.2 scroll, toasts, Hear it | #122, #120 |
| 3.3 counts, small topics, Fill in Blank, Review, very_common | #116, #124, #123, #85 |
| 3.4 result count | #109 |
| 3.6 "Custodiansfocus" | #82 |
| 4.1 /how-we-write | #119 (#104) |
| 4.2 wrong readings | #38, #39, #41, #52, #102, #106 |
| A+ text size | #127 |

## Where the spec and an earlier decision differ

- **Hokkien is Tâi-lô only**, not "POJ / Tâi-lô" (owner, 19 Dec).
- **Family links keep their private random token** (#110). No word ids or dialect in the URL.
- **"Verified" means two custodians.** A recording alone gets "Real voice" with the jade icon; "Verified" is only for checked words.
- **Consent text stays the #98 / #135 wording**, because each line has been checked against what the site does.
- **Hero text drops the word "first"** ("Singapore's first…"): we can't show it's true. The rest is as written.
- **Waiting on the project email:** email sign-in link, and the /about contact form.

## New work

**Engineer: home, shell, dictionary**
1. Hero (1.1): spec text without "first", live count and progress line. "Record a word" main, "Learn a dialect" outlined, intro as a plain link. `hero-street-desktop.webp` from 1024px.
2. Shell (2.2, 2.6, 3.1): no fade-in on first-screen content, reduced motion, `paper-grain.svg`, one `<main>` and a skip link on every page, 44px nav and footer links, footer links to /privacy, /terms and /how-we-write, Learn always goes to /learn, new seal and app icon, prefetch off on long lists.
3. Text (0): 16px body and inputs, 17–18px in recording and word details, 14px minimum.
4. Dictionary (2.4.2, 3.4): modal scrolls with fixed header and action bar, 44px targets, card row is Hear it / Record it / More, comment message, icon contrast, badges, "Needs a voice" and "Checked" filters.
5. Public names (1.3): first name by default, or the chosen nickname / no name. Extends #117.

**Engineer 2: integration branch, then the other pages**
1. Push `integration/next`: every open PR merged as in #107. New UX PRs use it as their base.
2. /learn (2.6, 3.3): one h1, duplicate heading, "Know the real voice? Record it" link, checked Story Quiz (#86) switched on for Hokkien and Cantonese.
3. /welcome (3.2): new Step 3 picture and "Now record 1 greeting with your family".
4. /associations (3.5): six seals, tap-to-call, WhatsApp, 44px buttons.
5. /about (3.6), /404 (3.7), leaderboard picture (1.4), honest signed-out Sin Seh preview (1.4).
6. Last: the spec's section 7 checklist on `integration/next`, at 1280×800 and 390×844.

**CTO: recording (after #135's fixes)**
1. "Record it" keeps the word through sign-in (1.2).
2. Signed-out /contribute: picture, three steps, a mic test that never leaves the phone, guest recording, family link card (1.2).
3. `family-whatsapp-invite.webp` as the share picture for family links (generic text, no names).
4. A quick "Fix this word" editor for custodians (4.3), building on #87 and #94.

**CLO:** duplicate Hokkien family entries (a-hiann, a-kong, a-má); the automatic checks in 4.2; Cantonese card text; whether the Kwangtung seal should be 廣 instead of 广; Chinese for new lines.

**CMO:** review all new English against the voice guide.

## Notes on the assets

- The seals and app icon use live text. An SVG loaded as an image can't use the site's web fonts, so **convert the characters to outlines** first.
- `ux-image-prompts.md` has the suggested alt text. Leave pictures decorative (`alt=""`) only where the text beside them says the same thing.
