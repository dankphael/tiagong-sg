// Pure deck-building helpers for the learning games (src/components/games/*).
// Every function takes apiWords/dialectId/etc as explicit arguments rather than
// closing over React state, so callers always get a deck built from the current
// data — no stale-closure bugs from useCallback/useMemo dependency mistakes.

import { lessons, sentenceCompletion, categories } from "@/data/staticData";
import { hokkienFlashcards } from "@/data/flashcardsHokkien";
import { cantoneseFlashcards } from "@/data/flashcardsCantonese";
import { teochewFlashcards } from "@/data/flashcardsTeochew";
import { hakkaFlashcards } from "@/data/flashcardsHakka";
import { hainaneseFlashcards } from "@/data/flashcardsHainanese";
import { seededRandom, getDailyChallengeSeed } from "@/data/xpSystem";

const EXTRA_CARDS_MAP = {
  hokkien: hokkienFlashcards, cantonese: cantoneseFlashcards, teochew: teochewFlashcards,
  hakka: hakkaFlashcards, hainanese: hainaneseFlashcards,
};

const SPEED_CATS = ["greetings", "numbers", "food", "verbs", "family", "emotions", "hawker", "travel", "body", "time", "daily_life"];

// Topics too small to be a deck join a bigger one (the CLO's list, Dec 2026).
// The first group always joins; the second only in a dialect where the topic
// has fewer than MIN_TOPIC cards.
const TOPIC_PARENTS = {
  introduction: "greetings",
  interrogative: "daily_life", price: "daily_life", comparison: "daily_life", age: "daily_life", size: "daily_life",
  appearance: "person", gender: "person", relationship: "person", profession: "person", personality: "person", culture: "person",
  exclamation: "emotions", singapore: "food", transport: "travel",
};
const SMALL_TOPIC_PARENTS = { animal: "daily_life", place: "travel", taste: "food", hawker: "food", verbs: "daily_life" };
export const MIN_TOPIC = 8;

// Lesson phrases first, each with what the dictionary knows about it, then the
// dictionary's other words. A word in two joined topics is one card.
function deckFor(dictWords, dialectId, catIds) {
  const cards = [], used = new Set();
  const dict = dictWords.filter(w => (w.tags || []).some(t => catIds.includes(t)));
  for (const cat of catIds) {
    for (const sc of lessons[dialectId]?.[cat] || []) {
      if (used.has(sc.phrase)) continue;
      used.add(sc.phrase);
      const match = dict.find(d => d.headword?.romanized === sc.phrase);
      cards.push(match
        ? { ...dictionaryCard(match), phrase: sc.phrase, chinese: sc.chinese, meaning: sc.meaning, romanisation: sc.romanisation, checked: sc.checked, lessonTopic: cat }
        : { ...sc, ipa: '', pos: '', examples: [], frequency: 'common', register: 'informal', fromDictionary: false, staticSource: 'lessons', lessonTopic: cat });
    }
  }
  return [...cards, ...dict.filter(d => !used.has(d.headword?.romanized)).map(dictionaryCard)];
}

// Every topic of a dialect and its cards: Map(topic id → cards). The topic row
// and the games all read this, so a count can't differ from its deck.
const topicCache = new WeakMap();
export function topicDecks(apiWords, dialectId) {
  if (!topicCache.has(apiWords)) topicCache.set(apiWords, {});
  const cached = topicCache.get(apiWords);
  if (cached[dialectId]) return cached[dialectId];
  const words = apiWords.filter(w => w.dialect === dialectId);
  const groups = new Map();
  const join = (into, ids) => groups.set(into, [...new Set([...(groups.get(into) || [into]), ...ids])]);
  for (const id of [...Object.keys(lessons[dialectId] || {}), ...words.flatMap(w => w.tags || [])]) join(TOPIC_PARENTS[id] || id, [id]);
  for (const [id, parent] of Object.entries(SMALL_TOPIC_PARENTS)) {
    if (!groups.has(id) || deckFor(words, dialectId, groups.get(id)).length >= MIN_TOPIC) continue;
    join(parent, groups.get(id));
    groups.delete(id);
  }
  return (cached[dialectId] = new Map([...groups].map(([id, ids]) => [id, deckFor(words, dialectId, ids)])));
}

