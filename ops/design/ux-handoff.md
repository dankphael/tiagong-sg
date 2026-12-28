# tiagongSG — UX Design & Engineering Improvement Spec (for Claude)

**Target site:** https://tiagongsg.com (Next.js App Router)  
**Audit date:** 2026-12-21 (Fresh desktop `1280×800` + mobile `390×844` audit)  
**Strategic context (read first!):**
- **Stage:** Super early beta trying to onboard initial contributors.
- **Primary goal:** Refine the archive **first** (turning AI drafts into human-verified words and real speaker audio), then serve learners and connect communities to clan associations & Sin Seh mentors.
- **#1 priority user group right now:** **Older Singaporean native speakers and volunteer contributors** recording voice clips (often on phones, often less comfortable with small text, OAuth logins, or multi-step flows) — plus younger family members helping them record.
- **Current reality:** `0%` real audio coverage across all 5 priority sets (`0/319` Hokkien, `0/338` Cantonese, `0/283` Teochew, `0/224` Hakka, `0/213` Hainanese; total `1,377` priority words, `3,011` total dictionary entries).

> **Instructions to Claude:**  
> Implement the changes below in priority order (**P0 → P1 → P2 → P3**). Keep the warm Nanyang heritage aesthetic (parchment `#f4ede1`, espresso signboard `#1b1511`, vermilion `#a3271f`, jade `#2f6b5a`, antique gold `#b8893b`/`#d9b46a`, Fraunces + Source Sans 3 + LXGW WenKai TC / Noto Serif SC). Do **not** redesign the brand identity — sharpen usability, accessibility, elder comfort, honesty, and contributor conversion.
>
> Replace or wire in the bundled assets in `./assets/` as specified in **Section 6 (Asset & Icon Replacement Plan)**.

---

## 0. Current Design System Tokens (Keep & Tighten)

Observed from `/_next/static/chunks/0_j_e2x57ljt5.css`:

| Token | Value | Contrast Notes |
| --- | --- | --- |
| `--color-bg` | `#f4ede1` | Primary parchment background |
| `--color-surface` | `#fffcf6` | Card surface |
| `--color-surface-warm` | `#efe6d6` | Secondary warm band/pill |
| `--color-border` | `#e3d7c3` | Subtle divider |
| `--color-border-medium` | `#cdb894` | Inputs / outlined controls |
| `--color-text` | `#1b1511` | ~15.8:1 on `#f4ede1` / `#fffcf6` |
| `--color-text-secondary` | `#5e4f3e` | ~6.7:1 on `#f4ede1` — **NEVER use on `#1b1511` dark bg (~2.0:1)!** |
| `--color-text-muted` / `--color-text-faint` | `#6e5b46` | ~5.6:1 on `#f4ede1`, ~5.3:1 on `#efe6d6` |
| `--color-primary` / hover | `#a3271f` / `#85201a` | White text on `#a3271f` = ~6.3:1 |
| `--color-gold` | `#b8893b` | ~2.6–2.9:1 on parchment — **decorative borders/icons ONLY, never text on light bg** |
| `--color-gold-light` | `#d9b46a` | ~9.4:1 on `#1b1511` (safe for text on dark!) |
| `--color-jade` | `#2f6b5a` | Verified / Teochew accent |
| `--color-dark` / `-2` / `-3` | `#1b1511` / `#2a1f18` / `#3a2a1e` | Header, signboards, footer |
| `--color-on-dark` | `#f1e4cc` | Primary text on dark |
| `--color-on-dark-muted` | `#b79a78` | ~6.7:1 on `#1b1511` — use this for secondary text on dark banners |
| Dialect tokens | Hokkien `#a3271f`, Cantonese `#6e2e4f`, Teochew `#2f6b5a`, Hakka `#845a15`, Hainanese `#2e5e7e` | Also suggest Foochow `#7a3f28` on `/associations` |

### Typography Upgrades for Older Contributors
Current scale: `body` `16px`, `.body-text` `15px`, `--text-xs: 13px`, `--text-sm: 14px`.
- Bump `.body-text` from `15px` → **`16px`** (`line-height: 1.65`).
- On `/contribute`, `/record*`, and `/dictionary` detail modals (contributor flows), use a **comfortable `17px–18px` body floor** and **`14px` minimum** for micro-labels/badges (never `12px–13px` critical instructions).
- Ensure `.input` is **`16px`** on all viewports (currently `15px` on desktop, `16px` only below `768px`).
- Add an optional simple **"Larger text (A+)"** toggle inside the Record/Contribute flow (toggling `html[data-text-size="large"]` bumping `--text-scale` by ~1.18×) so seniors can read Chinese characters and prompts comfortably without pinching/zooming.

---

