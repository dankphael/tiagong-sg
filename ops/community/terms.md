# Terms of use (draft for /terms)

Owner: Community. For the CTO to publish at `/terms`, and to show as a
one-screen "I agree" step before a member's first comment, word, recording or
message (Google Play's user-generated content policy requires members to
accept terms before posting:
[Google](https://support.google.com/googleplay/android-developer/answer/9876937)).

Matches: the community guidelines (`guidelines.md`, PR #33), the child-safety
design (under 13: no account; 13–17: hidden from adults), the CTO's
`/privacy` page (PR #49), and the voice question in
`ops/linguistics/review-screen.md`.

**Before publishing:**
- Lines in [brackets] describe features not built yet. Publish them only once
  they're live; otherwise leave them out. The terms must describe what the
  app really does.
- The owner should ask someone with legal training to read this once. It's
  written in plain words on purpose; a lawyer may tighten sections 7 and 9.
- Set the date.

---

# Terms of use

Last updated: [date]

These are the rules for using tiagongSG (tiagongsg.com and the tiagongSG
app). They're short and in plain words. By making an account, you agree to
them. Our [privacy policy](/privacy) explains what we keep about you.

## 1. What tiagongSG is

tiagongSG is a free, non-profit place to learn Singapore's Chinese dialects:
Hokkien, Teochew, Cantonese, Hakka and Hainanese. It's run from Singapore.
There are no ads and nothing to buy.

## 2. Who can make an account

- **13 and over.** Anyone can use the dictionary, games and lessons without
  an account. Accounts are for people 13 and over. If you're under 13, please
  don't make one; if a parent finds one, we'll delete it.
- **13 to 17:** you can have your own account. Read these terms with a parent
  if anything is unclear. Adults won't see you in the people list.
  [hidden from adults]
- **One account per person,** signed in with your own Google account. Tell
  us your real age group when asked. [age check]
- Keep your account to yourself, and tell us at tiagongsingapore@gmail.com if someone
  else gets into it.

## 3. Your words and recordings

**They're still yours.** When you add a word, meaning, example, comment or
voice recording, you keep any rights you have in it.

**You let us use them, for free, so learners can learn from them.** By
adding something, you give tiagongSG permission to keep it, show it, play it,
copy it and adapt it (for example, trim a recording or put a word into a
game) on the tiagongSG website and app, for as long as it's on the site.
Other members may listen to and use it for their own learning.

**We ask before using it elsewhere.** We won't use your recording or your
words in social media posts, videos or printed material without asking you
first.

**Your name goes with your recordings.** Recordings show the name on your
profile. You can change it to a nickname any time.

**Public or for checking only.** [When you first record, we ask: "Can learners
hear your voice?" If you say yes, your recordings are public. If you say no,
we keep them only to check words, and never play them to the public. You can
change your answer any time.] Until that choice exists, every recording on the
site is public.

**Taking it down.** You can delete your own comments. To remove a word or
recording you added, ask us at tiagongsingapore@gmail.com and we'll do it within 7 days
[or tap Delete on it]. When you delete your account, we delete your words, comments and
recordings (see the privacy policy for how long backups take).

## 4. Other people's voices

- **Only record yourself, or someone who has said yes** after you've told
  them, in words they understand, that their voice will be online.
- **Never record a child under 13.** Recording anyone aged 13 to 17 needs a
  parent's permission. Never say a child's full name or school.
- No strangers in the background, no music or TV.
- If someone you recorded changes their mind, delete the recording or tell us
  and we'll remove it.

## 5. How to behave

Follow our [community guidelines](/guidelines). In short:

- Be kind, especially to elders and learners.
- Keep comments about the words.
- Add only what's true and what you know; don't copy from books or websites
  without permission.
- Never ask anyone for money, bank details, NRIC numbers or passwords.
- **Never ask a young member for their phone number, school, address or
  photos, or to move to another app.**
- No harassment, threats, hate, sexual content, spam, adverts or scams.
- Don't pretend to be someone else, and don't try to break or overload the
  site.

## 6. What we remove, and what happens

We (and custodians, the native speakers who look after each dialect) may
**remove** anything that breaks these terms or the guidelines, is wrong, or
was added without the speaker's consent.

Depending on what happened, we may:
- remove the content;
- send you a reminder of the rules;
- **close your account**.

Threats, scams, harassment, and anything sexual involving a young person mean
the account is closed straight away, and we may tell the police.

**Report** anything worrying [with the Report button, or] at tiagongsingapore@gmail.com.
Reports involving young members are handled first, the same day. You can
**block** anyone you don't want to hear from. [report and block buttons]

**Think we got it wrong?** Reply to us at tiagongsingapore@gmail.com. Someone other than
the person who removed it will look again.

## 7. The dictionary is a work in progress

Many words were first drafted with AI and are labelled "AI draft" until a
native speaker checks them. Meanings, spellings, tones and recordings may be
wrong. Please don't rely on tiagongSG where a mistake could matter (for
example, official, legal or medical use). Spot a mistake? Tap **Flag issue**
on the word.

## 8. Meeting people

tiagongSG doesn't arrange lessons, take payments or check members, except
teachers we mark as "verified". If you meet anyone from the site, meet in a
public place and tell a family member. Under 18? Your parent must know. Any
fee is agreed between you and the other person; we're not part of it.

## 9. The service

- tiagongSG is free and provided as it is. We'll try to keep it running and
  your work safe, but we can't promise it will always be available or free of
  mistakes.
- We may change or stop features. If we ever close tiagongSG, we'll try to
  give you notice and a way to keep what you added.
- As far as Singapore law allows, we aren't responsible for losses from using
  the site, from mistakes in the dictionary, or from what other members say or
  do. Nothing here takes away rights you have by law.
- Singapore law applies to these terms.

## 10. Changes

If we change these terms, we'll update the date at the top. For big changes,
we'll tell you on the site [and ask you to agree again] before they apply.

## 11. Contact

Questions, reports or requests: **tiagongsingapore@gmail.com**.

---

## Notes for the CTO

- **"I agree" step:** before the first comment, word, recording or message,
  show a short screen: "Before you post: be kind, add only what's true, only
  record people who said yes, never ask young members for personal details.
  [Read the terms] [Read the guidelines] **I agree**". Store
  `terms_accepted_at` and `terms_version` on the user; ask again only when
  the version changes.
- **Own-content delete:** today only custodians and admins can remove a
  recording or word (`api/variants/[id]` DELETE); letting the author delete
  their own would match section 3.
- **Pages linked:** `/privacy` (PR #49) and `/guidelines` (text in
  `guidelines.md`, PR #33; first section only). If `/guidelines` isn't live,
  link to the section of this page instead.
- **Matches `moderation-gaps.md` (PR #51):** report, block and the terms
  step are the Play blockers.
- Footer: add "Terms" next to "Privacy".

## Decisions for the owner

1. **Licence for others:** as drafted, members may use recordings only for
   their own learning. A Creative Commons licence (e.g. CC BY-NC) would let
   schools and clans reuse recordings freely with credit. Recommended later,
   once speakers understand and agree; not now.
2. **Legal read:** one look by someone with legal training before publishing.
