# Family Recording Link: design

Owner: CTO. Status: **approved by the GM on 2026-12-21 (owner can reverse); built in this PR.** Source: `ops/status/elder-first-plan.md` and the 2026-12-21 line in `ops/decisions.md` (it replaces the 2026-12-20 "no invite links" line).

## What it does

1. **A signed-in member makes a link:** Profile → "Record with your family" → choose the dialect → **Make a link**. They send it on WhatsApp. The member must be 13+ and must have agreed to the terms.
2. **The older speaker opens the link** on their own phone or the member's, with **no sign-in**. They see:
   - **A consent screen in big text:** who can hear the recordings, and only after a check; "I am 18 or older"; how to delete.
   - **One word per screen:** big characters and the English meaning, with the romanisation small. Huge **Record / Stop / Redo** buttons, then **Send** or **Skip**, and an A− / A+ text-size control.
   - **A thank-you screen at the end.**
3. **Every clip goes into a review queue and is never public until approved** by an admin or a custodian of that dialect.
4. **The member who made the link owns the clips.** They can play and delete any of them, and close the link.

## Who can do what

| | Can |
|---|---|
| Link maker (member, 13+, agreed to the terms, account active) | make up to 3 open links at a time and 10 a day; see, play and delete every clip from their links; close a link |
| Speaker (no account) | must confirm they're 18 or older; record, redo, skip; stop any time |
| Custodian of that dialect, or admin | hear the held clips; approve (it goes public) or reject (deleted) |
| Everyone else | nothing until a clip is approved; then it plays like any other recording |

## Children

- **The speaker must be an adult.** The consent screen has a separate "I am 18 or older" button. If someone taps "I'm under 18", the page stops with "Please ask an adult in your family to record. Thank you!" and nothing is saved. We can't verify this, as with the age question at sign-up; the review step is the backstop: a reviewer who hears a child rejects the clip.
- **The link maker can be any member 13+.** A teen recording a grandparent is the main use.
- **Credit:** the default is the neutral **"A tiagongSG family"**. An adult maker (18+) can choose instead **"{display name}'s family"**, or **"Recorded at {place}"** for a centre session (`family_links.credit_place`, migration `20261221030000`). Teens can't, so a teen is never named. The private label is never shown.
- **Speaker nickname** (optional, off by default, up to 30 characters, nothing phone-like): typed on the hello screen and kept on each clip. The reviewer approves it with the clip, or approves "without nickname". The public credit is then "{nickname} ({base credit})", e.g. "Ah Huat (Recorded at Bedok AAC)". Guests get the same option; their base credit is "A tiagongSG visitor".
- **Checking only:** a reviewer can approve a clip as checking-only even if the speaker said learners may hear it.
- **No personal data about the speaker is collected:** no name, age or phone number. The maker may add a private label for their own list (e.g. "Ah Ma"), which only they and the reviewers see. It is never public and never in the URL.

## The link

- **URL:** `https://tiagongsg.com/r/<token>`. The token is 22 characters of base64url (128 random bits), from `crypto.randomBytes`.
- **No personal data in the URL:** no user id, name or dialect. The database stores **only the SHA-256 hash** of the token, so a database leak doesn't yield working links. The server can't show the token again. The maker's browser keeps a copy, so they can copy it again on that device while the link is open; on another device they make a new link.
- **Expiry:** 14 days after it's made (grandchildren often visit weekly), or after 40 clips, whichever comes first. The maker can close it early.
- **Not public:** `/r/*` is noindex, disallowed in robots.txt, and sent with `Referrer-Policy: no-referrer`, so the token doesn't leak through links on the page. Nothing on the page links off-site.

## Abuse, and the limits that stop it