## 1. P0 — Unblock Elder Contributors, Trust & Beta Honesty

### 1.1 Fix Hero Value-Prop Mismatch & Promote Contributing (`/`)
- **Problem:** The hero promises *"with words recorded by native speakers across Singapore"*, while `/community` reports **0% real audio coverage** across all 5 dialects. `"Record a word"` is buried below the fold (`y > 1400px` desktop, `y > 2300px` mobile).
- **Change:**
  - Rewrite hero subcopy to own the early beta honestly and turn urgency into a mission:
    - *"Help build Singapore's first community-recorded dialect archive — Hokkien, Teochew, Cantonese, Hakka and Hainanese. Currently **X of 1,377** priority words have real native voices."* (Bind `X` dynamically to real DB count!)
  - Make **contributing / recording** a co-primary above-the-fold CTA:
    - Primary button (solid vermilion `#a3271f`): **`Record a word →`** (or keep `Start learning →` + solid/high-emphasis `Record a word` side by side on desktop, stacked cleanly on mobile **above** the sticky bottom tabbar).
    - Secondary button (outlined): **`Learn a dialect`**
    - Tertiary subtle link (instead of a 3rd chunky pill with `×` dismiss): `New here? Take the 2-minute intro →`
  - Add a subtle live progress meter right beneath the hero CTAs or inside the `"Pick a dialect"` intro showing **real voices recorded so far** (`e.g. 0 / 1,377 priority words · Pick a dialect to add the first`).

### 1.2 Remove the Hard Wall on `/contribute` & Preserve `Record it` Context
- **Problem:**
  1. Clicking **`Record it`** on a `/dictionary` card (e.g. `lí-hó`, `s_15ema1b`) navigates to `/signin?next=%2Fdictionary` — **dropping the specific word ID**!
  2. Visiting `/contribute` signed out shows only a dead-end `"Sign in to contribute"` wall with zero preview of how easy recording is.
- **Change:**
  - **Fix deep-link redirect:** Update every card/modal `Record it` / `Record the real thing` link to preserve the word: `/signin?next=%2Fcontribute%3Frecord%3Ds_15ema1b` (or `/record/s_15ema1b`). After sign-in, land directly on that word's recorder!
  - **Redesign signed-out `/contribute` as an inviting "Try Recording Studio" preview** (using `./assets/illustrations/contribute-record-guide.webp` — bundled!):
    - Large friendly headline: `"Your voice keeps a dialect alive."`
    - **3 plain-English steps** (large numbered badges `1`, `2`, `3`, `17px+` text):
      1. Pick a word you know (Chinese characters + English shown big).
      2. Press the big red button & say it naturally (3–5 seconds).
      3. Play it back & send — done!
    - **Interactive Mic Test (no login required):** Let visitors test their microphone, record a 5-second local sample (stays strictly in browser memory, never uploaded), and hear themselves back before creating an account. This dramatically lowers anxiety for older speakers.
    - **Optional Guest Recording Queue:** Strongly consider letting anyone submit a recording *without* Google login into a `"Pending review"` moderation queue (with optional first name/alias + dialect + consent checkbox + simple spam rate-limit), so elders who don't remember passwords can still contribute immediately.
    - **New "Family Recording Link" CTA:** A prominent card right under the hero:
      - *"Have a parent or grandparent who speaks dialect? Create a simple 3-word WhatsApp link to record them in 60 seconds."*
      - Generates a shareable URL (e.g. `/family?dialect=hokkien&words=id1,id2,id3`) featuring ultra-minimal UI: 1 big word per screen, giant `64px+` Record button, `Next word →`, zero sidebars/menus/gamification clutter. Use `./assets/illustrations/family-whatsapp-invite.webp` as its `og:image`!

### 1.3 Fix `/signin` Barrier (Google-Only) + Privacy & Consent
- **Problem:**
  1. `/signin` only offers **Google Sign-In**. Older Singaporeans who don't know their Google password in a mobile browser, use Apple/WhatsApp primarily, or distrust third-party OAuth hit a complete dead-end.
  2. `/privacy` and `/terms` both return **HTTP 404**.
  3. `/signin` shows **zero consent/privacy notice**, even though the site collects Google profile info, user voice recordings, and publishes full member names + join dates on `/community` (`Just happened` feed).
- **Change:**
  - Add at least **one non-Google fallback**: passwordless **Email Magic Link** (e.g. Resend/Supabase/Auth.js magic link) — and/or allow guest submissions to moderation queue (see 1.2).
  - Add plain-language **Privacy & Voice Rights summary** directly under the sign-in button and beside every Record button:
    - *"Your voice is used solely for non-commercial Singapore dialect preservation. Choose whether to show your name, an alias, or stay anonymous. You can delete any recording or your account anytime."*
  - Create **real, short, readable `/privacy` and `/terms` pages** and link both in the global footer (`Explore` or a thin bottom legal bar).
  - **Fix public member privacy default:** On `/community` `"Just happened"` and `/member/[id]`, default public display to **first name or chosen alias** (never leak full email/last name unless opted in). Also replace the word `"joined"` spam with meaningful activity or concise summary when sign-ups are sparse.

