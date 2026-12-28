import { wordPicture, normaliseMeaning } from "./wordPictures.mjs";

// The dictionary's order when nobody has searched, filtered or sorted. Its
// own order starts with a long run of Hokkien greetings, few with a photo.
// Here half the cards on the first page have a photo: one in every row of
// two, changing sides, so the photos don't pile up in one column. The five
// dialects take turns, everyday things come first, and no meaning or photo
// comes twice. Numbers are kept apart. The rest follows in the usual order.
// It depends only on the dictionary and the photos, so it's the same between
// visits and pages.
const DIALECTS = ["hokkien", "cantonese", "teochew", "hakka", "hainanese"];
const FIRST = 60;
const EVERYDAY = ["rice", "have you eaten", "laksa", "hainanese chicken rice", "bak kut teh", "char kway teow", "thank you", "tea", "fish", "bus", "good morning", "coffee", "noodles", "egg", "chicken", "vegetables", "water", "cat", "hand", "market", "train", "bread", "tofu", "dog", "money", "flower", "car", "shrimp", "soup", "bowl", "bicycle", "park", "bird", "door", "crab", "beach", "tree"];
const BETWEEN_NUMBERS = 10; // at least this many cards from one number to the next
// "Stomach" and "Stomach/Belly" count as one meaning here.
const gist = p => normaliseMeaning(p.meaning).split(/[/;(]/)[0].trim();
const photoOf = p => wordPicture(p.wordId, p.meaning)?.src;

export function mixFirstPage(phrases) {
  const photo = Object.fromEntries(DIALECTS.map(d => [d, []]));
  const plain = Object.fromEntries(DIALECTS.map(d => [d, []]));
  for (const p of phrases) {
    if (p.isCommunity || !plain[p.dialect]) continue;
    if (photoOf(p)) photo[p.dialect].push(p);
    else if (p.chinese && p.frequency === "very_common") plain[p.dialect].push(p);
  }
  const place = p => (EVERYDAY.indexOf(normaliseMeaning(p.meaning)) + 1) || EVERYDAY.length + 1;
  for (const d of DIALECTS) photo[d].sort((a, b) => place(a) - place(b)); // keeps the usual order for the rest

  const said = new Set(), first = [];
  const take = (queues, dialect) => {
    const numberNear = first.slice(-BETWEEN_NUMBERS).some(p => p.category === "numbers");
    for (const d of [dialect, ...DIALECTS]) {
      const p = queues[d].find(x => !said.has(gist(x)) && !said.has(photoOf(x)) && !(numberNear && x.category === "numbers"));
      if (p) {
        said.add(gist(p));
        if (queues === photo) said.add(photoOf(p));
        return p;
      }
    }
    return null;
  };
  while (first.length < FIRST) {
    const i = first.length, dialect = DIALECTS[i % DIALECTS.length];
    const next = ([0, 3].includes(i % 4) && take(photo, dialect)) || take(plain, dialect);
    if (!next) break;
    first.push(next);
  }
  const used = new Set(first);
  return [...first, ...phrases.filter(p => !used.has(p))];
}
