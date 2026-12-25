# Search and sharing copy (page titles, descriptions, word share cards)

This brief is for the CTO. It covers what each main page should say in Google results and in link previews (WhatsApp, Facebook, Telegram), plus a share card for single words. Written 20 Dec 2026 against the live site and `src/app/**/layout.js`.

## Rules used
- **Title:** under about 60 characters including the " — tiagongSG" suffix the site already adds, with the words people actually search first ("Hokkien", "dictionary", "learn").
- **Description:** under about 155 characters, longer gets cut off in Google. Plain words, a reason to click, true today: no "recorded by native speakers" (see `site-copy-review.md` #1).
- **Link previews:** a WhatsApp preview shows the Open Graph title, description and image, so each page sets `openGraph` too. The root layout currently uses "Preserve Singapore's Chinese dialect heritage" for every preview, which says nothing about what you can do here.

## Main pages

| Route | Title (before " — tiagongSG") | Meta and preview description |
|---|---|---|
| `/` | Learn Hokkien, Teochew & Cantonese *(the home page should show the full title "Learn Hokkien, Teochew & Cantonese \| tiagongSG", not the bare "tiagongSG")* | Learn Hokkien, Teochew, Cantonese, Hakka and Hainanese with your family: games, a dictionary of 3,000 words, and your own recordings. Free, no ads. |
| `/dictionary` | Hokkien, Cantonese & Teochew Dictionary | Look up Hokkien, Teochew, Cantonese, Hakka and Hainanese words by English, Chinese or romanisation, and add how your family says them. |
| `/learn` | Learn a Dialect: Games and Flashcards | Daily 10-question challenges, flashcards and story quizzes in Hokkien, Teochew, Cantonese, Hakka and Hainanese. Free, no ads, made in Singapore. |
| `/learn/[dialect]` | Learn {Dialect} | Learn {Dialect} the way Singapore speaks it: greetings, family, food and hawker words, with flashcards, quizzes and a daily challenge. Free. |
| `/community` | Community: Record and Fix Dialect Words | See what Singaporeans are adding and recording in Hokkien, Teochew, Cantonese, Hakka and Hainanese, and add your own family's words. |
| `/about` | About: Why We Built tiagongSG | A free, non-commercial project to keep Singapore's Chinese dialects spoken. How words are drafted, checked by speakers and recorded. |
| `/singlish` | Singlish Words from Hokkien and Cantonese | Walao, paiseh, bojio: everyday Singlish comes from Hokkien, Teochew and Cantonese. See where each phrase comes from and what it means. |
| `/contribute` | Add a Word or Recording | Grew up speaking a dialect? Add a missing word, fix one, or record how it sounds. Everything you add is credited to you. |
| `/welcome` | Start Here: a 2-minute Tour | New to tiagongSG? Pick your family's dialect and learn your first words in two minutes. |

- **Image:** keep `og-image.jpg` for every page. A version with the headline on it ("Hear the dialects your grandparents spoke") would make previews clearer, and the CMO can draft one in Canva.
- **Not to be indexed:** `/signin`, `/profile`, `/messages` and `/member/*`. The Families policy also argues against search engines listing member pages; the CTO should check `robots.js`.
- **Notes:**
  - The Community description drops "find a Sin Seh" because of the all-ages and Families policy (see `play-listing.md`).
  - The home description says "a dictionary of 3,000 words": the dictionary page showed 3,011 phrases on 20 Dec. Round down as the number changes, and never round up.

## Share card for a single word

**This needs a page per word first (a CTO decision).** Today a word only opens as a pop-up inside `/dictionary`, so a shared link can't preview that word. The proposal: `tiagongsg.com/word/{id}` (or `/dictionary/{dialect}/{slug}`), with the word shown as the page's main content and a link back to the dictionary. Each word page is also a page Google can list, for searches like "Hokkien for have you eaten".

What a WhatsApp preview should show:

- **Title:** `{headword} {romanisation}: "{English meaning}" in {Dialect}`
  - e.g. `食飽未 tsia̍h-pá-buē: "Have you eaten yet?" in Hokkien`
- **Description**, picked according to the word's state:
  - When it has a recording: `Hear how a Singapore speaker says it, then try it on your family. Free on tiagongSG.`
  - With no recording yet: `Know how your family says it? Record it and every learner will hear your voice. Free on tiagongSG.`
  - Unchecked AI draft (most words today): add `(AI draft: help us check it)`. Shorten the line before it if needed so the whole description stays under 155 characters.
- **Image** (1200×630, generated per word):
  - cream background with the dialect's seal colour as a band;
  - the characters large, the romanisation and meaning below;
  - "tiagongSG · {Dialect}" in the corner;
  - an "AI draft" tag if unverified.
  - No member names or photos. If it ever shows "recorded by", it needs that member's consent.
- **Share button text on the word:** "Send to family" (opens the phone's share sheet). The shared message is pre-filled:
  ```
  Do you say it like this? {headword} {romanisation}: "{meaning}" ({Dialect}). {link}
  ```
  Add `?from=share` to the link so the referral count can see shares (a label to add to the CTO's fixed list).

## For the CLO
Romanisation in titles and share cards comes straight from the dictionary, so it improves as the CLO's fixes land. Nothing here needs a separate check.
