// Shared UI components for tiagongSG

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { AiDraftIcon, HearAudioIcon } from "@/components/icons";

// SealChip lives in DialectSeal.js (hook-free, so server components can use it too).
export { SealChip } from "./DialectSeal";

export function Card({ children, hover, className, style }) {
  return (
    <div className={`card${hover ? " card-hover" : ""}${className ? " " + className : ""}`} style={style}>
      {children}
    </div>
  );
}

export function CountUp({ value, active, duration = 1200 }) {
  // null = no animation running: show the real number. So the server's HTML,
  // screen readers and anyone who prefers reduced motion never get a 0.
  const [display, setDisplay] = useState(null);
  useEffect(() => {
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(t < 1 ? Math.round(eased * value) : null);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, active, duration]);
  return <>{(display ?? value).toLocaleString()}</>;
}

export function DialectTooltip({ phrase, meaning, romanization, color = "#A3271F" }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  const ref = useRef(null);

  const handleShow = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setTooltipPos({ top: rect.top - 100, left: rect.left });
      setShowTooltip(true);
    }
  };

  return (
    // Stays a span with role="button" rather than a real <button> — this
    // component is sometimes rendered inside another button (e.g. a quiz
    // answer choice in StoryQuiz.js), and nesting a real <button> inside
    // one is invalid HTML that browsers will silently break.
    <span
      ref={ref}
      role="button"
      tabIndex={0}
      style={{
        cursor: "help",
        color: color,
        fontWeight: 500
      }}
      onMouseEnter={handleShow}
      onMouseLeave={() => setShowTooltip(false)}
      onClick={handleShow}
      onFocus={handleShow}
      onBlur={() => setShowTooltip(false)}
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleShow(); } }}
    >
      {phrase}
      {showTooltip && (
        <div style={{
          position: "fixed",
          top: tooltipPos.top,
          left: tooltipPos.left,
          zIndex: 1000,
          background: "var(--color-surface)",
          borderRadius: "var(--radius-md)",
          padding: "14px 16px",
          boxShadow: "var(--shadow-md)",
          border: `1.5px solid ${color}40`,
          minWidth: 200,
          fontSize: "0.875rem",
          fontFamily: "var(--font-sans)"
        }}>
          <div style={{ fontWeight: 700, color: color, marginBottom: 6, fontSize: "0.875rem" }}>
            {phrase}
          </div>
          <div style={{ color: "var(--color-text-secondary)", marginBottom: romanization ? 8 : 0 }}>
            {meaning}
          </div>
          {romanization && (
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-faint)", fontStyle: "italic" }}>
              {romanization}
            </div>
          )}
        </div>
      )}
    </span>
  );
}

// Nudges a visitor toward /contribute (or wherever `href` points), styled
// like the home page's ProfileNudge — amber card, bold lead, arrow link.
// tiagongSG's dictionary mixes AI-drafted entries and member-added words,
// which the community corrects, records and grows (see about/page.js's
// "How are the phrases sourced?");
// this is the recurring reminder of that, placed wherever someone is most
// likely to have something to add. `compact` tightens the padding for
// mid-page strips (e.g. between a game and its XP bar).
// Built-in dictionary entries were drafted with AI (Qwen and Claude) and
// stay marked until a custodian verifies them (words.verified_by). Words
// members add are checked by a custodian before they go live, so they
// never carry this.
export function isDraftEntry(word) {
  return !!word && !word.isCommunity && !word.verifiedBy;
}

const DRAFT_EXPLAINER = "Drafted with AI and not yet checked by a native speaker, so the meaning, spelling or tones may be off.";

// Static lesson cards the CLO could not verify against a published source
// carry `checked: false` in src/data/staticData.js. Shown on those cards in
// Flashcards and Speed Round, styled like the dictionary's "AI draft" label.
const UNCHECKED_EXPLAINER = "We couldn't check this card against a published source yet, so the spelling, meaning or tones may be off.";

export function isUncheckedCard(card) {
  return !!card && card.checked === false;
}

export function UncheckedBadge() {
  return <span className="draft-badge" title={UNCHECKED_EXPLAINER}>Unchecked</span>;
}

export function DraftBadge() {
  // The explainer is also in the text (screen-reader only), not just the
  // title tooltip, which phones and most screen readers never show. Sighted
  // phone users get the full note when they open the word (DraftNote).
  return <span className="draft-badge" title={DRAFT_EXPLAINER}><AiDraftIcon size={16} /> AI draft<span className="sr-only">: {DRAFT_EXPLAINER}</span></span>;
}

// The word has a real recording. It doesn't mean anyone checked the entry,
// so it has a sound icon: the tick belongs to "Checked".
export function RealVoiceBadge() {
  return <span className="voice-badge"><HearAudioIcon size={16} /> Real voice</span>;
}

// The longer version, for an entry's detail view.
export function DraftNote({ onFix }) {
  return (
    <div className="draft-note">
      <strong>AI draft.</strong> {DRAFT_EXPLAINER}
      <div className="draft-note-links">
        {onFix && <button type="button" onClick={onFix}>Suggest a correction</button>}
        <Link href="/about#sourcing">How it&apos;s made</Link>
      </div>
    </div>
  );
}

export function ContributeCallout({ title, body, href = "/contribute", cta = "Contribute →", compact = false, style }) {
  return (
    <div className="card" style={{ padding: compact ? "14px 18px" : "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", background: "#FEF9E7", border: "1px solid #D4860B30", ...style }}>
      <div style={{ fontSize: "0.875rem", color: "#5E4F3E" }}>
        {title && <strong style={{ color: "#1B1511" }}>{title}</strong>}
        {title && body && " — "}
        {body}
      </div>
      <Link href={href} style={{ fontSize: "0.9375rem", fontWeight: 600, color: "#7A5718", textDecoration: "none", whiteSpace: "nowrap", minHeight: 44, display: "inline-flex", alignItems: "center" }}>
        {cta}
      </Link>
    </div>
  );
}

export function AnnotatedText({ text, dialectColor = "#A3271F" }) {
  const parts = [];
  const regex = /\[\[([^\|]+)\|([^\|]+)(?:\|([^\]]+))?\]\]/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={`text-${lastIndex}`}>{text.slice(lastIndex, match.index)}</span>);
    }
    const [, phrase, meaning, romanization] = match;
    parts.push(
      <DialectTooltip
        key={`tooltip-${match.index}`}
        phrase={phrase}
        meaning={meaning}
        romanization={romanization}
        color={dialectColor}
      />
    );
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(<span key={`text-${lastIndex}`}>{text.slice(lastIndex)}</span>);
  }

  return <>{parts}</>;
}
