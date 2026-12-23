// Keeps a member's learning progress (known cards, finished categories, last
// dialect) safe between this browser and the server.
//
// The browser never sends "here is everything", because a page that hasn't
// loaded the member's progress would send nothing and erase it. It sends
// only what changed since the server's copy was loaded, for that member, and
// the server adds the changes to what it has. So two tabs don't undo each
// other either.

const MAPS = ["knownCards", "completedCategories"];
const plain = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

function tidy(p) {
  return { knownCards: plain(p?.knownCards), completedCategories: plain(p?.completedCategories), lastDialect: p?.lastDialect || null };
}

// What to send to turn `base` into `now`, or null. In the two maps, true
// means add and null means remove.
export function progressChanges(base, now) {
  const from = tidy(base), to = tidy(now), out = {};
  for (const m of MAPS) {
    const d = {};
    for (const k of Object.keys(to[m])) if (to[m][k] && !from[m][k]) d[k] = true;
    for (const k of Object.keys(from[m])) if (from[m][k] && !to[m][k]) d[k] = null;
    if (Object.keys(d).length) out[m] = d;
  }
  if (to.lastDialect && to.lastDialect !== from.lastDialect) out.lastDialect = to.lastDialect;
  return Object.keys(out).length ? out : null;
}

// Server side: the saved progress with those changes added.
export function applyProgressChanges(saved, changes) {
  const next = { ...plain(saved) };
  for (const m of MAPS) {
    const d = plain(changes?.[m]);
    if (!Object.keys(d).length) continue;
    const map = { ...plain(next[m]) };
    for (const [k, v] of Object.entries(d)) { if (v) map[k] = true; else delete map[k]; }
    next[m] = map;
  }
  if (typeof changes?.lastDialect === "string" && changes.lastDialect) next.lastDialect = changes.lastDialect;
  return next;
}

// Who a session belongs to, or null.
export function tokenUserId(token) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(part)).userId ?? null;
  } catch {
    return null;
  }
}

// One per page. loaded() when the server's progress for a member arrives:
// it puts that progress on the page with restore(), then allows saving. The
// two must go together, or cards the page never showed look removed.
// Until then, and after clear(), save() does nothing.
// save() resolves to "nothing", "saved", "expired" or "failed".
export function createProgressSync({ getToken, send, restore }) {
  let current = null; // { userId, base, queue }

  async function run(mine, now) {
    // Signed out, or someone else signed in (perhaps in another tab).
    const token = getToken();
    if (current !== mine || !token || tokenUserId(token) !== mine.userId) return "nothing";
    const changes = progressChanges(mine.base, now);
    if (!changes) return "nothing";
    let res;
    try { res = await send(token, changes); } catch { return "failed"; }
    if (current !== mine) return "nothing";
    if (res.status === 401) return "expired";
    if (!res.ok) return "failed"; // `base` stays, so the next save sends these again
    mine.base = tidy(now);
    return "saved";
  }

  return {
    // False if the reply had no progress in it: then nothing may be saved.
    loaded(userId, progress) {
      const ok = userId != null && !!progress && typeof progress === "object";
      if (ok) restore(progress);
      current = ok ? { userId, base: tidy(progress), queue: Promise.resolve() } : null;
      return ok;
    },
    clear() { current = null; },
    // One at a time, so each save compares with what the last one stored.
    save(now) {
      const mine = current;
      if (!mine) return Promise.resolve("nothing");
      const done = mine.queue.then(() => run(mine, now));
      mine.queue = done;
      return done;
    },
  };
}
