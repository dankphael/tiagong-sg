'use client';

import { useState, useEffect, useMemo, useRef } from "react";
import { useApp } from "@/components/AppProvider";
import { Star, Repeat } from "lucide-react";
import { buildReviewQueue } from "@/lib/gameDecks";
import { staticPhraseId } from "@/lib/wordId";
import ReportButton from "@/components/games/ReportButton";
import FlipToggle, { hiddenFaceProps } from "@/components/games/FlipToggle";
import HearItButton from "@/components/HearItButton";

export default function Review({ dialect, dialectId, autoStart }) {
  const { apiWords, knownCards, setKnownCards, awardXp } = useApp();
  const [queue, setQueue] = useState([]);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [started, setStarted] = useState(false);
  const hasInteractedRef = useRef(false);
  const autoStarted = useRef(false);

  function startReview() {
    setQueue(buildReviewQueue(apiWords, dialectId, knownCards));
    setPos(0);
    setFlipped(false);
    setStarted(true);
    hasInteractedRef.current = false;
  }

  useEffect(() => {
    if (autoStart && !autoStarted.current) {
      autoStarted.current = true;
      startReview();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  // If the dictionary finishes loading after the queue was already built,
  // rebuild once — but only before the user has interacted, so we never yank
  // cards out from under an in-progress review session.
  useEffect(() => {
    if (started && !hasInteractedRef.current) {
      setQueue(buildReviewQueue(apiWords, dialectId, knownCards));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiWords.length]);

  // How many cards are still to review, for the start screen. Before Start
  // the queue is empty, which used to show "All caught up!" at 0 known.
  const toReview = useMemo(
    () => buildReviewQueue(apiWords, dialectId, knownCards).length,
    [apiWords, dialectId, knownCards]
  );

  if (!started || (queue.length === 0 && toReview > 0)) {
    return (
      <div style={{ textAlign: "center", padding: "60px 24px" }}>
        <div style={{ marginBottom: 16, display: "flex", justifyContent: "center" }}><Repeat size={56} aria-hidden /></div>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", color: "#1B1511", marginBottom: 12 }}>Review</h2>
        <p style={{ color: "#5E4F3E", fontSize: "1rem", maxWidth: 420, margin: "0 auto 32px" }}>
          {toReview > 0
            ? `${toReview} ${toReview === 1 ? "card" : "cards"} you haven't marked as known yet, in a mixed order. Tap "Know it!" and that card leaves the review.`
            : "Loading the cards…"}
        </p>
        <button className="btn-hover" onClick={startReview} disabled={toReview === 0}
          style={{ padding: "14px 36px", minHeight: 48, background: dialect.color, color: "white", border: "none", borderRadius: 12, fontSize: "1rem", fontWeight: 600, cursor: toReview === 0 ? "default" : "pointer", opacity: toReview === 0 ? 0.6 : 1, fontFamily: "inherit" }}>
          Start review <Repeat size={15} aria-hidden />
        </button>
      </div>
    );
  }

  if (queue.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "60px 24px" }}>
        <div style={{ marginBottom: 16, display: "flex", justifyContent: "center" }}><Star size={56} /></div>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", color: "#1B1511", marginBottom: 12 }}>All caught up!</h2>
        <p style={{ color: "#5E4F3E", fontSize: "0.9375rem", marginBottom: 32, maxWidth: 400, margin: "0 auto 32px" }}>
          You&apos;ve marked every card in this dialect as known. Keep learning new categories in Flashcards to build up more review material.
        </p>
        <button className="btn-hover" onClick={startReview}
          style={{ padding: "14px 36px", background: dialect.color, color: "white", border: "none", borderRadius: 12, fontSize: "1rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          Refresh <Repeat size={15} />
        </button>
      </div>
    );
  }

  const item = queue[pos];
  const card = item.card;
  const cardWordId = card.wordId || staticPhraseId(dialectId, item.category, card.phrase);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.875rem", color: "#6E5B46" }}>
        <span>Card {pos + 1} of {queue.length}</span>
        <span style={{ color: dialect.color, fontWeight: 600 }}>{item.category.replace(/_/g, ' ')}</span>
      </div>
      <div className="progress" style={{ marginBottom: 24 }}>
        <div className="progress-fill" style={{ width: `${((pos + 1) / queue.length) * 100}%`, background: dialect.color }} />
      </div>

      <div className="card-3d flashcard" style={{ marginBottom: 20, position: "relative" }} onClick={() => setFlipped(!flipped)}>
        <div style={{ position: "absolute", top: 12, right: 12, zIndex: 2 }}>
          <ReportButton dialectId={dialectId} card={card} gameMode="review" category={item.category} />
        </div>
        <div className={`card-inner ${flipped ? "flipped" : ""}`} style={{ height: "100%", width: "100%" }}>
          <div className="card-face" {...hiddenFaceProps(flipped)} style={{ background: `linear-gradient(135deg, ${dialect.color}, ${dialect.accent})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", borderRadius: 20 }}>
            <div style={{ fontSize: "0.8125rem", letterSpacing: 3, color: "rgba(255,255,255,0.55)", textTransform: "uppercase", marginBottom: 14 }}>Tap to reveal meaning</div>
            <div className="romanized" style={{ fontSize: "clamp(1.75rem, 9vw, 2.75rem)", fontWeight: 700, color: "white", textAlign: "center", padding: "0 24px" }}>{card.phrase}</div>
            <div style={{ fontFamily: "var(--font-chinese)", fontSize: "1.625rem", color: "rgba(255,255,255,0.75)", marginTop: 8 }}>{card.chinese}</div>
            <span onClick={(e) => e.stopPropagation()} style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
              <HearItButton wordId={cardWordId} dialect={dialectId} phrase={card.phrase} align="center"
                className="btn-tts" mutedColor="rgba(255,255,255,0.6)"
                style={{ padding: "8px 20px", background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "var(--radius-pill)", color: "white" }} />
            </span>
          </div>
          <div className="card-face card-back" {...hiddenFaceProps(!flipped)} style={{ background: "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", border: `3px solid ${dialect.color}`, borderRadius: 20, padding: "24px 20px" }}>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.75rem", fontWeight: 700, color: "#1B1511", textAlign: "center", padding: "0 12px" }}>{card.meaning}</div>
            <div style={{ fontSize: "0.875rem", color: dialect.color, marginTop: 8, fontWeight: 600 }}>{card.romanisation}</div>
          </div>
        </div>
      </div>

      <FlipToggle flipped={flipped} onToggle={() => setFlipped(!flipped)} />

      <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
        <button className="btn-hover" onClick={() => {
          hasInteractedRef.current = true;
          setFlipped(false);
          setTimeout(() => setPos(p => (p + 1) % queue.length), 150);
        }} style={{ flex: 1, padding: "13px", background: "#FDEDEC", border: "2px solid #E74C3C", borderRadius: 12, fontSize: "0.875rem", fontWeight: 600, color: "#A3271F", cursor: "pointer", fontFamily: "inherit" }}>
          <Repeat size={15} /> Still learning
        </button>
        <button className="btn-hover" onClick={() => {
          hasInteractedRef.current = true;
          setKnownCards(prev => ({ ...prev, [item.key]: true }));
          awardXp('correctAnswer', 'reviewed');
          setFlipped(false);
          setTimeout(() => {
            const nextQueue = queue.filter((_, i) => i !== pos);
            setQueue(nextQueue);
            setPos(p => nextQueue.length ? p % nextQueue.length : 0);
          }, 150);
        }} style={{ flex: 2, padding: "13px", background: "#EAFAF1", border: "2px solid #27AE60", borderRadius: 12, fontSize: "0.875rem", fontWeight: 700, color: "#2F6B5A", cursor: "pointer", fontFamily: "inherit" }}>
          ✓ Know it!
        </button>
      </div>
    </div>
  );
}
