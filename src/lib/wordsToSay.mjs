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

// "Can you say these?": `count` words, those with the fewest public recordings
// first. Equals change places daily. No photo twice, and not today's word.
// With several lists (nobody has picked a dialect), one word from each in turn.
export function wordsToSay(lists, recordings, today, wotd, count = 4) {
  const days = daysBetween("2027-01-01", today);
  const queues = lists.map(list => list
    .map((w, i) => ({ w, n: recordings(w.id), at: wrapIndex(i * 7 - days * count, list.length) }))
    .sort((a, b) => a.n - b.n || a.at - b.at).map(x => x.w));
  const seen = new Set(wotd?.picture ? [wotd.picture.src] : []), out = [];
  for (let turn = 0; out.length < count && queues.some(q => q.length); turn++) {
    const queue = queues[wrapIndex(turn + (queues.length > 1 ? days : 0), queues.length)];
    const i = queue.findIndex(w => !seen.has(w.picture));
    if (i < 0) { queue.length = 0; continue; }
    const [w] = queue.splice(i, 1);
    seen.add(w.picture); out.push(w);
  }
  return out;
}
