// node scripts/test-my-contributions.mjs: what "Your contributions" on
// /contribute says (src/components/contribute/mine.mjs).
import assert from "node:assert/strict";
import { describe, groupMine, heldByDailyLimit, totals, TYPE_LABELS } from "../src/components/contribute/mine.mjs";
import { CONTRIB_XP, DAILY_SUBMIT_XP_CAP } from "../src/data/contribRules.js";

let id = 100;
const T = Date.parse("2026-12-20T10:00:00Z"), at = minutes => new Date(T + minutes * 60_000).toISOString();
const rec = (over = {}) => ({ id: id--, type: "pronunciation_audio", dialect: "hokkien", status: "published", payload: {}, created_at: at(0), xp_earned: 10, voice: { key: `hokkien|${id}`, clipId: id, heard: "public" }, ...over });

// Grouping: one card per recorded word, where its newest recording was.
const v = key => ({ key, clipId: 1, heard: "public" });
const rows = [rec({ id: 9, voice: v("a") }), rec({ id: 8, voice: v("b") }), rec({ id: 7, voice: v("a") }), rec({ id: 6, voice: null, status: "rejected" }), rec({ id: 5, type: "usage_example", voice: null }), rec({ id: 4, voice: null, family: true })];
assert.deepEqual(groupMine(rows).map(c => c.items.map(s => s.id)), [[9, 7], [8], [6], [5], [4]]);
assert.equal(groupMine(rows).flatMap(c => c.items).length, rows.length, "nothing goes missing");

// Every type and status has words of its own.
for (const type of Object.keys(CONTRIB_XP)) assert.ok(TYPE_LABELS[type], type);
for (const status of ["pending", "accepted", "published", "rejected", "removed", "review_only"]) assert.notEqual(describe({ type: "new_word", status }).label, status);

// Totals, and "all live" only when it's true.
const all = [rec(), rec(), rec({ xp_earned: 0 })];
assert.deepEqual([totals(all).line, totals(all).live, totals(all).points[0], totals(all).more], ["All 3 recordings are live. Tap a picture to hear yourself. Each one earns 15 more points when someone upvotes it.", [3, "recordings live"], 20, [45, "more if all are upvoted"]]);
assert.equal(totals([rec()]).line, "Your recording is live. Tap a picture to hear yourself. It earns 15 more points when someone upvotes it.");
const mixed = [...all, rec({ status: "review_only", voice: { key: "x", heard: "checkers" } }), rec({ type: "new_word", status: "pending", payload: { audioClipId: 1 } }), rec({ type: "error_flag", status: "accepted", voice: null }), rec({ status: "removed", voice: null, xp_earned: 0 })];
assert.equal(totals(mixed).line, "3 live, 1 waiting for a custodian, 1 kept for checking only, 1 approved, 1 taken down. Tap a picture to hear yourself.");
assert.deepEqual(totals(mixed).more, [45 + 70, "more if all are upvoted or approved"]);
for (const status of ["pending", "review_only", "rejected", "removed"]) assert.doesNotMatch(totals([...all, rec({ status })]).line, /All/, status);
assert.equal(totals([rec({ xp_awarded: true, xp_earned: 25 })]).line, "Your recording is live. Tap a picture to hear yourself.");
assert.ok(!totals([...all, rec({ xp_awarded: true, xp_earned: 25 })]).same);

// The daily limit is named only when the list proves it.
const ten = Array.from({ length: DAILY_SUBMIT_XP_CAP / 10 }, (_, i) => rec({ created_at: at(i) }));
const late = rec({ xp_earned: 0, created_at: at(60) });
assert.ok(heldByDailyLimit(late, [late, ...ten]));
assert.ok(!heldByDailyLimit(late, [late, ...ten.slice(1)]), "one short of the limit");
assert.ok(!heldByDailyLimit({ ...late, created_at: at(24 * 60) }, [late, ...ten]), "the first has dropped out of the 24 hours");
assert.ok(!heldByDailyLimit(late, [late, ...ten.slice(1), rec({ xp_awarded: true, xp_earned: 15, created_at: at(5) })]), "points for an upvote don't count");
assert.ok(heldByDailyLimit(late, [late, ...ten.slice(1), rec({ xp_awarded: true, xp_earned: 25, created_at: at(5) })]));
assert.ok(!heldByDailyLimit({ ...late, family: true }, [late, ...ten]), "family recordings never earn");
assert.ok(!heldByDailyLimit({ ...late, status: "removed" }, [late, ...ten]), "taken back, not held back");
assert.ok(!heldByDailyLimit(rec(), ten));

// One card on "How points add up" speaks for both examples and corrections.
assert.deepEqual(CONTRIB_XP.usage_example, CONTRIB_XP.correction);
console.log("my contributions: all checks passed");
