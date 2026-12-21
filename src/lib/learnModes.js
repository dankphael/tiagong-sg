// Game modes on /learn/[dialect], and the names people use for them in
// links. The Story Quiz's internal id is "situational-quiz", but links
// (posts, the CMO's copy, the game's own report tag) say "story-quiz";
// before this map those links fell through to Flashcards.

// Story Quiz has checked stories (src/data/storyQuizzesChecked.js) for these
// dialects only. Everywhere else it is left out of the menu and links, and
// ?mode=story-quiz opens the default game. Add a dialect here once the CLO
// has checked stories for it.
export const STORY_QUIZ_DIALECTS = ["hokkien", "cantonese"];

export const LEARN_MODE_IDS = [
  "flashcards", "situational-quiz", "completing-sentence", "speed-round",
  "daily-challenge", "reverse-cards", "review",
];

export function hasLearnMode(mode, dialectId) {
  return LEARN_MODE_IDS.includes(mode) && (mode !== "situational-quiz" || STORY_QUIZ_DIALECTS.includes(dialectId));
}

const MODE_ALIASES = {
  "story-quiz": "situational-quiz",
  "storyquiz": "situational-quiz",
  "story": "situational-quiz",
  "fill-in-blank": "completing-sentence",
  "fill-in-the-blank": "completing-sentence",
  "fill-blank": "completing-sentence",
  "flashcard": "flashcards",
  "daily": "daily-challenge",
  "speed": "speed-round",
  "reverse": "reverse-cards",
};

// A ?mode= value as typed in a link → a real mode id, or null.
export function resolveLearnMode(raw) {
  if (!raw) return null;
  const key = String(raw).trim().toLowerCase().replace(/[\s_]+/g, "-");
  const mode = MODE_ALIASES[key] || key;
  return LEARN_MODE_IDS.includes(mode) ? mode : null;
}

export const LEARN_MODE_LABELS = {
  "flashcards": "Flashcards",
  "situational-quiz": "Story Quiz",
  "completing-sentence": "Fill in Blank",
  "speed-round": "Speed Round",
  "daily-challenge": "Daily Challenge",
  "reverse-cards": "Reverse Cards",
  "review": "Review",
};
