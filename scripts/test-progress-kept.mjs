// Signing in never erases a member's learning progress. Runs the real
// routes against a tiny in-memory users table. Needs no database.
// Run: node scripts/test-progress-kept.mjs
import assert from "node:assert/strict";
import { register } from "node:module";

process.env.JWT_SECRET = "test-only";
process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID = "test-client";
const src = new URL("../src/", import.meta.url).href;
register("data:text/javascript," + encodeURIComponent(`
  export async function resolve(spec, ctx, next) {
    if (spec === "@/lib/db") return { url: "data:text/javascript," + encodeURIComponent("export const query = (t, p) => globalThis.testDb(t, p); export const withTransaction = fn => globalThis.testTransaction(fn);"), shortCircuit: true };
    if (spec.startsWith("@/")) return { url: "${src}" + spec.slice(2) + ".js", shortCircuit: true };
    return next(spec, ctx);
  }
  export async function load(url, ctx, next) {
    return next(url, url.startsWith("${src}") ? { ...ctx, format: "module" } : ctx);
  }`));

const users = [];
const copy = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
// FOR UPDATE waits for the transaction that holds the row, as Postgres does.
let held = Promise.resolve();
globalThis.testTransaction = async fn => {
  let release = () => {};
  const query = async (sql, params) => {
    if (/FOR UPDATE/i.test(sql)) {
      const before = held;
      held = new Promise(r => { release = r; });
      await before;
    }
    return globalThis.testDb(sql, params);
  };
  try { return await fn({ query }); } finally { release(); }
};
globalThis.testDb = async (sql, params) => {
  if (/^\s*SELECT/i.test(sql)) {
    const cols = sql.match(/SELECT([\s\S]*?)FROM/i)[1].split(",").map(c => c.trim());
    const by = /WHERE email/i.test(sql) ? "email" : "id";
    // Only the columns asked for, like the real thing.
    const rows = users.filter(u => u[by] === params[0]).map(u => Object.fromEntries(cols.map(c => [c, copy(u[c] ?? null)])));
    return { rows, rowCount: rows.length };
  }
  if (/UPDATE users SET progress/i.test(sql)) {
    users.find(u => u.id === params[1]).progress = JSON.parse(params[0]);
    return { rows: [], rowCount: 1 };
  }
  throw new Error("Unexpected query: " + sql);
};
globalThis.fetch = async url => Response.json({
  aud: "test-client", email: new URL(url).searchParams.get("id_token") + "@t.test", email_verified: "true", name: "Ah Hock",
});

const google = await import("../src/app/api/auth/google/route.js");
const route = await import("../src/app/api/users/progress/route.js");
const call = (fn, body, token) => fn(new Request("http://t/", {
  method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(body),
}));
const signIn = async name => (await call(google.POST, { credential: name })).json();

const LEARNT = { lastDialect: "teochew", knownCards: { a: true, b: true }, completedCategories: { "teochew-food": true }, cardIndex: 3 };
const EMPTY = { lastDialect: null, knownCards: {}, completedCategories: {} };
const reset = () => users.splice(0, users.length,
  { id: 1, email: "one@t.test", first_name: "One", progress: copy(LEARNT), heritage_story: "Our story", leaderboard_opt_out: true },
  { id: 2, email: "two@t.test", first_name: "Two", progress: {} });

reset();
const one = await signIn("one");
assert.deepEqual(one.user.progress, LEARNT, "signing in with Google returns saved progress");
assert.equal(one.user.heritageStory, "Our story", "and the family story, which Edit Profile saves back");
assert.equal(one.user.leaderboardOptOut, true, "and the leaderboard choice");
const two = await signIn("two");
assert.deepEqual(two.user.progress, {}, "a member with none gets an empty record, not a missing one");

// A page opened before the fix still sends everything it has: nothing.
assert.equal((await call(route.PATCH, EMPTY, one.token)).status, 200);
assert.deepEqual(users[0].progress, LEARNT, "an old page's empty save erases nothing");

