// Every topic has at least 8 cards in every dialect, no card is there twice,
// and every Story Quiz phrase has its feedback.  node scripts/check-topic-decks.mjs
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
registerHooks({ resolve: (s, c, next) => next(s.startsWith("@/") ? new URL(`../src/${s.slice(2)}.js`, import.meta.url).href : s, c) });
const { topicDecks, MIN_TOPIC, buildReverseCards } = await import("../src/lib/gameDecks.js");
const { checkedStoryQuizzes } = await import("../src/data/storyQuizzesChecked.js");
const { words } = JSON.parse(readFileSync(new URL("../public/dictionary.json", import.meta.url)));
const feedback = JSON.parse(readFileSync(new URL("../src/data/storyQuizFeedback.json", import.meta.url)));
const bad = [];
for (const d of ["hokkien", "cantonese", "teochew", "hakka", "hainanese"]) {
  const decks = topicDecks(words, d);
  for (const [topic, cards] of decks) {
    if (cards.length < MIN_TOPIC) bad.push(`${d} ${topic}: ${cards.length} cards`);
    const ids = cards.map(c => c.wordId || c.phrase);
    if (new Set(ids).size !== ids.length) bad.push(`${d} ${topic}: the same card twice`);
    const rev = buildReverseCards(words, d, topic).length;
    if (rev !== cards.length) bad.push(`${d} ${topic}: ${cards.length - rev} cards have no English`);
  }
  console.log(d, [...decks].map(([t, c]) => `${t} ${c.length}`).join(", "));
}
for (const [d, quizzes] of Object.entries(checkedStoryQuizzes)) for (const q of quizzes) for (const cue of q.cues) {
  if (cue.dialogues.filter(x => x.correct).length !== 1) bad.push(`${d} ${q.id}: not one right answer`);
  for (const x of cue.dialogues) if (!feedback[d]?.[x.phrase]) bad.push(`${d} ${q.id}: no feedback for "${x.phrase}"`);
}
console.log(bad.length ? `FAIL\n${bad.join("\n")}` : "PASS");
process.exit(bad.length ? 1 : 0);
