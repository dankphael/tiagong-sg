# Privacy policy: children and young people (draft wording)

Owner: Community. Status: draft for the owner to approve and the CTO to
publish as a section of the privacy policy page. Plain words, written so a
13-year-old and a grandparent can both follow it (PDPC expects notices
children can understand, para 4.2 of its
[children's data guidelines](https://www.pdpc.gov.sg/-/media/files/pdpc/pdf-files/advisory-guidelines/advisory-guidelines-on-the-pdpa-for-children's-personal-data-in-the-digital-environment_mar24.pdf)).

**Bracketed items** describe features the CTO hasn't built yet
(`child-safety.md`, product changes). The policy must describe what the app
really does on the day it's published (Google requires the policy to
accurately reflect data practices), so **remove or reword any bracketed
sentence whose feature isn't live**. Lines marked `[CTO: …]` need a fact
only the CTO has.

---

## Children and young people

tiagongSG is for learners of all ages, from grandchildren to grandparents.
We take extra care with anyone under 18.

### If you're under 13

- You can use the dictionary, games and lessons.
- To make an account, **a parent or guardian must agree first**. When you
  sign up, we ask for your date of birth; if you're under 13, we email your
  parent and your account only starts when they say yes. [parent consent by
  email]
- You can add words and meanings. They show your nickname, not your real
  name. [nickname only for under-13s]
- You **can't** send or receive messages, post comments, appear in the
  people list, or put your voice on the site. [age-based limits]

### If you're 13 to 17

- You can make your own account and use most of the app.
- You **won't appear** in the people list, and nobody can send you a
  connection request. [hidden from directory]
- You can message a **verified teacher** only after a parent agrees by email.
  [parent approval for messaging]
- If you record your voice, it's **public** so learners can hear it, shown
  with your name or nickname. You or your parent can ask us to delete it at
  any time.

### What we collect from children

Only what the app needs:

| What | Why |
|---|---|
| Name and email from your Google account | To sign you in. You can change the name shown to a nickname. |
| Age group (worked out from your date of birth; we don't keep the full date) | To apply the rules above. [age screen] |
| Your parent's email (under 13) | To ask for and record their consent. [parent consent] |
| Dialects you're learning, your progress, streak and points | To run lessons and games. |
| Words, meanings, comments and recordings you add | To share them with other learners. |
| Messages (13–17, with a verified teacher) | To deliver them. |

**We never collect from children:** phone numbers, home address, school,
photos, or precise location. Your area (e.g. "East") is only shown if you
choose it, and never to other members for anyone under 18.
**We don't** show ads, use advertising IDs, sell data, or use outside
tracking or analytics. [CTO: confirm still true at publication]

### Who can see what

- **Public:** recordings and words you add (with your name or nickname),
  your nickname on the leaderboard.
- **Other members:** nothing more for anyone under 18.
- **Us:** we don't read messages. We look at one only if someone reports it,
  or the law requires it.
- Your data is stored with the companies that run our database and website.
  [CTO: name them and where they store data, e.g. "Supabase (database,
  region …) and Vercel (website, region …)"]

### What parents and guardians can do

Write to [project email] from the email address you gave us, or use the app
where shown:

- **See** what we hold about your child.
- **Delete** any recording, word or comment your child added.
- **Switch off** messaging for your child at any time. [parent controls]
- **Withdraw consent and delete the account.** Deleting is as easy as
  signing up: [Profile → Delete account] or email us. [in-app deletion]
- We reply within 3 working days, and act on safety concerns the same day.

### Keeping children safe

- Before a young member sends their first message or comment, the app shows
  a short reminder about staying safe online. [safety reminder]
- Members must agree to our community guidelines before posting. [terms
  acceptance]
- Anyone can report a message, comment, recording or person, and block
  someone. Reports involving children are handled first. [report and block]
- Teachers who can message young members are checked by us first.

### If something goes wrong

If children's data is ever exposed in a data breach, we'll tell parents
(where we have their email) and the young member, in plain words, and the
Personal Data Protection Commission where the law requires it.

### Turning 18

When you turn 18, your account carries on as an adult account. Anything you
or your parent agreed to before still counts, and you can change it any time.

### Questions

Email [project email]. If you're a young member, it's fine to ask a parent
to write for you.

---

## Notes for the CTO and owner

- **Matches:** `child-safety.md` (rules by age), `guidelines.md`
  (community rules), `consent-form.md` (filming and photos, used by the CMO),
  and the CMO's Families checklist in `ops/marketing/play-listing.md`.
- **Google Play data-safety form** must match this section: microphone
  (voice recordings) is sensitive data Google wants disclosed; no device
  identifiers or phone number from children
  ([Families policy](https://support.google.com/googleplay/android-developer/answer/9893335),
  [Data practices in Families apps](https://support.google.com/googleplay/android-developer/answer/11043825)).
- **Google sign-in for under-13s:** the Families policy says mixed-audience
  apps must not require sign-in through a service not approved for
  child-directed use. The CTO should confirm Google sign-in is allowed for
  child users; if not, under-13s use the app without an account, and this
  section changes to say so.
- The "region" line assumes under-18s' region is hidden from other members;
  today `api/users/profiles` returns region for everyone in the directory.
- Owner: a short data protection impact assessment (PDPC Annex A questions)
  before the Play launch is recommended by the PDPC.