export function buildCardsForCategory(apiWords, dialectId, catId) {
  return topicDecks(apiWords, dialectId).get(catId) || [];
}

function dictionaryCard(d) {
  return {
    phrase: d.headword?.romanized || '',
    chinese: d.headword?.traditional || '',
    meaning: d.definitions?.[0]?.english || '',
    romanisation: d.headword?.romanized || '',
    ipa: d.pronunciations?.[0]?.ipa || '',
    pos: d.part_of_speech || '',
    examples: d.definitions?.[0]?.examples || [],
    frequency: d.frequency || 'common',
    register: d.register || 'informal',
    fromDictionary: true,
    wordId: d.id,
  };
}

// Speed Round: generate questions from lessons + expanded data + dictionary.
export function buildSpeedQuestions(apiWords, dialectId) {
  const allCards = [];
  for (const cat of SPEED_CATS) {
    const cards = lessons[dialectId]?.[cat] || [];
    for (const card of cards) allCards.push({ ...card, staticSource: 'lessons' });
  }
  const extraCards = EXTRA_CARDS_MAP[dialectId];
  if (extraCards) {
    for (const cat of SPEED_CATS) {
      const cards = extraCards[cat] || [];
      for (const card of cards) allCards.push({ ...card, staticSource: 'flashcards' });
    }
  }
  if (apiWords.length > 0) {
    const dictWords = apiWords.filter(w => w.dialect === dialectId);
    for (const w of dictWords) {
      const phrase = w.headword?.romanized || '';
      if (phrase && !allCards.find(c => c.phrase === phrase)) {
        allCards.push({
          phrase,
          chinese: w.headword?.traditional || '',
          meaning: w.definitions?.[0]?.english || '',
          romanisation: phrase,
          ipa: w.pronunciations?.[0]?.ipa || '',
          pos: w.part_of_speech || '',
          examples: w.definitions?.[0]?.examples || [],
          wordId: w.id,
        });
      }
    }
  }
  const shuffled = allCards.sort(() => Math.random() - 0.5).slice(0, 20);
  return shuffled.map(card => {
    const wrongCards = allCards.filter(c => c.phrase !== card.phrase).sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [card.phrase, ...wrongCards.map(c => c.phrase)].sort(() => Math.random() - 0.5);
    return {
      english: card.meaning,
      chinese: card.chinese,
      romanisation: card.phrase,
      ipa: card.ipa || '',
      pos: card.pos || '',
      options,
      correctIndex: options.indexOf(card.phrase),
      answerPhrase: card.phrase,
      wordId: card.wordId,
      staticSource: card.staticSource,
      checked: card.checked,
    };
  });
}

// Daily Challenge: 10 questions from the learner's current dialect (dictionary
// words as the primary source, static lessons as a fallback if the dictionary
// doesn't have enough entries yet for this dialect).
export function buildDailyQuestions(apiWords, dialectId) {
  const allCards = [];
  const dictWords = apiWords.filter(w => w.dialect === dialectId);
  for (const w of dictWords) {
    const phrase = w.headword?.romanized || '';
    if (phrase) {
      allCards.push({
        phrase,
        chinese: w.headword?.traditional || '',
        meaning: w.definitions?.[0]?.english || '',
        romanisation: phrase,
        ipa: w.pronunciations?.[0]?.ipa || '',
        pos: w.part_of_speech || '',
        examples: w.definitions?.[0]?.examples || [],
        wordId: w.id,
      });
    }
  }
  if (allCards.length < 10) {
    for (const cat of SPEED_CATS) {
      const cards = lessons[dialectId]?.[cat] || [];
      for (const card of cards) {
        if (!allCards.find(c => c.phrase === card.phrase)) {
          allCards.push({ ...card, ipa: '', pos: '', examples: [], staticSource: 'lessons' });
        }
      }
    }
  }
  const seed = getDailyChallengeSeed();
  const rng = seededRandom(seed);
  const shuffled = allCards.sort(() => rng() - 0.5).slice(0, 10);
  return shuffled.map(card => {
    const wrongCards = allCards.filter(c => c.phrase !== card.phrase).sort(() => rng() - 0.5).slice(0, 3);
    const options = [card.phrase, ...wrongCards.map(c => c.phrase)].sort(() => rng() - 0.5);
    return {
      english: card.meaning,
      chinese: card.chinese,
      romanisation: card.phrase,
      ipa: card.ipa || '',
      pos: card.pos || '',
      options,
      correctIndex: options.indexOf(card.phrase),
      wordId: card.wordId,
      staticSource: card.staticSource,
      checked: card.checked,
    };
  });
}

