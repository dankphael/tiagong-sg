# Privacy policy: children and young people (for /privacy)

Owner: Community. For the CTO to publish as a section of the `/privacy` page.
Matches the GM's decision of 2026-12-20 (owner delegated): **under 13 learn
without an account; 13–17 are hidden from adults in People and Sin Seh by
default.** This replaces the earlier draft (`privacy-children.md` in PR #33),
which assumed parent-consented accounts for under-13s.

Why it's written this way: the PDPC says children under 13 need a parent's
consent for their personal data, and 13–17s can consent if the notice is easy
for them to understand
([PDPC guidelines, paras 4.2 and 4.5](https://www.pdpc.gov.sg/-/media/files/pdpc/pdf-files/advisory-guidelines/advisory-guidelines-on-the-pdpa-for-children's-personal-data-in-the-digital-environment_mar24.pdf)).
Not giving under-13s accounts means we collect no personal data from them.
Google requires the policy to describe what the app really does
([Families policy](https://support.google.com/googleplay/android-developer/answer/9893335)).

**Before publishing**, the CTO checks every sentence against the live app.
Lines in [brackets] describe something that must be built first; publish them
only when it's live, otherwise leave them out. `[CTO: …]` needs a fact only the
CTO has.

---

## Children and young people

tiagongSG is for learners of all ages, from grandchildren to grandparents. We
take extra care with anyone under 18.

### Under 13: learn without an account

- Children under 13 can use the dictionary, listen to recordings, and play the
  games and lessons **without signing in**.
- When anyone signs up, we ask for their date of birth. If they're under 13,
  we don't make an account and we don't keep the date they entered; they can
  carry on learning without one. [age check at sign-up]
- Without an account, progress (like a streak) is saved **only on that phone
  or computer**, not sent to us. Clearing the browser or app data clears it.
- So we **don't collect personal information** from children under 13. They
  can't post comments, add words, record their voice, send messages or appear
  to other members.

### 13 to 17: your own account, hidden from adults

- You can make your own account and use the app.
- **Adults can't find you.** You don't appear in the People list or Sin Seh
  search for adult members, and adults can't send you a connection request
  unless you choose to show your profile. [hidden from adults by default]
- If you'd like to find a teacher, you can contact one yourself. We suggest
  telling a parent first. Before your first message, the app shows a short
  reminder about staying safe online. [safety reminder]
- If you record your voice, it's **public** so learners can hear it, shown
  with the name on your profile. Use a nickname if you prefer. You can delete
  any recording.
- Never share your phone number, school, address or photos with anyone you
  meet on the site.

### What we collect from members aged 13 to 17

| What | Why |
|---|---|
| Name and email from your Google account | To sign you in. You can change the name shown. |
| Your age group (from the date of birth you enter; we don't keep the full date) | To keep you hidden from adults and apply these rules. [age check] |
| Dialects, progress, streak and points | To run lessons and games. |
| Words, meanings, comments and recordings you add | To share them with other learners. |
| Messages you send | To deliver them. |

**We don't collect** phone numbers, home addresses, schools, photos or precise
location from anyone. We **don't** show ads, use advertising IDs, sell data, or
use outside tracking or analytics. [CTO: confirm still true at publication]

Your data is kept by the companies that run our database and website.
[CTO: name them and their regions, e.g. "Supabase (database, …) and Vercel
(website, …)".]

### Who can see what

- **Everyone:** words and recordings you add (with your profile name) and your
  name on the leaderboard.
- **Adult members:** nothing else about you, unless you choose to show your
  profile.
- **Us:** we don't read messages. We look at one only if someone reports it,
  or the law requires it.

### What you and your parents can do

Write to **tiagongsingapore@gmail.com** (a parent can write for you):

- See what we hold about you.
- Delete any recording, word or comment you added, or ask us to.
- Delete your account and everything in it. [Profile → Delete account]
- Report a person or a message. Reports involving young members are handled
  first, the same day. [report button]

We reply within 3 working days.

### If something goes wrong

If young members' data is ever exposed in a data breach, we'll tell them in
plain words, tell parents where we can, and tell the Personal Data Protection
Commission where the law requires it.

### Turning 18

When you turn 18, your account carries on as an adult account. You can change
who sees your profile at any time.

---

## Notes for the CTO

- **Product pieces this wording depends on** (brackets above): age check at
  sign-up (date of birth, nothing pre-filled; Google's "neutral age screen"),
  no account for under-13s, 13–17s hidden from adults in `api/users/profiles`
  and the People / Sin Seh pages (today anyone can filter by "Under 18"),
  safety reminder before a teen's first message, report button, in-app
  account deletion.
- **Open product question:** "hidden by default" implies a teen can choose to
  show their profile. Decide whether that switch exists, and whether teens can
  start contact with teachers. If teens can't, cut those two sentences.
- **Data-safety form on Play** must match: microphone (recordings) disclosed;
  no device identifiers or phone number.
- **Google sign-in:** with no under-13 accounts, sign-in sits behind the age
  check, which is what Google's Families policy asks for mixed audiences.
