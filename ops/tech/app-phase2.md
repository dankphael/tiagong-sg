# App Phase 2: tiagongSG on Google Play

Owner: CTO. Status: plan, nothing built yet. Written 2026-12-19.
Depends on App Phase 1 (PR #29: manifest, service worker, push) being merged.

## In one paragraph

We put the existing website into the Play Store as a **Trusted Web Activity
(TWA)**: a small Android app whose only job is to open tiagongsg.com full
screen in the phone's Chrome, with no address bar. Every website change
reaches the app at once, with no app update. Google lets us do this only if
the site proves it belongs to the app (a file at
`/.well-known/assetlinks.json`), and only after the owner opens a personal
Play developer account, verifies their identity, and runs a **closed test with
at least 12 testers for 14 days in a row**. Before we can submit, the site
needs two things it does not have today: a **privacy policy page** and a way
for members to **delete their own account**. Because the owner chose **all ages**, Google's Families
policy also applies: we need an age question before sign-up and limits for
children and teens (section 8).

## 1. What blocks us today (found in the code)

| Gap | Why Google cares | Fix (CTO, one PR each) |
|---|---|---|
| No privacy policy page (no `/privacy` route; nothing in `src/app`). | Every app must link a privacy policy in Play Console **and** inside the app [6]. | Add `/privacy` in plain words (draft in section 5), link it from the footer, the sign-in page and Profile. CMO reviews wording. |
| No way for a member to delete their account. Admins can only set `deactivated` (`src/app/api/admin/users/[id]/route.js`); the row and its data stay. | Apps that let people create accounts must offer deletion **inside the app and on a web page** reachable without the app [3]. | Add "Delete my account" on Profile (with a confirm step) plus a public `/delete-account` page that explains how and links to it after sign-in, with an email fallback. Deleting the `users` row already cascades to connections, messages, contributions, comments, votes, bookmarks, XP, push subscriptions (`ON DELETE CASCADE` in `db/schema.sql`). Decision needed on published recordings and words (see decisions). |
| No `/.well-known/assetlinks.json`. | Without it the app opens with an address bar (a "soft fail") and notification delegation does not work [4][9]. | Serve it from `public/.well-known/assetlinks.json` once we have the signing fingerprint (step 3.4). |
| Play needs a reviewer login. | Reviewers must be able to see signed-in features. | Create a test member account for Google's reviewers; its password goes in Play Console only, never in a file. Sign-in is Google-only, so this is a Google account the owner creates for this purpose. |

Already fine: manifest has `id`, name, standalone display, 192/512 icons and
maskable icons (`src/app/manifest.js`); HTTPS; the `Cross-Origin-Opener-Policy:
same-origin-allow-popups` header that Google sign-in needs.

## 2. Tool choice: Bubblewrap (recommended) vs PWABuilder

- **Bubblewrap** (Google Chrome Labs CLI, `npm i -g @bubblewrap/cli`, Node 18+):
  `bubblewrap init --manifest https://tiagongsg.com/manifest.webmanifest`, then
  `bubblewrap build` gives a signed `.aab` for Play and an `.apk` for testing on
  a phone. It downloads JDK 17 and the Android build tools itself on first run.
  It keeps everything in one `twa-manifest.json` we can commit, and has a
  `fingerprint` command that writes `assetlinks.json` for us [2]. Its latest
  release is v1.28.x; release v1.25.0 moved its target to Android 16 (API 36) [2],
  which is what Google requires of new apps from 31 Aug 2026 [5].
- **PWABuilder** (website, pwabuilder.com) wraps Bubblewrap behind a web form.
  Easier once, harder to repeat and to review in a PR.

Recommendation: **Bubblewrap**, with the Android project committed in a new
`android/` folder (keystore and passwords never committed).

Settings we will use in `twa-manifest.json`:
- `packageId`: `sg.tiagong.app` (permanent once published; owner to confirm).
- `host`: `tiagongsg.com`; `startUrl`: `/?source=play` (so we can count Play installs separately from home-screen installs).
- `enableNotifications: true` (notification delegation: our existing web push
  then shows as the app's own notifications) [2]. On Android 13+ the phone asks
  the "Allow notifications?" question; we keep asking only after a member keeps
  a streak, as decided on 2026-12-19. To test on a real phone in the closed test.
- `fallbackType`: `customtabs` (if Chrome is missing, open in a Custom Tab).
- `minSdkVersion` 24 (Bubblewrap default; Android 7+) [2].
- Microphone: recordings use the browser's microphone prompt inside the app; to test early on Android 13–16.

## 3. Step by step

1. **Prerequisites (CTO):** privacy page, account deletion, `/delete-account` page merged and live.
2. **Owner:** create the personal Play developer account and finish identity verification (section 6). Create the app in Play Console ("tiagongSG", free, app not game).
3. **CTO:** `bubblewrap init` + `bubblewrap build` locally. Creates the **upload key** (a `.keystore` file). Owner stores the keystore and its two passwords in a password manager and an offline backup; losing it means asking Google to reset the upload key, which takes days.
4. **Signing:** choose **Play App Signing** (default for new apps; Google keeps the real signing key, we only hold the upload key) [4]. After the first upload, copy the **"App signing key certificate" SHA-256** from Play Console → Test and release → App integrity (menu name varies) [4][9]. Add it with `bubblewrap fingerprint add`, plus the upload-key fingerprint for local testing, and generate `assetlinks.json`:
   ```json
   [{
     "relation": ["delegate_permission/common.handle_all_urls"],
     "target": { "namespace": "android_app", "package_name": "sg.tiagong.app",
       "sha256_cert_fingerprints": ["<Play app signing SHA-256>", "<upload key SHA-256>"] }
   }]
   ```
   Fingerprints are public, not secrets. Serve at `https://tiagongsg.com/.well-known/assetlinks.json` (in `public/.well-known/`), check it with Google's Statement List tester; check the installed app opens with **no address bar**.
5. **Owner + CTO:** fill in Play Console "App content": privacy policy URL, app access (reviewer login), ads (none), content rating questionnaire, target audience **all ages** (owner, 2026-12-19; see section 8), data safety (section 4), account deletion URL.
6. **Store listing:** CMO writes name, short/long description, screenshots brief; Community supplies testers. Feature graphic 1024×500, phone screenshots, 512px icon.
7. **Closed test (owner starts it):** upload the `.aab` to a closed testing track, add ≥12 testers' Google account emails (aim for 16–20 so dropouts don't reset the clock), share the opt-in link. Testers must stay opted in **14 days in a row** [1]. During the test we ship site fixes as normal; testers see them at once.
8. **Owner:** apply for production access (Play asks questions about the test and the app) [1]. If refused, the closed test restarts with the same testers [1, secondary].
9. **Release** to production in Singapore first.

Later updates: website changes need nothing. Only changes to the wrapper (icon,
package settings, the yearly target-API bump each August [5]) need a new
`bubblewrap update && bubblewrap build` and upload.

## 4. Data safety answers (from the code, 2026-12-19)

"Collected" = leaves the phone for our servers. "Shared" = given to another
company for its own use. Vercel (hosting), Supabase (database), Google
(sign-in check) and the browser push services act for us as service
providers, which Google does not count as sharing [7]. We have no ads, no
analytics SDK and no crash reporter today (no Sentry, no Vercel Analytics in
`src/`). If we add error reporting (see `reliability.md`) we must add
"Crash logs" and "Diagnostics" below.

**Does the app collect or share user data?** Yes, collects. **Shared:** none.
**Encrypted in transit:** yes (HTTPS; database connection uses SSL).
**Can users ask for deletion:** yes, once section 1's deletion feature ships
(web link: `https://tiagongsg.com/delete-account`).

| Play data type | What we keep | Where in code | Required? | Purpose |
|---|---|---|---|---|
| Personal info → Name | First/last name from Google, username | `users.first_name`, `last_name`, `username` | Required (comes with sign-in) | Account, app functionality |
| Personal info → Email address | Google account email | `users.email` | Required | Account management |
| Personal info → Other info | Age, gender, occupation, dialects known, proficiency, interests, bio, heritage story, clan association | `users.*` | Optional | App functionality (profiles, matching learners and mentors) |
| Location → Approximate location | Home town area the member picks (e.g. "Bedok"); no GPS | `users.region`, `src/lib/matching.js` | Optional | App functionality (suggest nearby people) |
| Messages → Other in-app messages | Chats and meetup suggestions between connected members (a meetup has a date and place) | `messages`, `connections.message` | Optional | App functionality |
| Audio → Voice or sound recordings | Pronunciation recordings members choose to make | `audio_clips.data` | Optional | App functionality (published on the word page) |
| App activity → App interactions | Learning progress, XP, streak, bookmarks, votes on recordings | `users.progress/xp/streak`, `xp_events`, `bookmarks`, `recording_votes` | Required for signed-in use | App functionality |
| App activity → Other user-generated content | Comments, word suggestions and corrections, custodian applications | `word_comments`, `contributions`, `word_variants`, `custodian_applications` | Optional | App functionality |
| Device or other IDs | Push notification address for the device and its browser name | `push_subscriptions.endpoint`, `user_agent` | Optional (only if notifications are allowed) | App functionality (streak reminders, message alerts) |

**Not collected:** precise location, contacts, photos/videos, files, calendar,
financial or payment info, health, web browsing, phone number, advertising ID.
Google's profile picture is shown at sign-in but not stored.

**Judgement call to check with the owner:** clan association and dialect
background are cultural/heritage details, not a declared race or ethnicity;
I would not tick "Race and ethnicity". The cautious alternative is to tick it
as optional. See decisions.

Retention for the privacy policy: kept while the account exists; deleted
when the member deletes the account (backups age out within the backup
window, see `reliability.md`).

## 5. Privacy policy page: what it must say (draft outline)

Plain words, one page, at `/privacy`, linked from footer, sign-in and Profile.
Google wants: who we are and how to reach us, what we collect, how we use and
share it, how long we keep it, how to delete it, clearly titled as a privacy
policy [6]. Singapore's PDPA also expects a named contact (data protection
officer) people can reach [8]; for a one-person project the owner can be that
contact using a project email.

