'use client';

import { RotateCw } from "lucide-react";

// The keyboard and screen-reader way to turn a flashcard over. The card itself
// stays tappable, but it isn't a button.
export default function FlipToggle({ flipped, onToggle, showBackLabel = "Show the meaning", showFrontLabel = "Show the word" }) {
  return (
    <button type="button" className="flip-toggle" onClick={onToggle}>
      <RotateCw size={16} aria-hidden /> {flipped ? showFrontLabel : showBackLabel}
    </button>
  );
}