### 1.4 Replace Empty Leaderboards with Founding Momentum (`/community` & `/community/leaderboard`)
- **Problem:** `"Top builders this week"` is empty, and `/community/leaderboard` shows empty weekly `Learners`/`Builders` boards (plus an unstyled browser-blue `#0000EE` link `"How to earn Builder points"`). An empty leaderboard makes the site feel abandoned to new visitors.
- **Change:**
  - During early beta (while `< 10` weekly contributors), replace the empty leaderboard tables with a warm **`"Founding Contributors — First 10 seats open"`** card featuring `./assets/illustrations/leaderboard-founding-voices.webp` (bundled!), highlighting the concrete next milestone (*"Help us record the first 100 Hokkien kopitiam & family words"*).
  - Fix the default browser-blue `#0000EE` link `"How to earn Builder points"` — style it with `color: var(--color-primary); text-decoration: underline; text-underline-offset: 3px; font-weight: 600;` (and ensure `min-height: 44px` tap area on mobile).
  - On `/community/people?show=sinsehs`, show a useful signed-out preview (e.g. `"3 Sin Seh mentors available across Hokkien & Cantonese"` or honest `"Recruiting our first Sin Seh mentors — fluent speakers can apply here"`), instead of hiding everything behind Sign In.

---

## 2. P1 — Critical Visual, Contrast, Layout & Accessibility Fixes

### 2.1 Fix Unreadable Dark-on-Dark Banner (`/learn/*`)
- **Bug:** Under Flashcards on `/learn/hokkien` (and other dialect learn pages), `<div style="color:#5E4F3E;font-size:13px;margin-top:2px">Test yourself with story scenarios</div>` sits on `#1B1511` dark background → **`~2.0:1` contrast (WCAG AA FAIL)**.
- **Fix:** Replace inline `#5E4F3E` with `var(--color-on-dark-muted)` (`#b79a78`, `~6.7:1`) and bump `font-size` to `14px`–`15px`. Remove inline color styles in favor of CSS utility classes.

### 2.2 Eliminate Ghost/Washed-Out `.fade-up` Page Loads & Tiled Paper Seam
- **Bug (verified visually on both `/associations` mobile and `/404` desktop!):**
  - `.fade-up` (`0.6s`) starts pages/sections at very low opacity, causing entire pages to render ghostly and washed-out immediately after navigation.
  - `paper-texture.webp` (`512px` tile) produces a **faint visible repeating grid seam** on desktop blank parchment areas (very noticeable on `/404`).
- **Fix:**
  - **Never gate above-the-fold content or whole pages behind `opacity: 0` fade-in.** Render hero, titles, and primary content immediately at `opacity: 1`. Reserve subtle micro-motion strictly for interactive feedback or below-the-fold reveals with `@media (prefers-reduced-motion: reduce)` turning all transforms/animations off.
  - Replace `/images/paper-texture.webp` with `./assets/textures/paper-grain.svg` (seamless `feTurbulence` with `stitchTiles="stitch"` — zero grid seams, tiny payload, zero HTTP round-trip if inlined as a CSS `data:image/svg+xml` URL).

### 2.3 Fix Mobile Sticky Bottom Tabbar Overlap (`/` at `390×844`)
- **Bug:** On `/` at `390×844`, `"New here? 2-minute intro"` (`y: 770..819.5`) and its dismiss `×` button (`y: 772.75..816.75`) sit partially behind the `61px` sticky `.tabbar` (`y: 783..844`).
- **Fix:**
  - Tighten mobile hero vertical spacing/illustration height slightly so the **entire hero headline + primary CTAs sit cleanly above `y: 760px`** on `390×844`.
  - Ensure `body` / page wrapper applies `padding-bottom: calc(64px + env(safe-area-inset-bottom))` at mobile breakpoints so no scrollable bottom element is ever obscured by `.tabbar`.

### 2.4 Fix Card & Modal Clipping Bugs (`/learn/*` & `/dictionary?word=...`)
1. **Flashcard back-face clipping (`/learn/*`):**
   - **Bug:** `.flashcard` uses a fixed `height: 260px` (desktop) / `220px` (mobile). Flipping entries like `lí-hó` clips the `Example` sentence and `Hear pronunciation` button past the bottom border!
   - **Fix:** Replace fixed `height` with **`min-height: 280px`** (mobile) / **`320px`** (desktop), and ensure the 3D flip uses CSS grid stacking (`display: grid` with both faces in `grid-area: 1 / 1`, toggling `pointer-events` / `visibility` instead of `position: absolute` overflow clipping) so the card container always expands cleanly to fit its tallest face!
