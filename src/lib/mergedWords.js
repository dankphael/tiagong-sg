import merges from "@/data/mergedWords.json";

// Some lesson phrases turned out to be the same word as a dictionary entry
// (src/data/mergedWords.json, kept by the CLO). Whatever was saved under the
// lesson id (recordings, comments, bookmarks, reports, shared links) belongs
// to the entry, and both ids must find it.
const MERGED = merges.merged;

// The dictionary entry's id for an old lesson id; any other id unchanged.
export function canonicalWordId(id) {
  return Object.hasOwn(MERGED, id) ? MERGED[id].into : id;
}

// Every id one word goes by, the dictionary entry's first.
export function sameWordIds(id) {
  const into = canonicalWordId(id);
  return [into, ...Object.keys(MERGED).filter(old => MERGED[old].into === into)];
}

// The recordings and suggestions of merged words, under each of their ids,
// so lessons and the dictionary show the same ones.
export function shareMergedVariants(variants) {
  const out = { ...variants };
  for (const { into } of Object.values(MERGED)) {
    const ids = sameWordIds(into);
    const all = ids.flatMap(id => variants[id] || []);
    if (!all.length) continue;
    all.sort((a, b) => (b.score || 0) - (a.score || 0));
    for (const id of ids) out[id] = all;
  }
  return out;
}
