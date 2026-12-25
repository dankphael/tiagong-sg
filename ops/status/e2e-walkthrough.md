# Elder-flow walk-through, 21 Dec 2026

Engineer 2, on a local merge of every open PR up to #129 except #95 and #127,
using `scripts/local-e2e/`. Phone width 375px, normal and largest text (145%).
Audio was a test tone. Not covered: a real phone, a real microphone, Vercel.

## Works

- Profile → make a family link → /r/<token> → consent → voice choice → record
  → plays back → send → thank you.
- /custodian/listen: approve, undo, checking only. Reject was not tried.
- The sprint bar moves (0 → 1 → 2 of 100).
- A "No" to "Can learners hear your voice?" stays private after approval.
- Guest /record: record, delete code, Delete it now. The clip, audio and
  public copy all go, before or after approval. A wrong code is refused.
- No sideways scrolling at either text size on the screens measured
  (/r consent and word, /record, /custodian/listen at normal size).

## Must fix before the family and guest PRs go live

1. **Held recordings go public by themselves when the server restarts.**
   `src/instrumentation.js` publishes every pending recording on server start,
   with no checker and no look at the voice choice. Fix: #130. Merge it before
   #110 and #115.
2. **The link maker's full name is shown whatever credit was chosen.** With
   #117 merged, an approved family clip shows "Mei Tan" with a profile link,
   even for the default "A tiagongSG family". The right credit is saved in
   `word_variants.contributor_name`, but `api/contributions/overlay` and
   `api/community/activity` replace it with the member's name, and
   `community/founders` lists the maker. Fix: when
   `payload.source = 'family_link'`, keep the saved name and send no member id;
   decide whether family clips count for Founding Contributors. The leaderboard
   also names the maker, for their own points.

## Should fix

3. **A− stops working after a reload at the largest size** (/r and /record,
   #110/#115). The saved size is read during the first render, so it differs
   from the server's HTML and React leaves the button disabled. Read it after
   mount, or use #127's `useSyncExternalStore`-style helper in
   `src/lib/textSize.js`.
4. **The guest delete code can't really be used later** (#115). It says "email
   it to us" but shows no address, has no Copy button, and that note is
   English only and doesn't grow with A+.
5. **`db/schema.sql` and init-db say `users.last_daily_date` is text; the app
   needs a DATE.** On a database built from either, /api/auth/me fails and
   nobody can sign in. The live site must already have a DATE. #129's live
   schema dump should confirm it.

## Small

6. Profile card: "录音" breaks into two lines, one character each, at 375px.
7. A disabled A− or A+ looks the same as a working one.
8. No "sent" message after Send on /r; the next word just appears.
9. The guest consent screen says "Say this word" but doesn't show the word.
10. The "Who is it for?" box is announced to screen readers only as "e.g. Ah Ma".
11. The agree button is below the first screen, so the guide should say to scroll.
12. /custodian/listen shows keyboard letters (A, C, R) on phones, and at the
    end of the list the Undo bar sits over the dark footer.
13. Wording for the CLO: the consent screen says 审核员 and the next screen says
    检查的人 for the same person.