2. **Dictionary modal bottom clipping (`/dictionary?word=s_15ema1b` at `1280×800`):**
   - **Bug:** Modal container is `680px` tall (`y: 60..740`); the `Comment` button (`y: 713.59..757.59`) overflows past the modal bottom edge on initial open.
   - **Fix:** Use `max-height: calc(100dvh - 48px); display: flex; flex-direction: column;` on the dialog shell, keep the header (title + close `×` button) fixed at the top, make the middle body `overflow-y: auto; flex: 1; padding-bottom: 24px;`, and keep a crisp sticky footer bar if desired (`Hear it` + `Record the real thing` at `>=48px` height!). Add subtle bottom scroll shadow when content overflows.

### 2.5 Fix Nested Interactive Elements (WCAG 4.1.2 Critical Violation)
- **Bug:**
  - `/dictionary`: **300 nested `<button>` elements** (`<button aria-label="View details for ...">` wrapping `Save this entry`, `Hear it`, `Record it`, `More`, `Comment`).
  - `/learn/<dialect>`: `<div role="button">` (`Flip card`) wraps 3 `<button>`s (`Report an issue`, `Hear it`, `Hear pronunciation`).
  - `/welcome` Step 2: `<div role="button">` (`Flip card`) wraps `<button>Hear it</button>`.
- **Fix (Standard Stretched-Link / Sibling Pattern):**
  - On `/dictionary`, change each card root to `<article className="dict-card relative">`. Put a single clean `<button>` or `<Link>` covering the **title/body header only** (or use a stretched `::after` pseudo-element for card click), and render the action bar (`Save`, `Hear it`, `Record it`, `More`, `Comment`) as **sibling** elements with `position: relative; z-index: 1;` outside the title button.
  - On `/welcome` and `/learn/*` flashcards, split each card into two sibling regions:
    - Top flip surface (`<button type="button" class="flashcard-flip-area">`) containing ONLY non-interactive prompt text (Chinese characters, romanisation, phonetic guide, `"Tap to flip"` hint).
    - Separate sibling footer action bar (`Hear it`, `Report an issue`, `Hear pronunciation`) sitting *outside* the flip button so screen readers, keyboard users, and shaky fingers never accidentally flip the card when pressing `Hear it`!

### 2.6 Semantic Landmarks, Headings & Image Optimization
- **Add `<main id="main-content">`** (plus a visually hidden `"Skip to content"` link) on **every single route** (currently `0` `<main>` landmarks across the entire site!).
- **Add `<h1>`** on `/learn/<dialect>` (currently `0` `<h1>` elements — make the dialect signboard title the `<h1>`, e.g. `Hokkien · 福建话`).
- **Fix heading skips:**
  - On `/about`, promote subsection titles (`A Heritage at Risk`, `What We Stand to Lose`, `How tiagongSG Helps`, `Founder Note`) from styled `<div>`/`<p>` to proper `<h3>` under `<h2>` so `h1 → h2 → h3` is valid.
  - On `/learn/<dialect>` Speed Round, remove duplicate `<h2>Speed Round</h2>` (use one heading).
- **Image delivery & alt text:**
  - **Stop serving `/images/hero-street-mobile.webp` on `1280×800` desktop!** Use `<picture>` or Next.js `getImageProps` / responsive art direction switching to `./assets/illustrations/hero-street-desktop.webp` at `min-width: 1024px`.
  - **Fix `w=3840` over-fetching:** Every `next/image` inside cards/modals (`dialect-*.webp`, `onboard-learn.webp`, `page-associations.webp`) needs accurate `sizes` attributes (e.g. `sizes="(max-width: 768px) 50vw, 220px"` for dialect cards, `sizes="(max-width: 768px) 100vw, 592px"` for `/welcome`), NOT default `100vw` requesting `w=3840`.
  - **Add meaningful `alt` text** to homepage hero, all 5 dialect cards, `/welcome` illustrations, and `/404` illustration (currently `alt=""` on nearly everything except `record-elder.webp` and `page-associations.webp`).

---

## 3. P2 — Page-by-Page UX & Visual Polish

