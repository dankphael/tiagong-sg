'use client';

import ReportButton from "@/components/games/ReportButton";
import FlipToggle from "@/components/games/FlipToggle";

// The card used by Flashcards, Reverse Cards, Review, /welcome and /singlish.
// Both faces sit in one grid cell, so the card is as tall as the taller one
// and nothing is cut off. The buttons (sound, turn over, report) are outside
// the faces: tapping a face turns the card, and no control sits in another.
export default function FlipCard({ flipped, onFlip, front, back, audio, badge, report, showBackLabel, showFrontLabel }) {
  const hidden = off => (off ? { "aria-hidden": true, inert: true } : {});
  return (
    <div className="flashcard-shell">
      {(badge || report) && (
        <div className="flashcard-top">
          <span>{badge}</span>
          {report && <ReportButton {...report} label="Report an issue with this phrase" style={{ background: "none", border: "none", color: "var(--color-text-muted)" }} />}
        </div>
      )}
      <div className="flashcard-face-stack" onClick={onFlip}>
        <div className="flashcard-face" {...hidden(flipped)}>{front}</div>
        <div className="flashcard-face" {...hidden(!flipped)}>{back}</div>
      </div>
      <div className="flashcard-actions">
        {audio}
        <FlipToggle flipped={flipped} onToggle={onFlip} showBackLabel={showBackLabel} showFrontLabel={showFrontLabel} />
      </div>
    </div>
  );
}
