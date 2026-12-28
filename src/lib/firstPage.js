import { wordPicture, normaliseMeaning } from "./wordPictures.js";

// The dictionary's order when nobody has searched, filtered or sorted. Its
// own order starts with a long run of Hokkien greetings, none with a photo.
// Here the first page has a photo on every third card and everyday words in
// between, from all five dialects in turn, without the same meaning twice
// among the plain words. Everything else follows in the usual order. It
// depends only on the dictionary and the photos, so it stays the same between
// visits and pages.
const DIALECTS = ["hokkien", "cantonese", "teochew", "hakka", "hainanese"];
const FIRST = 60;

export function mixFirstPage(phrases) {
  const photos = {}; // meaning → dialect → word
  const plain = Object.fromEntries(DIALECTS.map(d => [d, []]));
  for (const p of phrases) {
    if (p.isCommunity || !plain[p.dialect]) continue;
    const meaning = normaliseMeaning(p.meaning);
    if (wordPicture(p.wordId, p.meaning)) (photos[meaning] ??= {})[p.dialect] ??= p;
    else if (p.chinese && p.frequency === "very_common") plain[p.dialect].push([meaning, p]);
  }

  // The meaning and the dialect both move on by one each time, so the same
  // photo is never on two cards near each other.
  const meanings = Object.keys(photos), withPhoto = [];
  for (let round = 0; round < DIALECTS.length; round++) {
    meanings.forEach((m, i) => {
      const p = photos[m][DIALECTS[(round * meanings.length + i + round) % DIALECTS.length]];
      if (p && !withPhoto.includes(p)) withPhoto.push(p);
    });
  }

  const said = new Set(), first = [];
  const nextPlain = dialect => {
    const queue = plain[dialect];
    while (queue.length) {
      const [meaning, p] = queue.shift();
      if (!said.has(meaning)) { said.add(meaning); return p; }
    }
    return null;
  };
  for (let turn = 0; first.length < FIRST && turn < FIRST * 5; turn++) {
    const next = first.length % 3 === 0 && withPhoto.length ? withPhoto.shift() : nextPlain(DIALECTS[turn % DIALECTS.length]);
    if (next) first.push(next);
  }
  const used = new Set(first);
  return [...first, ...phrases.filter(p => !used.has(p))];
}