### 3.1 Global Header, Nav & Footer
- **Top bar links (desktop):** Increase `Learn`, `Dictionary`, `Contribute`, `Community` vertical hit area from `38.5px` → **`44px`**.
- **Fix dynamic `Learn` href trap:** Currently clicking a dialect mutates the global `Learn` nav/tabbar link from `/learn` to `/learn/<dialect>` silently. Keep `Learn` always pointing to `/learn` (the 5-dialect hub), or add a clear `"All dialects"` breadcrumb chip at the top of `/learn/<dialect>`.
- **Brand logo mark:** Keep the original **`聽G / S講`** 2×2 chop design, upgraded for sharper legibility at `36–40px` using `./assets/icons/brand-seal.svg` (solid `#a3271f` vermilion fill, crisp `#f4ede1` inner border, high-contrast `#fffcf6` balanced 2×2 grid using `Noto Serif SC`/`LXGW WenKai TC` + `Fraunces`). Use `./assets/icons/brand-seal-app-icon.svg` for favicon/Apple touch icon.
- **Footer:** Add **`Privacy Policy` (`/privacy`)**, **`Terms of Use` (`/terms`)**, and **`How we write dialects` (`/how-we-write`)** links. Bump mobile footer link hit area from `42.5px` → **`44px`**.
- **Next.js RSC prefetch noise:** Consider `prefetch={false}` on non-primary links inside large lists/footers to cut down routine `?_rsc=...` `net::ERR_ABORTED` cancellations on slow mobile connections.

### 3.2 `/welcome` (2-Minute Intro)
- **Scroll reset on step change:** Choosing a dialect on Step 1 transitions to Step 2 **without scrolling to top** (`y` lands mid-card). Call `window.scrollTo({ top: 0, behavior: 'instant' })` on step change (or focus the new step heading).
- **Toast overlap on Step 3:** Completing the 3 greetings stacks three wide `+10 XP — greeting learned` banners across the top edge, covering the progress dots. Consolidate into **one compact top-right/bottom-center toast** (auto-dismiss after `2.2s`, never overlapping step indicators) and show earned total cleanly inside Step 3 (`+30 XP earned!`).
- **Center `Hear it` button & enlarge touch target:** Change from left-offset `103×38px` → centered **`min-height: 44px; padding: 0 20px;`** directly below `/lee ho/` with `./assets/icons/icon-hear-audio.svg`.
- **Replace blank Step 3 illustration box** (`onboard-listen.webp`) with the warm grandparent+grandchild recording illustration (`./assets/illustrations/welcome-complete-voices.webp` — bundled!) and pivot Step 3's secondary CTA directly into `"Now record 1 greeting with your family →"`!

### 3.3 `/learn` & `/learn/<dialect>`
- **Copy bug on `/learn` hub:** Cantonese card reads *"spoken by Cantonese and Hakka communities"*. Rewrite to describe Cantonese specifically (e.g., *"Guangdong / Hong Kong heritage — lively in old Chinatown, Cantonese opera and dim sum culture"*), since Hakka has its own card right below.
- **Topic pills off-by-one counts across ALL 5 dialects:**
  - Hokkien `Greetings`: pill `0/68` vs deck `Card 1 / 67`
  - Cantonese `Greetings`: `0/65` vs `Card 1 / 59`
  - Teochew `Greetings`: `0/65` vs `Card 1 / 63`
  - Hakka `Greetings`: `0/67` vs `Card 1 / 64`
  - Hainanese `Greetings`: `0/63` vs `Card 1 / 62`
  - **Fix:** Derive pill denominator and deck total from the **exact same filtered selector/array** (likely cards missing a required field or filtered out during deck construction are still counted in the topic badge!).
- **Merge 1-word micro-categories:** Categories like `Interrogative 0/1`, `Comparison 0/1`, `Singapore 0/1`, `Appearance 0/1` feel broken as standalone decks. Merge them into cohesive themes (e.g., `Everyday Questions`, `Describing People & Things`, `Local Singapore Life`) so each deck has `>= 8` cards.
- **Flashcard back-face formatting:**
  - Map raw enum `very_common` → **`Very common`** (and verify all frequency/register enums pass through a human-readable label map).
  - Center `Hear it` (`>=44px` height) on front face; keep TTS honesty caption readable (`14px`, `#5e4f3e`) with a direct subtle link beside it: **`Know the real voice? Record it →`**.
- **Fill in Blank grid gap:** 3 options sit inside a 2-column `.answer-grid`, leaving an orphan empty slot on row 2. Either add a 4th plausible distractor OR switch to a clean 1-column stack (even better for elder/mobile scanning!) or 3-column grid on desktop.
- **Review mode empty state (inverted copy!):**
  - When `0` cards are known/marked for review, it says *"All caught up! You've marked every card in this dialect as known."*
  - **Fix:** Distinguish 3 true states:
    1. `0 reviewed yet`: *"No cards to review yet. Flip a few Flashcards and mark ones you want to practise again."*
    2. `all known`: *"All caught up! You've marked all X cards as known."*
    3. `pending review > 0`: show the review queue.
