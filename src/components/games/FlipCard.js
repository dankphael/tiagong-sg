'use client';

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import ReportButton from "@/components/games/ReportButton";

// The study card used by Flashcards, Reverse Cards, Review, /welcome and
// /singlish. Both faces sit in one grid cell, so the card is as tall as the
// taller one and nothing is cut off. The buttons (sound, turn over, report)
// are in a row of their own under the faces: tapping a face turns the card,
// and no control sits in another.
//
// `chop` is the stamp in the corner: { name, n, total }.
// `keys` are what 1 and 2 do. Space turns the card.
export default function FlipCard({ flipped, onFlip, front, back, audio, badge, report, chop, keys, showBackLabel = "Show the meaning", showFrontLabel = "Show the word" }) {
  const hidden = off => (off ? { "aria-hidden": true, inert: true } : {});

  useEffect(() => {
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || document.querySelector('[role="dialog"]')) return;
      const at = e.target;
      if (at.closest?.("input, textarea, select, [contenteditable]")) return;
      // Space on a button or link already does that button's own thing.
      if (e.key === " " && !at.closest?.("button, a, summary")) { e.preventDefault(); onFlip(); }
      else if (keys?.[e.key]) { e.preventDefault(); keys[e.key](); }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return (
    <div className="flashcard-shell">
      <div className="flashcard-top">
        <span>{badge}</span>
        {chop && (
          <span className="chop">
            <span aria-hidden><span lang="zh">{chop.name}</span> · <span>{String(chop.n).padStart(2, "0")}/{chop.total}</span></span>
            <span className="sr-only">Card {chop.n} of {chop.total}</span>
          </span>
        )}
      </div>
      <div className="flashcard-face-stack" onClick={onFlip}>
        <div className="flashcard-face" {...hidden(flipped)}>{front}</div>
        <div className="flashcard-face" {...hidden(!flipped)}>{back}</div>
      </div>
      <div className="flashcard-actions">
        {audio}
        <div>
          <button type="button" className="btn-text-rule" onClick={onFlip}>
            <RotateCw size={16} aria-hidden /> {flipped ? showFrontLabel : showBackLabel}
          </button>
          <kbd className="key-hint">Space</kbd>
        </div>
        {report && <ReportButton {...report} label="Report an issue with this phrase" className="flashcard-report" />}
      </div>
    </div>
  );
}
