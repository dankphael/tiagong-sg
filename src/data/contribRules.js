// Contribution rewards and contributor ranks, shared by the server (which
// pays the XP — see src/lib/contribXp.js) and the client (which shows the
// same numbers up front, so what a task promises is what it pays).

// XP per contribution type, paid in two parts: `now` the moment it's
// submitted, `confirmed` once the community upvotes it (instant-publish
// types) or a custodian approves it (new words, flags). A new word that
// arrives with its own recording earns `audioBonus` on approval too.
export const CONTRIB_XP = {
  pronunciation_audio: { now: 10, confirmed: 15 },
  new_word: { now: 10, confirmed: 50, audioBonus: 20 },
  usage_example: { now: 5, confirmed: 10 },
  interpretation: { now: 5, confirmed: 15 },
  correction: { now: 5, confirmed: 10 },
  error_flag: { now: 0, confirmed: 10 },
};

// At most this much "right away" XP in any rolling 24 hours, so mass
// low-effort submissions can't farm the board. Confirmed XP is uncapped:
// it only arrives once someone else has vouched for the work.
export const DAILY_SUBMIT_XP_CAP = 100;

// Checking words (/check) counts as building too, up to this much in any
// rolling 24 hours. After that, checks still save, but earn nothing.
export const CHECK_POINTS = 10;
export const DAILY_CHECK_XP_CAP = 100;

// Weekly goal shown on the Contribute page.
export const WEEKLY_RECORDING_GOAL = 5;

// How many recordings one member can send. Enough for a long record-mode
// session; the daily XP cap already stops farming, and every clip still
// needs an upvote before it pays the rest.
export const RECORDINGS_PER_HOUR = 20;
export const RECORDINGS_PER_DAY = 100;
// All contribution types together, per hour.
export const CONTRIBUTIONS_PER_HOUR = 40;

export function totalXpFor(type, { hasAudio = false } = {}) {
  const r = CONTRIB_XP[type];
  if (!r) return 0;
  return r.now + r.confirmed + (hasAudio && r.audioBonus ? r.audioBonus : 0);
}

// Contributor ranks, from lifetime contribution XP. Separate from learner
// levels (src/data/xpSystem.js): this is standing as a builder of the archive.
export const CONTRIB_RANKS = [
  { id: "collector", name: "Sound Collector", chinese: "拾音人", minXp: 10 },
  { id: "keeper", name: "Keeper of Words", chinese: "守字人", minXp: 150 },
  { id: "voice", name: "Village Voice", chinese: "乡音使者", minXp: 500 },
  { id: "archive", name: "Living Archive", chinese: "活字典", minXp: 1500 },
];

export function getContribRank(xp) {
  let rank = null;
  for (const r of CONTRIB_RANKS) if ((xp || 0) >= r.minXp) rank = r;
  return rank;
}

export function getNextContribRank(xp) {
  return CONTRIB_RANKS.find(r => (xp || 0) < r.minXp) || null;
}

// xp_events.source values for contributions all start with "contrib", so
// one LIKE separates archive-building XP from learning XP. Older rows use
// 'contribution_accepted' / 'contribution_upvoted', which match too.
export const CONTRIB_SOURCE_PREFIX = "contrib";
