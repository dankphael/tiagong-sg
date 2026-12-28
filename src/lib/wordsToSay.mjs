// The day counting behind the word of the day, and the picks for "Can you say
// these?" on the signed-in home page. No imports: the page downloads this file.

const DAY_MS = 86_400_000;

// Whole days from `start` to `today`, both "YYYY-MM-DD". Negative before
// the start date (the list may start in the future).
export function daysBetween(start, today) {
  return Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / DAY_MS);
}

// JS `%` keeps the sign of the left side (-1 % 5 === -1); this always
// returns 0..len-1.
export function wrapIndex(n, len) {
  return ((n % len) + len) % len;
}

// "Can you say these?": four words, a mix of what people love to say: food, an
// animal, a drink, something that moves. The groups are in
// src/data/everydayWords.json; "plain" (colours, bare objects, and photos that
// don't read at a glance) comes last.
//
// Words with the fewest public recordings always come first, so a slot whose
// subject is all recorded goes to another subject before it repeats one. The
// words change daily. No photo twice, and not today's word. With several lists
// (nobody has picked a dialect), each word is from a different one.
const SLOTS = ["food", "animals", "drink", "transport"];
const SUBJECTS = ["food", "drink", "animals", "transport", "other", "plain"];
export function wordsToSay(lists, recordings, today, wotd) {
  const days = daysBetween("2027-01-01", today);
  const seen = new Set(wotd?.picture ? [wotd.picture.src] : []), used = new Set(), out = [];
  const place = {};
  const all = lists.map(list => list.map(w => {
    const key = `${w.dialect} ${w.subject}`, at = place[key] = (place[key] ?? -1) + 1;
    return { w, n: recordings(w.id), at, key };
  }));
  for (const [i, slot] of SLOTS.entries()) {
    // Own subject first, then one not in the four yet, then the usual order.
    const rank = ({ w }) => (w.subject === slot ? 0 : w.subject === "plain" ? 99 : SUBJECTS.indexOf(w.subject) + (used.has(w.subject) || SLOTS.indexOf(w.subject) > i ? 20 : 1));
    const turn = ({ at, key }) => wrapIndex(at - days, place[key] + 1);
    const order = all.length > 1 ? all.map((_, k) => all[wrapIndex(i + days + k, all.length)]) : all;
    const best = order.map(list => list.filter(x => !seen.has(x.w.picture)).sort((a, b) => a.n - b.n || rank(a) - rank(b) || turn(a) - turn(b))[0]).find(Boolean);
    if (!best) break;
    seen.add(best.w.picture); used.add(best.w.subject); out.push(best.w);
  }
  return out;
}
