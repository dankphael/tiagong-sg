'use client';

import { useSyncExternalStore } from "react";
import { TEXT_SCALES, readTextScale, setTextScale, subscribeTextScale } from "@/lib/textSize";

const LABELS = ["Standard", "Large", "Largest"];

// A− / A+ for the whole site (header on computers, top of the menu on
// phones). Saved on this device only.
export default function TextSizeControl({ className = "", showTitle = false }) {
  const scale = useSyncExternalStore(subscribeTextScale, readTextScale, () => 1);
  const i = Math.max(0, TEXT_SCALES.indexOf(scale));
  return (
    <div className={`text-size ${className}`} role="group" aria-label="Text size">
      {showTitle && <span className="text-size-title" aria-hidden>Text size</span>}
      <button type="button" className="text-size-btn" aria-label="Smaller text" disabled={i === 0}
        onClick={() => setTextScale(TEXT_SCALES[i - 1])}>A<span aria-hidden>−</span></button>
      <span className="text-size-label" aria-live="polite">{LABELS[i]}<span className="sr-only"> text</span></span>
      <button type="button" className="text-size-btn text-size-btn--big" aria-label="Bigger text" disabled={i === TEXT_SCALES.length - 1}
        onClick={() => setTextScale(TEXT_SCALES[i + 1])}>A<span aria-hidden>+</span></button>
    </div>
  );
}
