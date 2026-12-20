# Review-queue rules: family-link and guest recordings

Owner: Community, **to agree with the CTO** (design: `ops/tech/family-link.md`,
PR #100). Status: draft. These rules are for the people who approve or reject
held clips: custodians of the dialect and admins (the owner).

They cover clips from the **family recording link** (`/r/<token>`, no
sign-in, speaker 18+) and, later, the **guest "Record 1 word" path**. Clips
from signed-in members follow the same rules.

## What the reviewer is deciding

**"Is this a real speaker, who agreed, saying this word in a way someone
really says it, with nothing in the clip that shouldn't be public?"**

Approval is **not** the same as checking the word's spelling or meaning. A
clip can be approved while the word stays "AI draft"; checking the word is
the `/check` screen's job (#87).

## Approve when all are true

1. **One person, an adult voice,** saying the word on screen (or their
   family's word for the same meaning; see 3).
2. **Clear enough to learn from:** you can hear the word over any background
   noise. A bit of room noise, an accent or a slow, careful voice is fine.
   Elders' voices are what we want; don't reject for a shaky or soft voice.
3. **Right word, or a real family form of it.** If the speaker clearly says a
   different word for the same thing (e.g. a Singapore loanword), approve it
   **as a variant** with a note, and tell the CLO. Don't "correct" it.
4. **Nothing private:** no names, addresses, phone numbers, IC numbers, or
   other people talking in a way you can make out.
5. **Consent was given** on the speaker's screen (the link shows
   `consent_at`). No consent record → reject.

## Reject when any is true

| Reason | Why |
|---|---|
| **Sounds like a child** (or a teen) | Link speakers must be 18+; under-13 voices are never kept. Reject even if they say it well. |
| **Sounds confused, distressed or pushed** (someone feeding every syllable, the speaker asking "what is this for?", upset, or clearly not understanding) | We only keep voices from people who understood and agreed. See below. |
| Wrong word with no clear meaning match, silence, cut off, or only noise | Not useful. |
| Personal details or another identifiable person in the clip | Privacy. |
| Music, TV or radio you can make out | Copyright and noise. |
| Rude, abusive, sexual, or a joke clip | Off-topic; also **Report** the link maker (#75). |
| Same speaker, same word, already approved | Keep one (the clearest); reject extras. |

Rejecting deletes the clip at once (CTO design). **When unsure, reject**: a
family can always record again; a public clip that shouldn't be there does
more harm.

## Voices of people who may be frail or confused

- We keep a voice only if the speaker **understood and agreed themself**. A
  relative or carer can't agree for them, and a family link doesn't change
  that.
- Signs to reject: the speaker sounds unsure what's happening; someone else
  is saying every word first and the speaker repeats it syllable by syllable;
  the speaker objects or sounds upset; long confused talk around the word.
- **Not** signs to reject: an old, soft or slow voice; a pause to remember;
  the speaker saying "we say it like this" before the word; a helper's short
  "go ahead" before the speaker talks.
- A reviewer who rejects for this reason doesn't contact anyone. If several
  clips from one link show it, the reviewer tells the owner, who may close
  the link and send the maker a gentle note pointing to `family-pairs.md`.

## Privacy rules for reviewers

- Listen **inside tiagongSG only**. Don't download, forward, screen-record or
  play clips to anyone else.
- Reviewers see the word, the dialect and the clip; the maker's private
  label (e.g. "Ah Ma") is for context only and is never repeated or made
  public.
- Never try to work out who the speaker is.
- Never message the speaker. Questions go to the owner, who goes through the
  link maker.

## Credit

Following the CTO design: approved clips are credited **"{maker's name}'s
family"** for adult makers and **"A tiagongSG family"** for makers under 18.
The speaker's own name is never collected.

**Proposal for the CTO (Community):** an optional **speaker alias** on the
consent screen ("What name should we show? e.g. Ah Ma from Toa Payoh; leave
empty for no name"), so elders who want credit get it, and so recordings
made at a centre aren't credited to the owner's family. Max 30 characters,
reviewed with the clip (reject the clip's credit, not the clip, if the alias
holds a full name plus an address, or anything rude).

## Takedown requests

Anyone heard in a clip, the link maker, or **the family of a speaker who has
died or can no longer decide** can ask us to remove a recording. No reason is
needed.

| Who asks | How | We do |
|---|---|---|
| Link maker | Deletes it themself (Profile → Record with your family) | Done at once |
| Speaker | Tells the maker, centre staff, or [project email] | Owner deletes all that speaker's clips within **3 days**, confirms back the same way |
| Family of a speaker who died or can't decide | [project email] or the maker | Same; we don't ask for proof of the relationship unless the request looks like abuse |
| Anyone else (e.g. "that's my neighbour") | [project email] | Owner listens, takes the clip down while checking, decides within 3 days |

- If a speaker can't be matched to clips with certainty, delete everything
  from that link rather than guess.
- Keep a private note of the request date and action (no names in the repo).
  It's the start of the moderation log (#51).

## Guest "Record 1 word" path (later)

Same rules, plus:
- The same "I am 18 or older" step as the family link; under 18 saves
  nothing.
- Guests have no account, so they **can't delete** their clip. Show a short
  **delete code** on the thank-you screen ("Keep this code to delete your
  recording: K7-4QX") and accept it at [project email], or a one-tap delete
  link valid for 7 days. [CTO check]
- Credit "A tiagongSG visitor", or the speaker alias if the alias option is
  built.
- Stricter: approve only clear, single-word clips; reject anything doubtful.

## Questions for the CTO

1. Add the optional **speaker alias** (above)? It also fixes credit for the
   owner's links at recording afternoons.
2. Can a family link carry a **public "recorded at" label** for centre
   sessions (e.g. "Recorded at [centre] AAC"), set by an admin only?
3. Does the reviewer screen show `consent_at` and the link's clip count, so
   reviewers can spot a forwarded link (many voices on one link)?
4. Your question 3 (Learners can hear my voice: Yes / No): Community agrees,
   and suggests the "No" clips go to the CLO's checking pool only, never to
   the public queue.
