# Family Recording Link: design

Owner: CTO. Status: **approved by the GM on 2026-12-21 (owner can reverse); built in this PR.** Source: `ops/status/elder-first-plan.md` and the 2026-12-21 line in `ops/decisions.md` (it replaces the 2026-12-20 "no invite links" line).

> **Changed by the owner, 2026-12-21: no waiting for approval.** A poor recording isn't a reason to hold it back: community votes sink and hide bad ones. If the speaker says **Yes** to learners hearing them, each clip is **public as soon as it's sent**. If they say **No**, it's held for checkers and is **never public**. Recordings from guests with no account (`/record`) are still held.

## What it does

1. **A signed-in member makes a link:** Profile → "Record with your family" → choose the dialect → **Make a link**. They send it on WhatsApp. The member must be 13+ and must have agreed to the terms.
2. **The older speaker opens the link** on their own phone or the member's, with **no sign-in**. They see:
   - **A consent screen in big text:** who can hear the recordings, and that Yes means straight away; "I am 18 or older"; how to delete.
   - **One word per screen:** big characters and the English meaning, with the romanisation small. Huge **Record / Stop / Redo** buttons, then **Send** or **Skip**, and an A− / A+ text-size control.
   - **A thank-you screen at the end.**
3. **The speaker's answer decides:** Yes → public at once, like a member's own recording. No → held for admins and that dialect's custodians, never public.
4. **The member who made the link owns the clips.** They can play and delete any of them, and close the link.

## Who can do what

| | Can |
|---|---|
| Link maker (member, 13+, agreed to the terms, account active) | make up to 3 open links at a time and 10 a day; see, play and delete every clip from their links; close a link |
| Speaker (no account) | must confirm they're 18 or older; record, redo, skip; stop any time |
| Custodian of that dialect, or admin | hear the held No clips; keep for checking or reject (deleted); remove a public clip |
| Everyone else | hear, vote on and (members) report public clips; nothing from a speaker who said No |

## Children