- **Story Quiz Scene 1 options:** Replace unnatural replies for *"Chiah pa buay?"* (*"Wa ai chiah tua png loo"*, *"Wa ai khui liao"*, *"Boh lui lah"*) with realistic conversational responses (e.g., *"Buay, ai chiah!"* / *"Chiah liao, kamsia!"* / *"Jiak ba buey?"*) and clear feedback explaining why each answer works or doesn't.

### 3.4 `/dictionary` & `?word=...` Modal
- **Result count spacing bug:** Fix `"1 – 60 of 3011 phrase s"` (split JSX node before plural `s`). Render as one clean interpolated string: `` `${start}–${end} of ${total.toLocaleString()} ${total === 1 ? 'phrase' : 'phrases'}` ``.
- **Touch targets `<44px`:**
  - Desktop card actions: raise `Record it` (`38px`) and `More` (`37px`) to **`min-height: 44px`**.
  - Detail modal actions: raise `Suggest a correction` (`21.7px`), `Record the real thing` (`18.5px`), `Add your interpretation / pronunciation / example` (`39.5px`), `Suggest an edit` / `Flag issue` (`34.5px`) to **`>= 44px`** clickable areas (`py-2.5 px-3` pills/links).
- **Card action bar wrapping:** On desktop/mobile, `Comment` wraps awkwardly onto a second row below `Hear it` / `Record it` / `More`. Move secondary actions (`Add meaning`, `Add example`, `Suggest edit`, `Flag`, `Comment`) inside the `More` menu so the visible card footer is a crisp, single-row elder-friendly trio: **`[Hear it]`  `[Record it]`  `[••• More]`** (with Save bookmark top-right).
- **Signed-out `Comment` bug:** Clicking `Comment` currently pops a mismatched toast `"Sign in to save entries"`. Fix the toast copy to `"Sign in to leave a comment"` (or better, skip the toast since the inline panel already says `"Sign in to join the conversation"`).
- **Color contrast tweak:** Darken `Save this entry` icon color from `#8A7866` (`~4.25:1`) → `var(--color-text-muted)` (`#6e5b46`, `~6.2:1` on `#fffcf6`).
- **Badge icons:** Pair **`AI draft`** badge with `./assets/icons/icon-ai-draft.svg` and future human-recorded entries with jade **`Verified voice`** (`#2f6b5a`) + `./assets/icons/icon-verified-voice.svg` so archive refinement progress is instantly scannable!
- **Add "Needs voice" & "Verified only" filter chips** right under the search bar so:
  - Contributors can immediately filter to **"Needs a voice"** words they can record.
  - Learners can filter to **"Verified / Real audio"** as the archive grows!
- **Deduplicate A–Z sort:** Audit & merge duplicate Hokkien family entries currently appearing in A–Z sort (`a-hiann`, `a-kong`, `a-má`).

### 3.5 `/associations`
- **Replace bare `"S"` / `"N"` initial monograms** (visible in the screenshot beside `Singapore Hokkien Huay Kuan`!) with the 6 heritage chop seal SVGs bundled in `./assets/icons/`:
  - `Singapore Hokkien Huay Kuan` → `seal-hokkien.svg` (`福`, `#a3271f`)
  - `Teochew Poit Ip Huay Kuan` → `seal-teochew.svg` (`潮`, `#2f6b5a`)
  - `Singapore Kwangtung Hui Kuan` → `seal-cantonese.svg` (`广`, `#6e2e4f`)
  - `Nanyang Hakka Federation` → `seal-hakka.svg` (`客`, `#845a15`)
  - `Singapore Hainan Hwee Kuan` → `seal-hainanese.svg` (`海`, `#2e5e7e`)
  - `Singapore Foochow Association` → `seal-foochow.svg` (`榕`, `#7a3f28`)
- **Make phone numbers & WhatsApp clickable `tel:` / `https://wa.me/...` links** (currently plain text like `+65 6222 8212` and `+65 9653 7718` — terrible for mobile seniors!).
- **Increase link touch targets:** `mailto:` and `http://` links are currently `19.5px` high → style as pill/row buttons with **`min-height: 44px`**, aligned icons, and clear labels (`Call`, `WhatsApp`, `Email`, `Website`).

### 3.6 `/about`
- **Fix missing-space typo:** `<strong>Language Custodians</strong>focus` → `<strong>Language Custodians</strong> focus`.
- **Tighten reading measure:** Story paragraphs stretch to `750px` (~100+ characters/line on desktop). Cap prose blocks at **`max-width: 65ch`** for relaxed reading.
- **Contact UX for older volunteers:** Keep `raphaeleeingwi@gmail.com`, but add a **simple inline contact form** (Name, Email or Phone/WhatsApp, Dialect, Message) alongside a direct `mailto:` link so seniors don't have to figure out clipboard-copy email templates.
- **Sync live stat animation gracefully:** Show final real numbers immediately if `prefers-reduced-motion: reduce` is active (never trap screenshot/crawler/screen-reader users mid-count).

