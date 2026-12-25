'use client';

import { useEffect, useRef, useState } from "react";
import { Languages } from "lucide-react";
import { categories } from "@/data/staticData";
import { topicDecks } from "@/lib/gameDecks";
import { CATEGORY_ICONS, topicLabel, MAIN_TOPICS } from "@/components/games/GameShared";

// The row of topics above Flashcards and Reverse Cards. Each count is the
// length of the deck you get, from the same function that builds the deck.
export default function TopicPills({ apiWords, dialect, selected, onSelect, knownCards, progress = {} }) {
  const [showAll, setShowAll] = useState(false);
  const row = useRef(null);
  const decks = topicDecks(apiWords, dialect.id);
  const order = [...new Set([...MAIN_TOPICS, ...categories.map(c => c.id), ...decks.keys()])].filter(id => decks.get(id)?.length);
  const main = order.filter(id => MAIN_TOPICS.includes(id)), more = order.filter(id => !MAIN_TOPICS.includes(id));
  const chosenInMore = more.includes(selected);
  const shown = showAll || chosenInMore ? [...main, ...more] : main;

  useEffect(() => {
    const el = row.current?.querySelector('[aria-pressed="true"]');
    if (el) row.current.scrollLeft = el.offsetLeft - row.current.offsetLeft - 16;
  }, [selected]);

  return (
    <div className="pill-strip" ref={row} role="group" aria-label="Choose a topic" style={{ "--seal-color": dialect.color }}>
      {shown.map(id => {
        const Icon = CATEGORY_ICONS[id] || Languages, deck = decks.get(id);
        const known = knownCards ? deck.filter(c => knownCards[`${dialect.id}-${id}-${c.phrase}`]).length : null;
        return (
          <button key={id} type="button" className="strip-pill" aria-pressed={selected === id} onClick={() => onSelect(id)}>
            <Icon size={16} aria-hidden /> {topicLabel(id)}
            <span className="strip-count">{known === null ? deck.length : `${known}/${deck.length}`}{progress[`${dialect.id}-${id}`] ? " ✓" : ""}</span>
          </button>
        );
      })}
      {more.length > 0 && !chosenInMore && (
        <button type="button" className="strip-pill strip-pill--more" aria-expanded={showAll} onClick={() => setShowAll(v => !v)}>
          {showAll ? "Fewer topics" : `More topics (${more.length})`}
        </button>
      )}
    </div>
  );
}