1. Who we are: tiagongSG, run by [owner name or project name], Singapore. Contact: tiagongsingapore@gmail.com.
2. What we keep and why: the table in section 4, in everyday words.
3. What others can see: your name, dialects, town area, recordings, comments and contributions are public on the site; email and age are never shown.
4. Who we use: Google (sign-in), Vercel (hosting, Seoul), Supabase (database, Seoul), browser push services (notifications). We don't sell data or show ads.
5. Notifications: only if you allow them; switch off any time in Profile.
6. How long: while your account exists. Delete it any time in Profile or at /delete-account.
7. Children: anyone can learn on tiagongSG without an account. We ask your birth month and year before you make one; children under 13 can't make an account, so we keep nothing about them (section 8).
8. Counting our links: "We count how many visitors arrive from each of our own links, as daily totals; we don't record who they are." (the `?from=` count, PR #36).
8. Changes: we'll date each version.

The CMO checks tone; the owner confirms the contact details. This is not
legal advice; if we take grants or sponsorship, a lawyer's 30-minute review
is worth it.

## 6. Only the owner can do these

- [ ] Decide personal vs organization Play account (personal is what was decided on 2026-12-13; organization avoids the 12-tester test but needs a registered business and a D-U-N-S number).
- [ ] Create the Play developer account with their Google account; pay the one-off **US$25** fee [10].
- [ ] Verify identity: legal name and address on the Google payments profile, government ID; review takes about 3 business days; nothing can be published until done [11]. (Android's 2026 developer verification is covered by this for Play developers [11].)
- [ ] Prove access to an Android phone through the Play Console mobile app (new personal accounts) [10].
- [ ] Choose the public developer name and contact email shown on the listing.
- [ ] Keep the upload keystore and its passwords safe (password manager + offline copy).
- [ ] Create the reviewer test account (a Google account) and enter its login in Play Console.
- [ ] Start the closed test, add tester emails, keep ≥12 opted in for 14 days; then apply for production.
- [ ] Approve: merge of privacy page / account deletion / assetlinks PRs; the `packageId`; publishing the listing.

## 7. Effort and cost

- CTO work: privacy page + account deletion (about 1–2 days), Bubblewrap project and assetlinks (about half a day), testing on two or three real Android phones.
- All-ages work (section 8): age screen, under-13 guest path, teen limits, safety reminder, report and block: about 3–4 more days.
- Calendar time: identity verification (~3 working days) + closed test (14 days minimum) + production review (a few days). Realistically **4–5 weeks** from the day the owner opens the account.
- Money: US$25 once. No yearly fee for Google Play.

## 8. All ages: Google's Families policy (owner decision 2026-12-19)

The owner chose **all ages** as the Play target audience. Because children are
then in the audience, Google's **Families policy** applies to the whole app
[12][13]. This section is the technical side; the Community officer covers the
consent and safety policy.

### What Google requires (checked 2026-12-19)

- **Mixed audience = neutral age screen.** An app for children *and* adults
  may ask age with a "neutral age screen": one that doesn't push people to
  lie, e.g. typing in their own birth month and year. It must **not** be
  pre-filled with a qualifying age, or say "you must be 13 to continue" [13].
  Restrictions apply to "children or users of unknown age" [12], so anyone
  who hasn't answered is treated as a child.
- **Sign-in.** A mixed-audience app must not make people sign in or reach
  content through an API/SDK not approved for child-directed services, unless
  it sits **behind the neutral age screen** or collects no data from
  children [12]. The policy doesn't name Google Sign-In; the test is each
  service's own terms [12]. Safest reading for us: show Google sign-in only
  after the age screen, and only to people 13+.
- **Data from children.** No device identifiers (advertising ID, IMEI, MAC,
  Wi-Fi SSID/BSSID, SIM or build serial) from children or users of unknown
  age; no phone number; microphone and camera data count as sensitive and must
  be disclosed [12]. Everything must also comply with COPPA, GDPR and local
  law [12]. Singapore's PDPC treats 13–17-year-olds as able to consent
  themselves; under 13 needs a parent [14].
- **Social features** (sharing freeform content or talking to others) open to
  children need: an in-app "stay safe online" reminder before they share;
  **adult action** (e.g. a parent's PIN or verified email) before a child can
  exchange personal information; and a way for adults to switch social
  features off for the child [12]. Apps whose main point is chatting with
  strangers or anonymously **must not target children** at all [12].
- **Ads:** we show none, so the certified-ads-SDK rules don't apply to us [12].

### What that means for each feature

| Feature | Risk for a child | Today |
|---|---|---|
| Messages and meetup suggestions | Private chat with adults they don't know; a meetup has a date and place | Any signed-in member, after a connection is accepted |
| Sin Seh matching / People directory | Suggests strangers nearby (same town) | Any signed-in member |
| Recordings | Child's voice, published on the word page; microphone data is "sensitive" | Any signed-in member |
| Comments, word suggestions | Freeform public posts | Any signed-in member |
| Google sign-in | Collects name and email | Open to all; **no age question at all** (the API accepts `age` but no form asks for it; 7 of 12 members have one) |
| Push notifications | Push address = device ID-like data | Signed-in members only |
| Dictionary, games, daily challenge | None (no data leaves the phone) | Works signed out; guest progress is kept on the device |

### Proposed minimal safe design: "under 13 learn without an account"

The site already works without signing in (guest progress in the browser),
so children can get the whole learning side **without us collecting
anything about them**. That avoids parental consent flows, adult PINs and
child-safe chat, which a one-person team can't run safely.

1. **Neutral age screen before sign-up.** "What's your birth month and year?"
   Two empty dropdowns (no default, no hint of a cut-off). Shown before the
   Google button on `/signin`, and once to existing members on their next
   visit (7 of 12 have an age, 5 don't; all are treated as unknown until they
   answer).
2. **Under 13:** a friendly "You can use everything in Learn and the
   Dictionary without an account. Ask a parent if you'd like to record your
   voice one day." No Google sign-in is shown. Remember the answer on the
   device so the screen doesn't simply invite a second try, as Google expects.
   Nothing is sent to our server.
3. **13 and over:** sign in as today. Store **birth year and month only**
   (new columns `birth_year`, `birth_month`; replace the free `age` number,
   which goes stale), so we know who is 13–17.
4. **13–17 (teens):** allowed to learn, record, comment and contribute. For
   messages and matching, the CTO default is: teens are **not shown** in
   People / Sin Seh suggestions to adults, can't receive connection requests
   from adults, and can't send meetup suggestions. The Community officer and
   owner decide the final rule; the code makes it one setting.
5. **Safety reminder** shown once before anyone's first message or first
   public recording ("Don't share your address, school or phone number; meet
   people only in public, and tell someone where you're going").
6. **Report and block** in chat (needed anyway for moderation; Community is
   writing the rules).
7. **Wrapper checks:** the TWA's merged Android manifest must not contain the
   advertising ID permission (`com.google.android.gms.permission.AD_ID`) or a
   location permission; remove with `tools:node="remove"` if a library adds
   them. Declare "users can interact" in the content-rating questionnaire.

Not proposed: accounts for under-13s with parental consent. It needs verified
adult action, a parent dashboard to switch social features off, and parental
consent records under PDPA [12][14]: weeks of work and ongoing support. We can
add it later if schools or families ask.

### Requirement-by-requirement check against the code (2026-12-19)

The rules below are in Google's current Families Policies article [12][15].
It gives no future effective date, so we treat them as **in force now**.
The CMO's listing no longer mentions messaging or Sin Seh matching, but the
**app still has them**. The content-rating questionnaire and the Families
rules go by what the app does, not by what the listing says.

| Requirement | What the code does today | What we must build |
|---|---|---|
| No advertising ID or device IDs from children or users of unknown age [15] | Nothing in the site reads them. No ad, analytics or tracking code: dependencies are only Google sign-in, `pg`, JWT, bcrypt, `web-push` and icons. | Check that the built Android wrapper has no `AD_ID` permission (section 8, point 7). |
| No precise location [12] | No `navigator.geolocation` anywhere. The only location is the town a member picks (`users.region`), and it is shown to other members in People. | Hide or remove the town for under-18s (under-13s have no account). |
| Only child-safe third-party code [12][15] | No ads SDKs. Google sign-in is the one outside service. | Show Google sign-in only after the age screen, and only to people 13 and over. |
| In-app "stay safe online" reminder before children exchange messages or media [12] | None. | Reminder before anyone's first message, first public recording and first comment. |
| An adult's action before a child can share personal information [12] | None. Any member can share their name, town, bio, heritage story, clan association, a voice recording, comments, chat messages and a meetup date and place. | Under-13s get no account, so they share nothing (this proposal). For teens, follow the limits in point 4 of section 8. |
| Adults can switch off social features for a child [12] | None. | Not needed if under-13s have no account. Needed if the owner later wants accounts for children. |
| A privacy policy that covers children [12] | No privacy page yet. | Section 5, point 7. |
| An honest content-rating questionnaire | n/a | Declare that users can interact, share content and share location (town), because messages, matching and recordings stay in the app. |
| Moderation of recordings and comments | Comments can be deleted by their author, a custodian of that dialect or an admin (soft delete). Custodians can remove published contributions. Members vote on recordings. Admins can deactivate accounts. Users can't report a chat or block anyone. | Report and block in chat, a "Report" button on recordings and comments, and a short admin queue. Community writes the rules. |

### Must be built before submission (in addition to section 1)

- [ ] Age screen (sign-up + once for existing members), under-13 guest path, birth year/month columns (migration).
- [ ] Teen limits on messages, matching and meetups (after the owner and Community decide the exact rule).
- [ ] Safety reminder before first message and first public recording.
- [ ] Report and block in chat.
- [ ] Privacy page section on children (section 5, point 7).
- [ ] Check of the built app's Android manifest for AD_ID / location permissions.

Estimate: about 3–4 days of CTO work on top of section 1.

## Sources (checked 2026-12-19)

1. Google Play Console Help, "App testing requirements for new personal developer accounts": https://support.google.com/googleplay/android-developer/answer/14151465 ; restart-on-refusal detail from GoodBarber help (secondary): https://www.goodbarber.com/help/goodbarber-takes-care-gbtc-publication-service-r80/publish-your-android-app-with-a-google-play-personal-account-gbtc-service-a429/
2. Bubblewrap CLI README and releases: https://github.com/GoogleChromeLabs/bubblewrap/blob/main/packages/cli/README.md , https://github.com/GoogleChromeLabs/bubblewrap/releases
3. Play Console Help, "Understanding Google Play's app account deletion requirements": https://support.google.com/googleplay/android-developer/answer/13327111
4. Chrome for Developers, "Android concepts for web developers" (TWA signing, Play App Signing, assetlinks): https://developer.chrome.com/docs/android/trusted-web-activity/android-for-web-devs ; codelab: https://developers.google.com/codelabs/pwa-in-play
5. Play Console Help, "Target API level requirements": https://support.google.com/googleplay/android-developer/answer/11926878 ; https://developer.android.com/google/play/requirements/target-sdk
6. Play Console Help, User Data policy / privacy policy: https://support.google.com/googleplay/android-developer/answer/10144311 and https://support.google.com/googleplay/android-developer/answer/9859455
7. Play Console Help, "Provide information for Google Play's Data safety section": https://support.google.com/googleplay/android-developer/answer/10787469 ; data types: https://developer.android.com/privacy-and-security/declare-data-use
8. PDPC Singapore, Data Protection Officers: https://pdpc.gov.sg/Overview-of-PDPA/Data-Protection/Business-Owner/Data-Protection-Officers
9. TWA "soft fail" when asset links don't verify (community report): https://meta.discourse.org/t/self-hosted-twa-in-soft-fail-state-full-screen-ui-works-but-native-delegation-fails/379041 ; first-hand TWA write-up: https://dev.to/markusbnet/how-i-shipped-my-pwa-to-google-play-as-a-twa-and-what-actually-went-wrong-392j
10. Play Console Help, "Get started with Play Console" / account types and fee: https://support.google.com/googleplay/android-developer/answer/6112435
11. Play Console Help, identity verification: https://support.google.com/googleplay/android-developer/answer/10841920 ; Android developer verification for Play developers: https://developer.android.com/developer-verification/guides/google-play-console
12. Play Console Help, "Families policies": https://support.google.com/googleplay/android-developer/answer/9893335
13. Play Console Help, "Manage target audience and app content settings" (neutral age screen): https://support.google.com/googleplay/android-developer/answer/9867159
14. PDPC, Advisory Guidelines on the PDPA for Children's Personal Data in the Digital Environment (28 March 2024): https://pdpc.gov.sg/guidelines-and-consultation/2024/03/advisory-guidelines-on-the-pdpa-for-childrens-personal-data-in-the-digital-environment
15. Play Console Help, "Data practices in Families apps": https://support.google.com/googleplay/android-developer/answer/11043825 ; Families Policies article: https://support.google.com/googleplay/android-developer/answer/17122218