### 3.7 `/404`
- **Fix blank left illustration box** (verified visually on `final_step_56.png`) by wiring in `./assets/illustrations/404-empty-lane.webp` (bundled!) — and remove `.fade-up` so the heading, message, and buttons render crisply at `opacity: 1` immediately!

---

## 4. P3 — Linguistic Accuracy & Archive-Refinement UX

1. **Create `/how-we-write` (Romanisation & Character Guide):**
   - Document one clear standard per dialect so contributors and Language Custodians know what "correct" looks like:
     - Hokkien: POJ / Tâi-lô (stop mixing numeric tones like `sio2 sim1`, `pai2 she6`!) + optional Singlish phonetic guide (`/lee ho/`).
     - Cantonese: Jyutping.
     - Teochew: Peng'im.
     - Hakka & Hainanese: consistent documented standard + Traditional/Simplified display policy.
2. **Quarantine / Flag Obvious AI-Draft Errors Before Recruiting Custodians:**
   - Known examples spotted during audit: Cantonese character `唔识` inside Hokkien (`guán m tsia̍t`), questionable Hokkien `hui-tshia` (`畏痛`), Mandarin-like Hainanese `ni2 hau2` (`你好`).
   - Run an automated lint pass flagging:
     - Mixed numeric tones + diacritics inside the same dialect.
     - Cross-dialect character leaks (e.g. `唔`/`咗`/`喺` in Hokkien).
     - Duplicate headword entries.
     - Suspicious Mandarin pinyin matches in non-Mandarin dialects (e.g. `ni2 hau2`).
