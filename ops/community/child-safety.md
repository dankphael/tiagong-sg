# Child safety policy

Owner: Community. Status: draft for the owner to approve. Written 2026-12-19
after the owner chose **all ages** as the Google Play target audience. This
file is policy and plain-language rules; the CTO's `app-phase2.md` covers how
the app enforces them. Items marked **[product change]** need the CTO (via
the GM) before the Play launch.

## What the rules require

**Google Play** (read 2026-12-19):

- Any app with children in its target audience must meet the **Families
  Policy Requirements**; failing them "may result in app removal or
  suspension". Google reviews whether the declared audience is accurate.
  ([Target audience](https://support.google.com/googleplay/android-developer/answer/9867159),
  [Families policy](https://support.google.com/googleplay/android-developer/answer/9893335))
- Choose "all ages" only if the app is **truly designed for all ages**, not
  just to be available to everyone. Google notes that apps with a **search
  feature** may not suit ages 6–8, and apps with **direct interaction between
  users** may not suit ages 9–12. (Target audience page.) Both describe
  tiagongSG, so the rules below keep under-13s away from user-to-user
  features.
- **Social features:** before child users exchange free-form media or
  information, show an **in-app reminder to be safe online**; adults must be
  able to manage social features; and the app must **require adult action**
  (e.g. an adult's PIN, password, birthdate or email verification) before
  children can exchange personal information. Adults must also be able to
  **manage children's social features** (e.g. switch them off). Apps whose
  main purpose is chatting with strangers must not target children.
  (Families policy, item 7.) These rules are in the **current** Families
  policy text (checked 2026-12-19), so treat them as in force. The CMO's
  "policy preview" link ([answer/17122218](https://support.google.com/googleplay/android-developer/answer/17122218))
  now shows the same Families article. Google defines a social feature as
  sharing free-form content or talking with large groups; our one-to-one
  messages and public comments and recordings are treated as covered, to be
  safe.
- **User-generated content (all ages):** members must **accept terms of use
  before posting**; the app needs **in-app reporting** of content and users,
  **blocking** of users (required for one-to-one messaging), and timely,
  ongoing moderation.
  ([Google: User Generated Content](https://support.google.com/googleplay/android-developer/answer/9876937),
  [moderation requirements](https://support.google.com/googleplay/android-developer/answer/12923286))
- **Privacy policy:** must accurately reflect how data is collected and
  handled; microphone data counts as sensitive and must be disclosed; don't
  request the phone number; sign-in for mixed audiences must not use a
  service not approved for children. (Families policy;
  [Data practices in Families apps](https://support.google.com/googleplay/android-developer/answer/11043825))
- **Mixed audiences** must use a **neutral age screen**: users freely enter
  month, day and year of birth, with no date pre-filled. (Target audience
  page.)
- **Data:** disclose all data collected from children; don't send device
  identifiers (advertising ID, IMEI, etc.) from children or users of unknown
  age; third-party services not meant for children only behind the age
  screen. **Ads**, if ever, only from Families self-certified ad SDKs, with
  no interest-based ads. (Families policy, items 4–5.)

**Singapore PDPA**, per the PDPC's
[Advisory Guidelines on the PDPA for Children's Personal Data in the Digital Environment](https://www.pdpc.gov.sg/-/media/files/pdpc/pdf-files/advisory-guidelines/advisory-guidelines-on-the-pdpa-for-children's-personal-data-in-the-digital-environment_mar24.pdf)
(28 March 2024; they cover online games, EdTech and social media, and define
a child as **under 18**):

- **Under 13: we must get a parent's or guardian's consent** and tell them
  what the data is used for (para 4.5).
- **13 to 17:** the child can consent if our privacy notice and how to
  withdraw are **easy for them to understand**; if we think a child doesn't
  understand, ask a parent (4.2). We may set a higher age if it suits us
  (4.3). Withdrawing consent must be as easy as giving it (4.4).
- Children's personal data is generally treated as **sensitive** and needs a
  **higher standard of protection**.
- **Location:** collect the least needed; approximate rather than precise;
  off by default.
- **Data breaches:** where we have a parent's contact, tell the parent; tell
  the child in words they understand.
- **Do a data protection impact assessment (DPIA)** before releasing a
  product likely to be used by children (Annex A has sample questions).

## Our rules, by age

The age comes from the date of birth entered at sign-up (neutral age screen).
We keep only what we need (e.g. birth year or age band), not the full date.

| Feature | Under 13 | 13–17 | 18+ |
|---|---|---|---|
| Dictionary, games, listening, streaks, saving words | Yes | Yes | Yes |
| Account | Only with a **parent's consent** (parent confirms by email) | Yes, with a plain-language privacy notice | Yes |
| Add words, examples, meanings | Yes, shown under a nickname | Yes | Yes |
| **Publish voice recordings** | **No** | Yes, after a one-time "your voice will be public" notice; parent may ask for removal any time | Yes |
| Comments under words | No | Yes | Yes |
| **Listed in "Find people" / Sin Seh directory** | **No** | **No** (hidden) | Yes, if they choose |
| **Messages and connection requests** | **No** | Only with **teachers marked "verified"**, and only after a **parent approves by email**; the teen sends the request, an adult can't start it | Yes |
| In-person meetup proposals | No | No (in the app); meetings with a teacher are arranged with the parent | Yes |
| Leaderboard | Nickname only | Nickname or first name | As chosen |

Plain-language version for the guidelines page:

> **Under 13?** You can learn, play and add words. Ask your parent to help you
> make an account. You can't send messages, post comments or put your voice
> on the site yet.
>
> **13 to 17?** You can do almost everything. You won't appear in the people
> list, and to message a teacher you need your parent's OK first. Never meet
> anyone from the site without your parent knowing.
>
> **Grown-ups:** never ask a young member for their phone number, school,
> address or photos, or to move to another app. Doing so means your account
> is closed.

## Recordings by or of children

- **Under 13: no published recordings**, theirs or of them. (Their voice
  attached to an account is personal data needing a parent's consent; not
  publishing is simpler and safer.)
- **13–17** may publish their own voice after the notice above. A parent can
  ask for any recording to be taken down, no questions asked.
- **Adults recording a child** (e.g. a grandparent and grandchild together):
  only with the parent's permission; no child's full name, school or face;
  the recording is credited to the adult.
- Recordings never include location or a photo.

**Photos and videos (social media, events), same rules as the CMO's content
calendar:** anyone other than the owner, family included, signs the consent
form (`consent-form.md`) first. Children under 18 appear only with a
**parent's written consent**, and **never with their name, school or school
uniform** shown or said.

## Teachers (Sin Sehs) and young learners

- Only teachers with the **verified** mark (given by the owner in `/admin`
  after a check, e.g. clan-association teacher or known to a partner) can be
  contacted by 13–17s.
- Lessons with under-18s: a parent knows and agrees; online, or in a public
  place, or with the parent present. Never alone at a private home.
- Fees are agreed with the parent, not the child.
- A teacher who breaks these rules loses the verified mark and the account.

## Reports involving a child

Same channel as all reports ([project email] or the in-app report button
once built), but handled first:

1. **Same day, within a few hours where possible.** The owner checks
   [project email] at least twice a day once the app is public.
2. If it suggests a child is **in danger now**: tell the reporter to call
   **999**; the owner also reports to the Singapore Police Force.
3. **Suspend the adult's account at once** (`/admin` → deactivate) while we
   look into it. Remove the content.
4. **Keep evidence; don't spread it.** Note what was reported, when and by
   whom. Never forward or save sexual images of a child, even as evidence:
   tell the police where it is instead.
5. **Tell the child's parent** (we have their email for under-13s and for
   teens who've linked a parent) unless that would put the child at risk.
6. Close the account for good if the report holds. Record the outcome (no
   personal details) in a private log the owner keeps, not in this repo.

## Data handling for children (for the privacy policy, with the CTO)

The publishable wording is in `privacy-children.md`.

- Collect only: nickname, age band, dialects, and for under-13s a parent's
  email. No phone number, school, photo or precise location for under-18s.
  Region stays an approximate area (as today).
- No ads, no tracking identifiers, no third-party analytics on child
  accounts.
- A child or parent can delete the account and everything in it from the
  app; deleting is as easy as signing up.
- Data breach: tell affected parents, and teens in plain words.
- Owner and CTO do a short DPIA before the Play launch, using PDPC Annex A.

## [product change] list for the CTO (via the GM)

In order of urgency:

1. **Remove the "Under 18" age filter** from Find people and stop listing
   under-18s there at all. Today `api/users/profiles` returns an "Under 18"
   age band and `community/people` lets any member filter by it, so an adult
   can search for teenagers. Needed even before the age rules.
2. **Neutral age screen at sign-up** (month/day/year, nothing pre-filled),
   stored as an age band. Existing members: ask once on next sign-in.
3. **Parent consent by email** for under-13 accounts, and parent approval
   before a 13–17 can message (Google's "adult action").
4. **Turn off for under-13s:** messages, connection requests, comments,
   publishing recordings, meetup proposals. **For 13–17:** connection
   requests only *to* verified teachers; no meetup proposals.
5. **"Be safe online" reminder** before a young member's first message or
   comment (Google item 7).
6. **Report button** on messages, comments, recordings and profiles, with
   reports about children flagged first, and **block a user**. Google's
   user-generated content policy requires both for every audience, so this
   is a Play blocker, not only a child-safety item.
6a. **Terms of use** that members accept before their first comment,
   recording or message (Google UGC policy), separate from the privacy
   policy. Community drafts the plain-language terms with the guidelines.
6b. **Parent controls:** a parent who gave consent can switch a child's
   messaging off again (Google: adults must be able to manage social
   features).
7. **Google sign-in check:** the Families policy says services not meant for
   children must sit behind the age screen; confirm Google sign-in is
   allowed for child users, or offer under-13 accounts through the parent.
8. **Account deletion** from inside the app.

## Decisions for the owner

1. **Keep "all ages", or declare 13+?** Google says pick all ages only if the
   app is designed for children too, and flags search (ages 6–8) and
   user-to-user features (ages 9–12). All ages works **only with the
   restrictions above**; 13+ avoids parent-consent flows but loses
   primary-school learners and the Teacher Approved programme.
2. **Under-13s:** accounts with a parent's email consent (recommended), or
   no accounts at all (learn without signing in).
3. **13–17 messaging:** with verified teachers after parent approval
   (recommended), or no messaging until 18.
4. Who checks teachers before giving the verified mark, and what the check is.
