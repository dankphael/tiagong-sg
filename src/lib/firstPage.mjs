import { wordPicture, normaliseMeaning } from "./wordPictures.mjs";

// The dictionary's order when nobody has searched, filtered or sorted. Its
// own order starts with a long run of Hokkien greetings, none with a photo.
// Here every third card on the first page has a photo, with everyday words in
// between. The five dialects take turns, the photos change subject (food, an
// animal, a place …) and no meaning
// or photo comes twice. The rest follows in the usual order. It depends only on the dictionary and the
// photos, so it stays the same between visits and pages.
const DIALECTS = ["hokkien", "cantonese", "teochew", "hakka", "hainanese"];
const FIRST = 60;
const photoOf = p => wordPicture(p.wordId, p.meaning)?.src;

export function mixFirstPage(phrases) {
  const photo = Object.fromEntries(DIALECTS.map(d => [d, []]));
  const plain = Object.fromEntries(DIALECTS.map(d => [d, []]));
  for (const p of phrases) {
    if (p.isCommunity || !plain[p.dialect]) continue;
    if (wordPicture(p.wordId, p.meaning)) photo[p.dialect].push(p);
    else if (p.chinese && p.frequency === "very_common") plain[p.dialect].push(p);
  }

  const said = new Set(), shown = {}, first = [];
  const take = (queues, dialect) => {
    for (const d of [dialect, ...DIALECTS]) {
      const left = queues[d].filter(x => !said.has(normaliseMeaning(x.meaning)) && !said.has(photoOf(x)));
      // Photos: the subject seen least so far. Plain words: their usual order.
      const p = queues === photo ? left.reduce((a, b) => (a && (shown[a.category] || 0) <= (shown[b.category] || 0) ? a : b), null) : left[0];
      if (p) {
        said.add(normaliseMeaning(p.meaning));
        if (queues === photo) { said.add(photoOf(p)); shown[p.category] = (shown[p.category] || 0) + 1; }
        return p;
      }
    }
    return null;
  };
  while (first.length < FIRST) {
    const dialect = DIALECTS[first.length % DIALECTS.length];
    const next = (first.length % 3 === 0 && take(photo, dialect)) || take(plain, dialect);
    if (!next) break;
    first.push(next);
  }
  const used = new Set(first);
  return [...first, ...phrases.filter(p => !used.has(p))];
}