| Risk | Stopped by |
|---|---|
| A link forwarded to a big WhatsApp group, or posted publicly | 14-day expiry, 40 clips max, and the maker can close it. Nothing is public until reviewed. |
| Filling the database (Supabase Free: 500 MB; clips are base64 in Postgres) | Existing caps of 10 seconds and ~1 MB per clip. At most 40 clips per link, 3 open links per maker and 10 links a day. A **site-wide cap of 300 held family clips** waiting for review: above that the page says "We're catching up, please try again in a few days" and saves nothing. Rejected clips are deleted at once. |
| Guessing tokens | 128 random bits. Unknown, closed and expired tokens all return the same "This link has ended" page. |
| Abusive or off-topic audio | Never public until a custodian or admin approves. A reviewer can reject the clip and use Report (#75) on the maker; an admin can deactivate them, which closes all their links. |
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

- **Each clip is a normal recording contribution:** `type = 'pronunciation_audio'`, `user_id` = the maker, **`status = 'pending'`** (held), `family_link_id` set, and the audio in `audio_clips` as today.
  - Reuses the existing audio route, which already plays pending clips only to the submitter, custodians of that dialect and admins.
  - Reuses the custodian queue, which gains the held family clips.
  - Reuses account deletion (#54 deletes the maker's clips).
- **Approve:** if the speaker said learners can hear their voice, status becomes `accepted` and a public `word_variants` row is created, as for any accepted recording, with the family credit. If they said No, status becomes `review_only`: heard by that dialect's custodians only, as on `/check`. Reject: the contribution and its audio are deleted.
- **XP goes to the maker only when a clip is approved** (the usual confirmed-recording XP, 30), so uploading noise earns nothing. Nothing is paid when a clip is sent. **"Record with your family" quest:** a one-time **+100 XP** when the maker's links have brought in **3 family voices**, a voice being a link with at least one approved recording (public or checking only); each link's consent is one speaker's. Progress shows on the Profile card ("Quest: 3 family voices, 2 of 3"). The bonus is kept when a speaker or maker deletes a clip, or a custodian takes one down. It's taken back only when an **admin** removes a clip (the abuse case) and that leaves fewer than 3 voices; it can be earned again after. To catch one person recording themself on 3 links, the review screen offers **"Other voice 1–3"**: approved clips from the maker's other links, one per link.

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
  1. **Consent:** the CLO writes the 中文 and the CMO the English (placeholders until then). It covers: who will hear the recording (the family member who sent the link, and our checkers; then learners on tiagongSG once it's checked); that no name is shown; how to delete (ask the person who sent the link, or email us). Then the buttons "我已满18岁，同意 / I am 18 or older and I agree" and "我未满18岁 / I'm under 18".
  2. **Words:** one per screen.
  3. **Thank you.**
- The microphone permission is asked on the first tap of Record, never before.
- No cookies or sign-in. Progress (which words are done) is kept on the server per link, so a second phone continues where the first stopped.

## Maker side (Profile → "Record with your family")

- **Make a link:** choose the dialect, add an optional private label, then Make. It shows the link with **Copy** and **Send on WhatsApp** (`https://wa.me/?text=…`, with a message the CMO writes).
- **Each link** shows "open · 12 of 40 recorded · ends 28 Dec" and **Close link**.
- **Each clip** shows the word, ▶ Play, its status (Waiting for a check / Public / Not used) and **Delete**.

## API (all new)

| Route | Who | Does |
|---|---|---|
| `POST /api/family-links` | maker (`requireActiveAuth`, guidelines/terms, 13+) | makes a link; returns the token once |
| `GET /api/family-links` | maker | their links and clips |
| `DELETE /api/family-links/[id]` | maker | closes the link (clips stay until deleted) |
| `DELETE /api/contributions/[id]` | maker | deletes their own held clip (approved clips use `DELETE /api/variants/[id]`, #93) |
| `GET /api/r/[token]` | public | dialect, the next words, done count, and whether the link is open |
| `POST /api/r/[token]/consent` | public | records the consent version and time on the link |
| `POST /api/r/[token]/clips` | public | one clip for one word on the list; enforces the limits above |
| queue and accept | custodian/admin | existing routes, extended to include and accept the held family clips |

## Test plan

- **PGlite:**
  - the migration runs twice;
  - token hashing;
  - expiry, close and the 40-clip and 300-held caps;
  - an under-18 answer saves nothing;
  - delete by the maker only;
  - a pending clip isn't served publicly; an accepted one is;
  - account deletion removes the links and clips.
- **Browser at 320–414px:** the speaker screens with large system text; the microphone on Android Chrome and iPhone Safari; WhatsApp's in-app browser (it opens links in its own webview; recording there must work or show "Open in Chrome / Safari").

## Decisions (GM, 2026-12-21; owner can reverse)

1. 14 days, 40 clips and 3 open links.
2. Credit "A tiagongSG family" by default; an adult maker can opt in to "{display name}'s family". Never the private label.
3. The speaker gets "Can learners hear your voice?" Yes / No, worded as on `/check`. No means review-only.
4. 300 held clips is the cap. `/admin` shows the count and warns at 80%. A full queue shows the speaker a kind "please try again in a few days", not an error.

## Screen labels (as built)

**Member: Profile → "录音 Record with your family"**
1. The card: "Help an older family member record words in their dialect. Make a link and send it to them on WhatsApp." Button **Make a family link**.
2. Make: **Which dialect?** (one button per dialect) → "Who is it for? (only you see this)", e.g. Ah Ma → adults only: a checkbox **Credit them as "{name}'s family"** (otherwise "A tiagongSG family") → **Make link** / **Cancel**.
3. Ready: "Your link is ready", the link, then **Send on WhatsApp**, **Copy link**, **Open on this phone**. Under them: "It works for 14 days or 40 recordings. Nothing is public until a checker approves it."
4. The list, one row per link: "Ah Ma · Teochew · 12 of 40 recorded · ends 4 Jan", **Close link**. Under it, each recording: the word, **▶ Play**, its status (Waiting for a check / Public / For checking only), **Delete** → **Delete it** / **Keep**.

**Older speaker: the link (`/r/…`)**
1. Hello: "你好！Hello!", "Your family member made this link so you can record words in 潮州话 Teochew." Three points, then two buttons:
   - "Your family member and our checkers hear it first. Learners hear it only after a checker approves it, and only if you say yes."
   - "No name is shown. It says 'A tiagongSG family'." (or "{name}'s family")
   - "Your family member can delete these recordings for you, any time."
   - **我已满18岁，同意 I'm 18 or older and I agree** / **我未满18岁 I'm under 18**. Under 18 → "请让家里的大人来录音。Please ask an adult in your family to record. Thank you!" (nothing saved).
2. "可以让其他学习的人听到您的声音吗？ Can learners hear your voice?" with "如果不可以，您的录音只给检查的人听。If not, only the people checking words hear your recordings." → **可以 Yes** / **不可以 No**.
3. One word per screen:
   - The top bar shows **A−** / **A+** and "3 / 40". Then the characters (very big), the English meaning, and the romanisation small.
   - **按一下开始说 Tap and speak** → **停 Stop** (it also stops itself at 10 seconds).
   - **Listen back:** the recording plays back by itself, with a player to hear it again. Then **发送 Send** / **再录 Again**.
   - Also **跳过 Skip**, and **停一下 Stop for now** at the bottom.
4. After Send: "收到了 Got it", then the next word.
5. The end, or after Stop for now: "谢谢您！Thank you!", "You recorded 5 words. A checker listens before anyone else hears them." **再录几个 Record more** if words are left.

**Other screens**
- **Ended link:** "这个链接已经结束了。This link has ended. Please ask your family member for a new one."
- **Queue full:** "我们正在听大家的录音，请过几天再试。谢谢！We're catching up on recordings. Please try again in a few days. Thank you!"

## Questions for the GM / owner (answered above)

1. **Expiry and size:** 7 days and 40 clips per link, 3 open links per maker. Is that right?
2. **Credit:** "{name}'s family" for adult makers and "A tiagongSG family" for under-18 makers. Or always the neutral one?
3. **The speaker's choice:** should the speaker also get "Learners can hear my voice: Yes / No", with No meaning checking only (as on `/check`)? My recommendation: yes, the same question as `/check`, defaulting to nothing chosen.
4. **Site-wide cap of 300 held clips:** fine for the Free plan's 500 MB (300 × ~1 MB worst case ≈ 300 MB, typical ≈ 40 MB). Should it be lower until backups (#46) run?
