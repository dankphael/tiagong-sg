'use client';

import { RotateCw } from "lucide-react";

// The keyboard and screen-reader way to flip a flashcard. The card itself
// stays tappable, but it is no longer a role="button": it holds other
// buttons (Hear it, Report), and a button inside a button can't be reached
// or announced properly. This sits under the card instead.
export default function FlipToggle({ flipped, onToggle, showBackLabel = "Show the meaning", showFrontLabel = "Show the word" }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", margin: "-8px 0 16px" }}>
      <button type="button" className="btn-hover" onClick={onToggle}
        style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 48, padding: "0 18px", background: "none", border: "none", color: "var(--color-text-secondary)", fontSize: "1rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}>
        <RotateCw size={16} aria-hidden /> {flipped ? showFrontLabel : showBackLabel}
      </button>
    </div>
  );
}

// Props for the face of a flip card that is turned away, so its buttons can't
// be tabbed to or read out. The app router runs React 19 (bundled with
// Next), where inert is a boolean prop.
export function hiddenFaceProps(hidden) {
  return hidden ? { inert: true } : {};
}
