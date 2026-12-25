'use client';

import { useState, useEffect, useMemo, useRef } from "react";
import { useApp } from "@/components/AppProvider";
import { ArrowRight, Star, Repeat } from "lucide-react";
import { buildReviewQueue } from "@/lib/gameDecks";
import { staticPhraseId } from "@/lib/wordId";
import FlipCard from "@/components/games/FlipCard";
import { topicLabel } from "@/components/games/GameShared";
import HearItButton from "@/components/HearItButton";
import { UncheckedBadge, isUncheckedCard } from "@/components/ui";

export default function Review({ dialect, dialectId, autoStart, onSwitchMode }) {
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
        <p style={{ color: "#5E4F3E", fontSize: "1rem", maxWidth: 420, margin: "0 auto 32px" }}>
          {toReview > 0
            ? `${toReview} ${toReview === 1 ? "card" : "cards"} you haven't marked as known yet, in a mixed order. Tap "Know it!" and that card leaves the review.`
            : "Loading the cards…"}
        </p>
        <button type="button" className="btn-primary btn-lg" style={{ background: dialect.color }} onClick={startReview} disabled={toReview === 0}>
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
          You&apos;ve marked every card in this dialect as known. Keep learning new categories in Flashcards.
        </p>
        <button type="button" className="btn-primary btn-lg" style={{ background: dialect.color }} onClick={() => onSwitchMode("flashcards")}>
          Go to Flashcards <ArrowRight size={15} aria-hidden />
        </button>
      </div>
    );
  }

  const item = queue[pos];
  const card = item.card;
  const cardWordId = card.wordId || staticPhraseId(dialectId, card.lessonTopic || item.category, card.phrase);

  return (
    <div>
      <div className="card-count">
        <span>Card {pos + 1} of {queue.length}</span>
        <span style={{ color: dialect.color, fontWeight: 600 }}>{topicLabel(item.category)}</span>
      </div>
      <div className="progress" style={{ marginBottom: 24 }}>
        <div className="progress-fill" style={{ width: `${((pos + 1) / queue.length) * 100}%`, background: dialect.color }} />
      </div>

      <FlipCard flipped={flipped} onFlip={() => setFlipped(!flipped)}
        badge={isUncheckedCard(card) && <UncheckedBadge />}
        report={{ dialectId, card, gameMode: "review", category: item.category }}
        front={<>
          <div className="flashcard-hint">Tap to reveal meaning</div>
          <div className="flashcard-word romanized" style={{ color: dialect.color }}>{card.phrase}</div>
          <div className="flashcard-hanzi">{card.chinese}</div>
        </>}
        back={<>
          <div className="flashcard-meaning">{card.meaning}</div>
          <div className="flashcard-roman" style={{ color: dialect.color }}>{card.romanisation}</div>
        </>}
        audio={<HearItButton wordId={cardWordId} dialect={dialectId} phrase={card.phrase} align="center" className="btn-tts flashcard-hear" />} />

      <div className="game-pair">
        <button type="button" className="btn-secondary game-again" onClick={() => {
          hasInteractedRef.current = true;
          setFlipped(false);
          setTimeout(() => setPos(p => (p + 1) % queue.length), 150);
        }}>
          <Repeat size={15} /> Still learning
        </button>
        <button type="button" className="btn-secondary game-know" onClick={() => {
          hasInteractedRef.current = true;
          setKnownCards(prev => ({ ...prev, [item.key]: true }));
          awardXp('correctAnswer', 'reviewed');
          setFlipped(false);
          setTimeout(() => {
            const nextQueue = queue.filter((_, i) => i !== pos);
            setQueue(nextQueue);
            setPos(p => nextQueue.length ? p % nextQueue.length : 0);
          }, 150);
        }}>
          ✓ Know it!
        </button>
      </div>
    </div>
  );
}