// Reverse Cards (English → dialect): the same deck as Flashcards, shuffled.
export function buildReverseCards(apiWords, dialectId, catId) {
  return buildCardsForCategory(apiWords, dialectId, catId)
    .filter(c => c.meaning)
    .map((c, cardIndex) => ({ ...c, cardIndex }))
    .sort(() => Math.random() - 0.5);
}

// Fill-in-the-blank exercises: static seed set + exercises generated live from
// dictionary DB words that have example sentences, so the game grows as
// contributors add words and usage examples.
export function buildSentenceExercises(apiWords, dialectId) {
  const escapeRegExp = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const dictWords = apiWords.filter(w => w.dialect === dialectId);
  const answerPool = [...new Set(dictWords.map(w => w.headword?.romanized).filter(Boolean))];
  const dynamic = [];
  for (const w of dictWords) {
    const answer = w.headword?.romanized;
    if (!answer || answerPool.length < 4) continue;
    const ex = (w.definitions?.[0]?.examples || [])[0];
    const sentence = ex?.text_source_lang;
    if (!sentence) continue;
    const idx = sentence.toLowerCase().indexOf(answer.toLowerCase());
    if (idx === -1) continue;
    const remainder = sentence.replace(new RegExp(escapeRegExp(answer), "i"), "").replace(/[!?.,;:'"()]/g, "").trim();
    if (remainder.length < 3) continue;
    const blanked = sentence.slice(0, idx) + "___" + sentence.slice(idx + answer.length);
    const distractors = answerPool.filter(p => p.toLowerCase() !== answer.toLowerCase()).sort(() => Math.random() - 0.5).slice(0, 3);
    if (distractors.length < 3) continue;
    const options = [answer, ...distractors].sort(() => Math.random() - 0.5);
    dynamic.push({
      sentence: blanked,
      options,
      correctIndex: options.indexOf(answer),
      meaning: ex.text_target_lang || w.definitions?.[0]?.english || "",
      wordId: w.id,
    });
  }
  const seed = (sentenceCompletion[dialectId] || []).map(s => ({ ...s, staticSource: 'sentenceCompletion' }));
  // Half and half: the written ones used to come first and fill all 15 places,
  // so the ones made from dictionary examples never came up.
  const mix = list => [...list].sort(() => Math.random() - 0.5);
  const made = mix(dynamic).slice(0, Math.max(7, 15 - seed.length));
  return mix([...mix(seed).slice(0, 15 - made.length), ...made]);
}

// Review queue: cards across every category not yet marked "known". Keyed by
// phrase (not array index) so a deck that shifts size/order after dictionary
// words load in can't cause "Know it" to mark the wrong card.
export function buildReviewQueue(apiWords, dialectId, knownCards) {
  const queue = [];
  for (const cat of categories) {
    const catCards = buildCardsForCategory(apiWords, dialectId, cat.id);
    for (const card of catCards) {
      const key = `${dialectId}-${cat.id}-${card.phrase}`;
      if (!knownCards[key]) queue.push({ category: cat.id, key, card });
    }
  }
  return queue.sort(() => Math.random() - 0.5);
}