// The browser's side, talking to the real route.
const { createProgressSync, applyProgressChanges } = await import("../src/lib/progressSync.js");
let device = { token: null }; // localStorage, shared by the tabs of one browser
let network = "up", sent = 0;
const tab = (restore = () => {}) => createProgressSync({
  restore,
  getToken: () => device.token,
  send: (token, changes) => {
    sent++;
    if (network === "down") return Promise.reject(new TypeError("offline"));
    if (network === "broken") return Promise.resolve(new Response("{}", { status: 500 }));
    return call(route.POST, { changes }, token);
  },
});
const know = (p, ...ids) => ({ ...p, knownCards: { ...p.knownCards, ...Object.fromEntries(ids.map(i => [i, true])) } });

// Not loaded, or a reply with no progress in it: never saves.
device.token = one.token;
let t = tab();
assert.equal(await t.save(EMPTY), "nothing");
assert.equal(t.loaded(1, undefined), false);
assert.equal(await t.save(know(EMPTY, "c")), "nothing");
assert.equal(sent, 0, "nothing was sent before progress loaded");
assert.deepEqual(users[0].progress, LEARNT);

// Loaded: nothing to say until something changes; then guest progress is added.
t.loaded(1, one.user.progress);
assert.equal(await t.save(LEARNT), "nothing");
assert.equal(await t.save(know(LEARNT, "guest")), "saved");
assert.deepEqual(users[0].progress, know(LEARNT, "guest"), "guest progress joins, nothing lost");

// Marking a card as not known still removes it, even right after adding it.
await Promise.all([t.save(know(LEARNT, "guest", "x")), t.save(LEARNT)]);
assert.deepEqual(users[0].progress, LEARNT);

// The sign-up form, sent for an account that already exists (made in another
// tab, or a retry): the reply is that account. Its progress goes on the page
// before anything can be saved, so the empty page doesn't remove it.
reset();
const again = await (await call(google.POST, { credential: "one", profileData: { firstName: "One" } })).json();
assert.deepEqual(again.user.progress, LEARNT);
let page = know(EMPTY, "guest"); // what the sign-up page holds
device.token = again.token;
const form = tab(p => { page = { ...page, ...p }; });
assert.equal(form.loaded(again.user.id, again.user.progress), true);
assert.deepEqual(page, LEARNT, "loading puts the saved progress on the page");
page = know(page, "guest");
assert.equal(await form.save(page), "saved");
assert.deepEqual(users[0].progress, know(LEARNT, "guest"));

// Two tabs, same member: each keeps the other's work.
reset();
const a = tab(), b = tab();
a.loaded(1, copy(LEARNT)); b.loaded(1, copy(LEARNT));
await Promise.all([a.save(know(LEARNT, "fromA")), b.save(know(LEARNT, "fromB"))]);
assert.deepEqual(users[0].progress, know(LEARNT, "fromA", "fromB"));

// Someone else signs in in another tab: this tab saves to neither account.
reset();
device.token = two.token;
assert.equal(await a.save(know(LEARNT, "fromA", "late")), "nothing");
assert.deepEqual([users[0].progress, users[1].progress], [LEARNT, {}]);

// Sign out, then a different member on the same page.
a.clear();
assert.equal(await a.save(EMPTY), "nothing");
a.loaded(2, two.user.progress);
await a.save(know(EMPTY, "z"));
assert.deepEqual(users[0].progress, LEARNT);
assert.deepEqual(users[1].progress, { knownCards: { z: true } });

// Expired session: refused, and nothing changes.
const jwt = (await import("jsonwebtoken")).default;
device.token = jwt.sign({ userId: 1 }, "test-only", { expiresIn: -10 });
t = tab(); t.loaded(1, copy(LEARNT));
assert.equal(await t.save(know(LEARNT, "late")), "expired");
assert.deepEqual(users[0].progress, LEARNT);

// Offline or a server error: kept, and sent with the next save.
device.token = one.token;
for (const how of ["down", "broken"]) { network = how; assert.equal(await t.save(know(LEARNT, "late")), "failed"); }
network = "up";
assert.equal(await t.save(know(LEARNT, "late", "later")), "saved");
assert.deepEqual(users[0].progress, know(LEARNT, "late", "later"));

assert.deepEqual(applyProgressChanges(null, null), {}, "odd input is harmless");
console.log("Learning progress: all cases passed");