3. **Add a 1-Click "Fix This Word" Inline Editor (for Custodians & Volunteers):**
   - Prioritize **one 100-word "Core Family & Kopitiam" sprint** per dialect (starting with whichever dialect has the founder's strongest network) so the site visibly moves from `0%` → `10%` → `50%` → `100%` real audio!

---

## 5. Exact Copy Fixes Checklist

| Route | Current Copy / Bug | Replacement |
| --- | --- | --- |
| `/` hero subcopy | *"with words recorded by native speakers across Singapore"* | *"Help build Singapore's first community-recorded dialect archive — currently **X of 1,377** priority words have real native voices."* |
| `/about` | `Our Language Custodiansfocus` | `Our Language Custodians focus` |
| `/dictionary` count | `1 – 60 of 3011 phrase s` | `1–60 of 3,011 phrases` |
| `/learn/*` flashcard back | `very_common` | `Very common` |
| `/learn/*` Review (0 known) | *"All caught up! You've marked every card in this dialect as known."* | *"No cards to review yet. Flip a few Flashcards and tap 'Review again' on ones you want to practise."* |
| `/learn` Cantonese card | *"spoken by Cantonese and Hakka communities"* | Focus on Cantonese only (keep Hakka on its own card). |
| `/dictionary` Comment (signed out) | Toast: *"Sign in to save entries"* | Remove duplicate toast or change to *"Sign in to leave a comment"* |
| `/community/leaderboard` | Default blue `#0000EE` link | Theme primary `#a3271f` underlined link (`>=44px` tap target) |
| `/privacy`, `/terms`, `/how-we-write` | HTTP 404 | Live concise pages linked from footer |

---

## 6. Asset & Icon Replacement Plan (`./assets/`)

### Ready-to-Use SVG Assets (Included in This Folder!)

| File in `./assets/` | Replaces / Where to Use | Implementation Notes |
| --- | --- | --- |
| `icons/brand-seal.svg` | Header & footer `聽G / S講` mark (keeps original 2×2 `S` & `G` design, crisper contrast & balance) | Render at `38×38`–`40×40` (header) and `34×34` (footer) so all 4 characters stay crisp. Uses `Noto Serif SC`/`LXGW WenKai TC` + `Fraunces` (already loaded on site); convert text to `<path>` outlines if exporting as a standalone static favicon! |
| `icons/brand-seal-app-icon.svg` | Favicon / Apple Touch Icon / PWA manifest | `512×512` dark-espresso rounded badge wrapping crisp vermilion `聽G / S講` seal. |
| `icons/seal-hokkien.svg` | Bare `"S"` on `/associations` Hokkien card | `44×44` or `48×48` square chop (`福`, `#a3271f`), matches footer badge! |
| `icons/seal-cantonese.svg` | Bare `"S"` on `/associations` Kwangtung card | `44×44` or `48×48` (`广`, `#6e2e4f`). |
| `icons/seal-teochew.svg` | Bare `"T"` on `/associations` Teochew card | `44×44` or `48×48` (`潮`, `#2f6b5a`). |
| `icons/seal-hakka.svg` | Bare `"N"` on `/associations` Hakka card | `44×44` or `48×48` (`客`, `#845a15`). |
| `icons/seal-hainanese.svg` | Bare `"S"` on `/associations` Hainan card | `44×44` or `48×48` (`海`, `#2e5e7e`). |
| `icons/seal-foochow.svg` | Bare `"S"` on `/associations` Foochow card | `44×44` or `48×48` (`榕`, `#7a3f28` — distinct from Hokkien `福`). |
| `icons/icon-record-mic.svg` | `Record it` / `Record a word` buttons | `20×20`–`24×24`, `currentColor`, crisp 2px stroke. |
| `icons/icon-hear-audio.svg` | `Hear it` / `Hear pronunciation` buttons | `20×20`–`24×24`, `currentColor`. |
| `icons/icon-family-link.svg` | New WhatsApp Family Recording Link CTA | `20×20`–`24×24`, `currentColor`. |
| `icons/icon-verified-voice.svg` | New jade `Verified voice` archive badge | Pair with `#2f6b5a`. |
| `icons/icon-ai-draft.svg` | `AI draft` badge on dictionary/flashcards | Pair with muted `#6e5b46` border/text so users intuitively see it's editable. |
| `textures/paper-grain.svg` | Replaces tiled `paper-texture.webp` | Eliminates the visible `512px` grid seam on desktop parchment. Use via `background-image: url('/textures/paper-grain.svg'); background-repeat: repeat; background-size: 256px 256px;` (or inline data URI in CSS). |

### Generated Watercolor Illustrations (Ready in `./assets/illustrations/`!)
All 6 cohesive Nanyang watercolor-and-ink illustrations have been generated, visually verified (zero text/watermarks, unified `#f4ede1` parchment palette), and converted to optimized `.webp` (`q=82`). Copy them into `public/images/` and wire them into `next/image` with accurate `sizes` and `alt` attributes (see `IMAGE_PROMPTS.md` for suggested `alt` text and regeneration prompts):

1. `assets/illustrations/hero-street-desktop.webp` (`16:9`) → Desktop `>=1024px` hero (replaces `hero-street-mobile.webp` stretched on desktop!).
2. `assets/illustrations/404-empty-lane.webp` (`4:3`) → Fixes blank left box on `/404`.
3. `assets/illustrations/welcome-complete-voices.webp` (`4:3`) → Fixes blank box on `/welcome` Step 3 (`onboard-listen.webp`).
4. `assets/illustrations/contribute-record-guide.webp` (`4:3`) → New signed-out `/contribute` welcoming elder recording hero.
5. `assets/illustrations/leaderboard-founding-voices.webp` (`4:3`) → New `"Founding Contributors"` state replacing empty weekly leaderboard.
6. `assets/illustrations/family-whatsapp-invite.webp` (`16:9` / `1.91:1`) → `og:image` + card art for the new WhatsApp Family Recording Link flow.

---

## 7. Implementation Verification Checklist (for Claude to Run After Edits)
- [ ] Run desktop (`1280×800`) and mobile (`390×844`) Playwright/browser checks across `/`, `/welcome`, `/learn`, `/learn/hokkien`, `/dictionary`, `/dictionary?word=s_15ema1b`, `/singlish`, `/associations`, `/community`, `/community/leaderboard`, `/contribute`, `/about`, `/signin`, `/privacy`, `/terms`, `/404`.
- [ ] Assert **0 nested interactive elements** (`button button`, `[role="button"] button`, `a button`).
- [ ] Assert **exactly 1 `<main>`** and **1 `<h1>`** per route.
- [ ] Assert **every interactive control `>= 44×44px`** on mobile (and key CTA buttons on desktop).
- [ ] Assert **WCAG AA contrast `>= 4.5:1`** on all body/secondary text (especially `#1b1511` dark banner!).
- [ ] Assert `Record it` preserves word ID across `/signin?next=...` and returns directly to that word's recorder.
- [ ] Assert `/privacy`, `/terms`, `/how-we-write` return `HTTP 200`.
- [ ] Assert hero CTAs sit completely above mobile `.tabbar` (`y < 783px` on `390×844`).
- [ ] Assert flipped `.flashcard` never clips example sentence or audio button.
- [ ] Assert `/dictionary?word=...` modal `Comment` & action controls are cleanly reachable/unclipped at `1280×800`.
- [ ] Assert zero blank illustration containers and zero `opacity < 1` ghost text on initial load.
- [ ] Assert `prefers-reduced-motion: reduce` disables transitions/stat count-up cleanly.
