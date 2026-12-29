import { CONTRIB_XP, DAILY_SUBMIT_XP_CAP } from "../../data/contribRules.js";

// What "Your contributions" says about a member's own contributions, worked
// out from GET /api/contributions. No React, so it can be tested on its own
// (scripts/test-my-contributions.mjs).

export const TYPE_LABELS = {
  correction: "Correction",
  new_word: "New word",
  usage_example: "Example sentence",
  error_flag: "Reported problem",
  pronunciation_audio: "Recording",
  interpretation: "Meaning",
};

const confirmedShare = s => {
  const rules = CONTRIB_XP[s.type] || { confirmed: 0 };
  return rules.confirmed + (s.type === "new_word" && s.payload?.audioClipId && rules.audioBonus ? rules.audioBonus : 0);
};

// Plain-words status for one contribution, and what it can still earn.
export function describe(s) {
  const more = confirmedShare(s);
  switch (s.status) {
    case "pending": return { label: "Waiting for a custodian", tone: "wait", more, when: "when it's approved" };
    case "accepted": return { label: "Approved", tone: "ok" };
    case "published": return s.xp_awarded
      ? { label: "Live · the community upvoted it", tone: "ok" }
      : { label: `Live${s.score ? ` · score ${s.score > 0 ? "+" : ""}${s.score}` : ""}`, tone: "live", more, when: "with its first upvote" };
    case "rejected": return { label: "Not added", tone: "no" };
    case "removed": return { label: "Taken down by a checker (not public)", tone: "no" };
    case "review_only": return { label: "Kept for checking only (not public)", tone: "ok" };
    default: return { label: s.status, tone: "wait" };
  }
}

export function summary(s) {
  const p = s.payload || {};
  if (s.type === "new_word") return [p.romanized || p.traditional, p.english].filter(Boolean).join(" · ");
  if (s.type === "pronunciation_audio") return `Recording${s.duration_ms ? ` (${(s.duration_ms / 1000).toFixed(1)}s)` : ""}${p.snapshot?.phrase ? ` of ${p.snapshot.phrase}` : ""}`;
  return p.proposedValue || p.exampleText || p.meaning || p.description || "";
}

// One card per recorded word, holding every recording of it the member can
// play. Anything else (other types, a family member's recording, one that
// was turned down) is a card of its own. The API sends newest first, so a
// card sits where its newest recording was.
export function groupMine(rows) {
  const cards = new Map();
  for (const s of rows) {
    const key = s.voice?.key || `id:${s.id}`;
    if (cards.has(key)) cards.get(key).items.push(s);
    else cards.set(key, { key, voice: s.voice || null, dialect: s.dialect, items: [s] });
  }
  return [...cards.values()];
}

// Is it public? An approved report isn't something people can see.
export const isLive = s => s.status === "published" || (s.status === "accepted" && s.type !== "error_flag");

const sum = (list, of) => list.reduce((n, s) => n + of(s), 0);
export const earnedBy = list => sum(list, s => s.xp_earned || 0);
export const possibleFor = list => sum(list, s => describe(s).more || 0);

// The sentence under the heading and the three totals. `same`: every one is a
// live recording waiting for its first upvote, so the sentence covers them
// all and the cards needn't repeat it.
export function totals(rows) {
  const live = rows.filter(isLive), recordings = rows.every(s => s.type === "pronunciation_audio");
  const open = rows.filter(s => describe(s).more);
  const allLive = live.length === rows.length;
  const each = CONTRIB_XP.pronunciation_audio.confirmed;
  const same = allLive && recordings && open.length === rows.length && rows.every(s => !s.score);
  const groups = [
    [live.length, "live"],
    [rows.filter(s => s.status === "pending").length, "waiting for a custodian"],
    [rows.filter(s => s.status === "review_only").length, "kept for checking only"],
    [rows.filter(s => s.status === "accepted" && !isLive(s)).length, "approved"],
    [rows.filter(s => s.status === "rejected").length, "not added"],
    [rows.filter(s => s.status === "removed").length, "taken down"],
  ].filter(([n]) => n);
  const first = !allLive ? `${groups.map(([n, text]) => `${n} ${text}`).join(", ")}.`
    : rows.length === 1 ? (recordings ? "Your recording is live." : "It's live.")
    : recordings ? `All ${rows.length} recordings are live.` : `All ${rows.length} are live.`;
  const play = rows.some(s => s.voice) ? " Tap a picture to hear yourself." : "";
  const rest = same ? ` ${rows.length === 1 ? "It" : "Each one"} earns ${each} more points when someone upvotes it.` : "";
  const upvotes = open.every(s => s.status === "published");
  return {
    same, line: first + play + rest,
    live: [live.length, live.length && live.every(s => s.type === "pronunciation_audio") ? `recording${live.length === 1 ? "" : "s"} live` : "live now"],
    points: [earnedBy(rows), "points from these"],
    more: [possibleFor(rows), !open.length ? "more points to come" : upvotes ? `more if ${open.length === 1 ? "it's" : "all are"} upvoted` : "more if all are upvoted or approved"],
  };
}

// True only when the member's own list proves that the daily limit is why
// this one earned nothing right away: what the others were paid on submitting
// in the 24 hours before it already comes to the limit. The server pays by
// the same window (lib/contribXp.js). Deleted work isn't in the list, so
// this can miss a case, but never claims one that isn't so.
export function heldByDailyLimit(s, rows) {
  if (s.family || s.xp_earned || !CONTRIB_XP[s.type]?.now || !["published", "pending", "review_only"].includes(s.status)) return false;
  const at = Date.parse(s.created_at), from = at - 24 * 60 * 60 * 1000;
  const paid = rows.filter(r => r.id !== s.id && !r.family && Date.parse(r.created_at) > from && Date.parse(r.created_at) <= at)
    .map(r => {
      const confirmed = r.status === "accepted" || r.xp_awarded ? confirmedShare(r) : 0;
      return Math.max(0, Math.min(CONTRIB_XP[r.type]?.now || 0, (r.xp_earned || 0) - confirmed));
    });
  return paid.reduce((a, b) => a + b, 0) >= DAILY_SUBMIT_XP_CAP;
}
