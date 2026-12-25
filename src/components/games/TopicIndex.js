'use client';

import { categories } from "@/data/staticData";
import { topicDecks } from "@/lib/gameDecks";
import { topicLabel, MAIN_TOPICS } from "@/components/games/GameShared";
import IndexPicker from "@/components/IndexPicker";

const cards = n => `${n} ${n === 1 ? "card" : "cards"}`;

// The topic of Flashcards and Reverse Cards, and the index of all of them.
// Each count is the length of the deck you get, from the same function that
// builds the deck.
export default function TopicIndex({ apiWords, dialect, selected, onSelect, knownCards, progress = {} }) {
  const decks = topicDecks(apiWords, dialect.id);
  const order = [...new Set([...MAIN_TOPICS, ...categories.map(c => c.id), ...decks.keys()])].filter(id => decks.get(id)?.length);
  const options = order.map(id => {
    const deck = decks.get(id);
    const known = knownCards ? deck.filter(c => knownCards[`${dialect.id}-${id}-${c.phrase}`]).length : 0;
    const notes = [known > 0 && `${known} known`, progress[`${dialect.id}-${id}`] && "seen to the end"].filter(Boolean);
    return { id, label: topicLabel(id), note: notes.join(" · "), count: cards(deck.length) };
  });
  return (
    <IndexPicker title="Topics" value={selected} options={options} onPick={onSelect}>
      <strong>{topicLabel(selected)}</strong> · {cards(decks.get(selected)?.length || 0)}
    </IndexPicker>
  );
}
