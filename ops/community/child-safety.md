# Child safety policy

Owner: Community. Status: draft for the owner to approve. Written 2026-12-19
after the owner chose **all ages** as the Google Play target audience. This
file is policy and plain-language rules; the CTO's `app-phase2.md` covers how
the app enforces them. Items marked **[product change]** need the CTO (via
the GM) before the Play launch.

**Decided design (GM, owner delegated, 2026-12-20):** under 13s **learn
without an account**, so we collect nothing from them; 13–17s have their own
accounts and are **hidden from adults** in People and Sin Seh by default. The
CTO's `/privacy` page (PR #49) says the same. This replaces the earlier
parent-consent accounts for under-13s.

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
Under 13: no account is made and the date isn't kept. 13 and over: we keep
only the age group, not the full date.

| Feature | Under 13 (no account) | 13–17 | 18+ |
|---|---|---|---|
| Dictionary, games, lessons, listening | Yes, without signing in; progress stays on their device | Yes | Yes |
| Account | **No.** If a parent finds one, we delete it | Yes, with a plain-language privacy notice | Yes |
| Add words, examples, meanings, comments | No (needs an account) | Yes | Yes |
| **Publish voice recordings** | No | Yes; public, and the teen or a parent can have any recording deleted, no questions asked | Yes |
| **Seen by adults in People / Sin Seh** | n/a | **No, hidden by default** | Yes, if they choose |
| Connection requests and messages | No | Adults can't find them, so can't start contact; a teen may contact a teacher, with a "be safe online" reminder first | Yes |
| In-person meetups | n/a | Only with a parent knowing | Yes |

Plain-language version for the guidelines page (matches the CTO's
`/privacy` wording):

> **Under 13?** You can use the dictionary, games and lessons without an
> account; your progress stays on your device. Please don't make an account
> yet: accounts are for people 13 and over.
>
> **13 to 17?** You can make your own account. Adults won't see you in the
> people list. If you record your voice, it's public; you or your parent can
> have it deleted any time. Never share your phone number, school or address,
> and never meet anyone from the site without your parent knowing.
>
> **Grown-ups:** never ask a young member for their phone number, school,
> address or photos, or to move to another app. Doing so means your account
> is closed.

## Recordings by or of children

- **Under 13s can't record on the site** (no account), and members must not
  upload recordings of them.
- **13–17** may publish their own voice; it's public. They or a parent can
  ask for any recording to be taken down, no questions asked.
- **Adults recording a child** (e.g. a grandparent and grandchild together):
  not for under 13s (we keep nothing about them). For 13–17s, only with the
  parent's permission; no child's full name, school or face; the recording is
  credited to the adult.
- Recordings never include location or a photo.

**Photos and videos (social media, events), same rules as the CMO's content
calendar:** anyone other than the owner, family included, signs the consent
form (`consent-form.md`) first. Children under 18 appear only with a
**parent's written consent**, and **never with their name, school or school
uniform** shown or said.

## Teachers (Sin Sehs) and young learners

- Teens are hidden from adults, so **adults, including teachers, can't find
  or approach them first**. A teen may contact a teacher; we recommend
  teachers with the **verified** mark (given by the owner in `/admin` after a
  check, e.g. clan-association teacher or known to a partner).
- Lessons with under-18s: a parent knows and agrees; online, or in a public
  place, or with the parent present. Never alone at a private home.
- Fees are agreed with the parent, not the child.
- A teacher who breaks these rules loses the verified mark and the account.

## Reports involving a child

Same channel as all reports (tiagongsingapore@gmail.com or the in-app report button
once built), but handled first:

1. **Same day, within a few hours where possible.** The owner checks
   tiagongsingapore@gmail.com at least twice a day once the app is public.
2. If it suggests a child is **in danger now**: tell the reporter to call
   **999**; the owner also reports to the Singapore Police Force.
3. **Suspend the adult's account at once** (`/admin` → deactivate) while we
   look into it. Remove the content.
4. **Keep evidence; don't spread it.** Note what was reported, when and by
   whom. Never forward or save sexual images of a child, even as evidence:
   tell the police where it is instead.
5. **Tell the child's parent** if the reporter is the parent, or if the teen
   agrees to us contacting one, unless that would put the child at risk. (We
   don't hold parents' contacts.)
6. Close the account for good if the report holds. Record the outcome (no
   personal details) in a private log the owner keeps, not in this repo.

## Data handling for children (for the privacy policy, with the CTO)

The published wording is the CTO's `/privacy` page (PR #49); the longer
draft is `privacy-policy-children.md` (PR #45).

- **Under 13: nothing collected.** Progress stays on their device. An account
  found to belong to an under-13 is deleted on request.
- **13–17:** only what any member gives (name and email from Google, optional
  profile, learning, what they add, messages). No phone number, school,
  photo or precise location; region is a town area picked from a list.
- No ads, no tracking identifiers, no third-party analytics.
- Account deletion: by email today (within 7 days, per `/privacy`); in-app
  deletion is on the CTO's list.
- Data breach: tell affected teens in plain words, and parents where we can.
- Owner and CTO do a short DPIA before the Play launch, using PDPC Annex A.

## [product change] list for the CTO (via the GM)

In order of urgency:

1. **Remove the "Under 18" age filter** from Find people and stop listing
   under-18s there at all. Today `api/users/profiles` returns an "Under 18"
   age band and `community/people` lets any member filter by it, so an adult
   can search for teenagers. Needed even before the age rules.
2. **Neutral age screen at sign-up** (month/day/year, nothing pre-filled),
   stored as an age band. Existing members: ask once on next sign-in.
3. **No account under 13:** the age screen stops sign-up and keeps nothing
   (no parent-consent flow needed).
4. **Teens hidden from adults** in People / Sin Seh and their search, and
   adults can't send them connection requests. Age group of under-18s not
   shown to adults (today `/privacy` says members see an age group).
5. **"Be safe online" reminder** before a young member's first message or
   comment (Google item 7).
6. **Report button** on messages, comments, recordings and profiles, with
   reports about children flagged first, and **block a user**. Google's
   user-generated content policy requires both for every audience, so this
   is a Play blocker, not only a child-safety item.
6a. **Terms of use** that members accept before their first comment,
   recording or message (Google UGC policy), separate from the privacy
   policy. Community drafts the plain-language terms with the guidelines.
6b. **Managing teens' social features:** Google's "adult action" and
   "adults can manage social features" rules apply to children, i.e. under
   13s, who have no accounts here. Keep the safety reminder for teens; no
   parent controls are planned.
7. **Google sign-in check:** the Families policy says services not meant for
   children must sit behind the age screen. With no under-13 accounts,
   Google sign-in comes after the age screen, which meets this.
8. **Account deletion** from inside the app.

## Decisions for the owner

Decided 2026-12-20 (GM, owner delegated): all ages; under 13s learn without
an account; teens hidden from adults by default. Still open:

1. Can a teen choose to show their profile to adults? (The CTO's page doesn't
   promise it; leave it out unless built.)
2. Who checks teachers before giving the verified mark, and what the check is.