- **The speaker must be an adult.** The consent screen has a separate "I am 18 or older" button. If someone taps "I'm under 18", the page stops with "Please ask an adult in your family to record. Thank you!" and nothing is saved. We can't verify this, as with the age question at sign-up; for a Yes clip the backstop is Report and admin removal after it's public; for a No clip, a checker who hears a child rejects it.
- **The link maker can be any member 13+.** A teen recording a grandparent is the main use.
- **Credit:** the default is the neutral **"A tiagongSG family"**. An adult maker (18+) can choose instead **"{display name}'s family"**, or **"Recorded at {place}"** for a centre session (`family_links.credit_place`, migration `20261221030000`). Teens can't, so a teen is never named. The private label is never shown.
- **Speaker nickname** (optional, off by default, up to 30 characters, nothing phone-like): typed on the hello screen and kept on each clip. It's public as soon as the clip is, with no reviewer, so the length limit and phone-number filter matter, and Report (#75) sends the credit line to the admin. The public credit is "{nickname} ({base credit})", e.g. "Ah Huat (Recorded at Bedok AAC)". Guests get the same option, still reviewed; their base credit is "A tiagongSG visitor".
- **Checking only:** a reviewer can approve a clip as checking-only even if the speaker said learners may hear it (guest clips; Yes clips from family links don't reach a reviewer).
- **No personal data about the speaker is collected:** no name, age or phone number. The maker may add a private label for their own list (e.g. "Ah Ma"), which only they and the reviewers see. It is never public and never in the URL.

## The link

- **URL:** `https://tiagongsg.com/r/<token>`. The token is 22 characters of base64url (128 random bits), from `crypto.randomBytes`.
- **No personal data in the URL:** no user id, name or dialect. The database stores **only the SHA-256 hash** of the token, so a database leak doesn't yield working links. The server can't show the token again. The maker's browser keeps a copy, so they can copy it again on that device while the link is open; on another device they make a new link.
- **Expiry:** 14 days after it's made (grandchildren often visit weekly), or after 40 clips, whichever comes first. The maker can close it early.
- **Not public:** `/r/*` is noindex, disallowed in robots.txt, and sent with `Referrer-Policy: no-referrer`, so the token doesn't leak through links on the page. Nothing on the page links off-site.

## Abuse, and the limits that stop it

| Risk | Stopped by |
|---|---|
| A link forwarded to a big WhatsApp group, or posted publicly | 14-day expiry, 40 clips max, and the maker can close it and delete clips. Yes clips are public at once, so this is the main remaining risk. |
| Filling the database (Supabase Free: 500 MB; clips are base64 in Postgres) | Existing caps of 10 seconds and ~1 MB per clip. At most 40 clips per link, 3 open links per maker and 10 links a day. A **site-wide cap of 300 held clips** (guests, and No clips) waiting for review: above that, a No answer gets "We're catching up, please try again in a few days". Yes clips have no site-wide cap. Rejected clips are deleted at once. |
| Guessing tokens | 128 random bits. Unknown, closed and expired tokens all return the same "This link has ended" page. |
| Abusive or off-topic audio | Votes sink and hide it (net −3), a member can report it, and a custodian or admin can remove it. An admin can also act on the maker through Report (#75) by deactivating them, which closes all their links. |
| A recording of someone who didn't agree | Consent is given on the speaker's screen, by the speaker. The maker can delete any clip, and the speaker can ask the maker or email us. |
| Scripted uploads | The upload endpoint needs a valid open token. Limits per link: 40 clips in total and 1 clip every 3 seconds. Each upload's size and audio type are checked by the same code as signed-in recordings (`validateAudioFields`, #83). |

## Data (migration written, not applied)

```sql
CREATE TABLE family_links (
  id SERIAL PRIMARY KEY,
  token_hash CHAR(64) NOT NULL UNIQUE,         -- sha256 hex of the token
  maker_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dialect VARCHAR(50) NOT NULL,
  label VARCHAR(40),                            -- maker's private note ("Ah Ma"); never public
  word_ids TEXT[] NOT NULL,                     -- the words to record, fixed when made
  max_clips INT NOT NULL DEFAULT 40,
  credit_maker BOOLEAN NOT NULL DEFAULT false,  -- adult maker opted in to "{name}'s family"
  voice_public BOOLEAN,                          -- speaker's answer: can learners hear it?
  consent_version VARCHAR(20),                  -- set when the speaker agrees
  consent_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  closed_at TIMESTAMP
);
ALTER TABLE contributions ADD COLUMN family_link_id INT REFERENCES family_links(id) ON DELETE SET NULL;
```

- **Each clip is a normal recording contribution:** `type = 'pronunciation_audio'`, `user_id` = the maker, **`status = 'published'`** for Yes or **`'pending'`** (held) for No, `family_link_id` set, and the audio in `audio_clips` as today.
  - Reuses the existing audio route, which already plays pending clips only to the submitter, custodians of that dialect and admins.
  - Reuses the custodian queue, which gains the held family clips.
  - Reuses account deletion (#54 deletes the maker's clips).
- **Yes:** the clip and its public `word_variants` row are saved together, with the family credit. It needs three things: the link's latest answer is Yes, this phone's own answer (sent with each clip) is Yes, and the Yes was given under the current wording (`FAMILY_CONSENT_VERSION`). So with two phones on one link, one speaker's Yes never publishes the other's clips.
- **No:** `pending`, then `review_only` once a checker keeps it: heard by the maker, that dialect's custodians and admins only. The answer is saved on the clip, so a later Yes never makes an earlier No clip public. Reject: the contribution and its audio are deleted.
- **XP: 30 to the maker when another member first upvotes a Yes clip**, the same first-upvote rule as members' recordings. Nothing is paid for sending, unlike a member's own recording (+10), so a forwarded link can't earn by volume. The maker can't vote on their own links' clips. A No clip still pays 30 when a checker keeps it.
- **"Record with your family" quest:** a one-time **+100 XP** at **3 family voices**, a voice being a link with at least one public recording that another member has upvoted. No clips don't count. The bonus is kept when a maker deletes a clip or a custodian takes one down. It's taken back only when an **admin** removes a clip and that leaves fewer than 3 voices; it can be earned again after. Nobody now checks that the 3 voices are 3 people: "Other voice 1–3" shows only for held clips.

## Where public recordings are heard

- **Dictionary words:** on the word's card and pop-up, as for members' recordings.
- **Sprint words** (most links): on the word's own page, `/record/<dialect>/<word>`, with Play, votes and, for admins and that dialect's custodians, Remove. Report appears there once #75 is merged. All dialects share a sprint word's id, so the page lists only its own dialect. It shows only the saved credit.

## Signed-out ways in (22 Dec 2026)

- **/contribute, signed out:** three steps, a microphone test (up to 5 seconds, kept in the page's memory, never uploaded), "Record a word, no account needed" (one button per dialect, `/record/start/<dialect>`: the 100-word list if there is one, otherwise one everyday word with no recording), and a card for this feature that signs in and opens Profile → `#family-link`.
- **"Record it" on a word, signed out:** opens `/record/<word id>`, where a guest can record or sign in and come back to the same word.
- **Preview in WhatsApp:** every link shows the same picture (`/images/family-link-share.jpg`) and text. No name, dialect or token.

## Words on the link

The link is fixed to one dialect and a list made when it's created:
- the **100-word sprint list** for that dialect, once the CLO's file exists (plan item 4);
- until then, the top of `data-intake/review-priority/<dialect>.json` (#83).

Words that already have an approved recording are skipped, and there are at most 40 words per link. The maker doesn't pick words in the first version.

## Screens (speaker side, `/r/<token>`)

- Built from the `/check` pieces (#87): the `BigRecorder` and the full-screen cream layout.
  - Text 20px and up, with the characters at 64–96px; the A− / A+ control scales them (saved in localStorage only).
  - Buttons full width and 72px tall. Chinese first, English under it.
- The order:
  1. **Consent:** the CLO writes the 中文 and the CMO the English (placeholders until then). It covers: who will hear the recording (Yes: anyone, as soon as it's sent; No: only the family member and our checkers); that no name is shown; how to delete (ask the person who sent the link, or email us). Then the buttons "我已满18岁，同意 / I am 18 or older and I agree" and "我未满18岁 / I'm under 18".
  2. **Words:** one per screen.
  3. **Thank you.**
- The microphone permission is asked on the first tap of Record, never before.
- While recording, Stop is the only button. Skip or "Stop for now" with a recorded word not yet sent asks "Send this one first?".
- A silent recording gets "We couldn't hear anything" before Send. It can still be sent, because a soft voice can be misjudged. The check runs on the phone.
- Microphone blocked: steps for iPhone or Android (both if we can't tell) and **Copy link**. The token goes only to the clipboard or the screen.
- **Speaker deletes their own:** "Delete the last one" on the next word's screen, and a list on the thank-you screen, each with a confirmation. The link isn't enough, since it can be forwarded: each clip has its own secret (`deleteToken`), returned once to the phone that sent it, stored only as a hash (`payload.deleteHash`), and kept in the open page's memory, so the next person on a shared phone never has it. `DELETE /api/r/[token]/clips/[cid]` removes the public row, the audio and the clip, takes back its XP, and the word can be recorded again. It works after the link ends. Once the page is closed or reloaded, only the maker (or us) can delete. **"Someone else recording? Start again"** (each word, and the thank-you screen) asks first, then empties that list, the name and the answers, and asks everything again.
- Links made with "Recorded at {place}" say "the helper at {place}" instead of "your family member". `GET /api/r/[token]` returns `place` only when the public credit already names it.
- **Token and logs:** our code never logs or sends the token, and the site has no analytics. The hosting provider's own request logs do include page addresses, so the token appears there while they're kept. Links end after 14 days or when closed.
- No cookies or sign-in. Progress (which words are done) is kept on the server per link, so a second phone continues where the first stopped.

## Maker side (Profile → "Record with your family")

- **Make a link:** choose the dialect, add an optional private label, then Make. It shows the link with **Copy** and **Send on WhatsApp** (`https://wa.me/?text=…`, with a message the CMO writes).
- **Each link** shows "open · 12 of 40 recorded · ends 28 Dec" and **Close link**.
- **Each clip** shows the word, ▶ Play, its status (Public / Not public, waiting for a check / Not public, for checking only) and **Delete**.

## API (all new)

| Route | Who | Does |
|---|---|---|
| `POST /api/family-links` | maker (`requireActiveAuth`, guidelines/terms, 13+) | makes a link; returns the token once |
| `GET /api/family-links` | maker | their links and clips |
| `DELETE /api/family-links/[id]` | maker | closes the link (clips stay until deleted) |
| `DELETE /api/contributions/[id]` | maker | deletes their own held clip (it works on public clips too; other recordings use `DELETE /api/variants/[id]`, #93) |
| `GET /api/r/[token]` | public | dialect, the next words, done count, and whether the link is open |
| `POST /api/r/[token]/consent` | public | records the consent version and time on the link |
| `POST /api/r/[token]/clips` | public | one clip for one word on the list; enforces the limits above |
| queue and accept | custodian/admin | existing routes, extended to include the held No clips |

## Test plan

- **PGlite:**
  - the migration runs twice;
  - token hashing;
  - expiry, close and the 40-clip and 300-held caps;
  - an under-18 answer saves nothing;
  - delete by the maker only;
  - a No clip is never served publicly, before or after a checker keeps it; a Yes clip is, at once (`scripts/check-family-credit.mjs`);
  - account deletion removes the links and clips.
- **Browser at 320–414px:** the speaker screens with large system text; the microphone on Android Chrome and iPhone Safari; WhatsApp's in-app browser (it opens links in its own webview; recording there must work or show "Open in Chrome / Safari").

## Decisions (GM, 2026-12-21; owner can reverse)

1. 14 days, 40 clips and 3 open links.
2. Credit "A tiagongSG family" by default; an adult maker can opt in to "{display name}'s family". Never the private label.
3. The speaker gets "Can everyone hear your voice?" Yes / No, worded as on `/check`. No means review-only.
4. 300 held clips is the cap (since the owner's change: guests and No clips only). `/admin` shows the count and warns at 80%. A full queue shows the speaker a kind "please try again in a few days", not an error.

## Screen labels (as built)

**Member: Profile → "录音 Record with your family"**
1. The card: "Help an older family member record words in their dialect. Make a link and send it to them on WhatsApp." Button **Make a family link**.
2. Make: **Which dialect?** (one button per dialect) → "Who is it for? (only you see this)", e.g. Ah Ma → the credit: "A tiagongSG family", or for adults their public name (first name unless they chose otherwise), e.g. "Mei's family" → **Make link** / **Cancel**.
3. Ready: "Your link is ready", the link, then **Send on WhatsApp**, **Copy link**, **Open on this phone**. Under them: "It works for 14 days or 40 recordings. If the speaker says yes, their recordings are public as soon as they send them. If they say no, only you and our checkers can hear them."
4. The list, one row per link: "Ah Ma · Teochew · 12 of 40 recorded · ends 4 Jan", **Close link**. Under it, each recording: the word, **▶ Play**, its status (Public / Not public, waiting for a check / Not public, for checking only), **Delete** → **Delete it** / **Keep**.

**Older speaker: the link (`/r/…`)**
1. Hello: "您好！Hello!", "Your family member made this link so you can record words in 潮州话 Teochew." Three points, then two buttons:
   - "You decide who can hear your recordings. We ask on the next screen. If you say Yes, anyone can hear them as soon as you send them. If you say No, only your family member and our checkers can."
   - "No name is shown. It says 'A tiagongSG family'." (or "{name}'s family")
   - "Your family member can delete these recordings for you, any time."
   - **我已满18岁，同意 I'm 18 or older and I agree** / **我未满18岁 I'm under 18**. Under 18 → "请让家里的大人来录音。Please ask an adult in your family to record. Thank you!" (nothing saved).
2. "可以让大家听到您的声音吗？ Can everyone hear your voice?" with "按“可以”，录音一发送，大家就能听到。按“不可以”，只有您的家人和检查的人能听到。If you say Yes, anyone on tiagongSG can hear your recording straight away. If you say No, only the family member who sent you this link and the people checking words can hear it." → **可以 Yes** / **不可以 No**.
3. One word per screen:
   - The top bar shows **A−** / **A+** and "3 / 40". Then the characters (very big), the English meaning, and the romanisation small.
   - **按一下开始说 Tap and speak** → **停 Stop** (it also stops itself at 10 seconds).
   - **Listen back:** the recording plays back by itself, with a player to hear it again. Then **发送 Send** / **再录 Again**.
   - Also **跳过 Skip**, and **停一下 Stop for now** at the bottom.
4. After Send: "已发送，谢谢！Sent, thank you!", then the next word.
5. The end, or after Stop for now: "谢谢您！Thank you!", "You recorded 5 words." then Yes: "Everyone can hear them now." or No: "They won't be public." If both happened (another phone on the link said No in between): "Everyone can hear 1 of them now. The other 1 won't be public." **再录几个 Record more** if words are left.

**Other screens**
- **Ended link:** "这个链接已经结束了。This link has ended. Please ask your family member for a new one."
- **Queue full (after a No answer only):** "我们正在听大家的录音，请过几天再试。谢谢！We're catching up on recordings. Please try again in a few days. Thank you!"

## Questions for the GM / owner (answered above)

1. **Expiry and size:** 7 days and 40 clips per link, 3 open links per maker. Is that right?
2. **Credit:** "{name}'s family" for adult makers and "A tiagongSG family" for under-18 makers. Or always the neutral one?
3. **The speaker's choice:** should the speaker also get "Learners can hear my voice: Yes / No", with No meaning checking only (as on `/check`)? My recommendation: yes, the same question as `/check`, defaulting to nothing chosen.
4. **Site-wide cap of 300 held clips:** fine for the Free plan's 500 MB (300 × ~1 MB worst case ≈ 300 MB, typical ≈ 40 MB). Should it be lower until backups (#46) run?
