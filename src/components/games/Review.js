'use client';

import { useState, useEffect, useMemo, useRef } from "react";
import { useApp } from "@/components/AppProvider";
import { ArrowRight } from "lucide-react";
import { buildReviewQueue } from "@/lib/gameDecks";
import { staticPhraseId } from "@/lib/wordId";
import FlipCard from "@/components/games/FlipCard";
import { MasteryPair, Meter, StartScreen, topicLabel } from "@/components/games/GameShared";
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
      <StartScreen image="review" action={<button type="button" className="btn btn-ink btn-lg" onClick={startReview} disabled={toReview === 0}>Start review <ArrowRight size={16} aria-hidden /></button>}>
        <p>
          {toReview > 0
            ? `${toReview} ${toReview === 1 ? "card" : "cards"} you haven't marked as known yet, in a mixed order. Tap "Got it" and that card leaves the review.`
            : "Loading the cards…"}
        </p>
      </StartScreen>
    );
  }

  if (queue.length === 0) {
    return (
      <StartScreen image="review" action={<button type="button" className="btn btn-ink btn-lg" onClick={() => onSwitchMode("flashcards")}>Go to Flashcards <ArrowRight size={16} aria-hidden /></button>}>
        <h3>All caught up!</h3>
        <p>You&apos;ve marked every card in this dialect as known. Keep learning new topics in Flashcards.</p>
      </StartScreen>
    );
  }

  const item = queue[pos];
  const card = item.card;
  const cardWordId = card.wordId || staticPhraseId(dialectId, card.lessonTopic || item.category, card.phrase);

  function stillLearning() {
    hasInteractedRef.current = true;
    setFlipped(false);
    setTimeout(() => setPos(p => (p + 1) % queue.length), 150);
  }
  function gotIt() {
    hasInteractedRef.current = true;
    setKnownCards(prev => ({ ...prev, [item.key]: true }));
    awardXp('correctAnswer', 'reviewed');
    setFlipped(false);
    setTimeout(() => {
      const nextQueue = queue.filter((_, i) => i !== pos);
      setQueue(nextQueue);
      setPos(p => nextQueue.length ? p % nextQueue.length : 0);
    }, 150);
  }

  return (
    <div>
      <Meter left={topicLabel(item.category)} right={`${queue.length} left`} value={pos + 1} total={queue.length} />

      <FlipCard flipped={flipped} onFlip={() => setFlipped(!flipped)}
        chop={{ name: dialect.chinese, n: pos + 1, total: queue.length }}
        keys={{ 1: stillLearning, 2: gotIt }}
        badge={isUncheckedCard(card) && <UncheckedBadge />}
        report={{ dialectId, card, gameMode: "review", category: item.category }}
        front={<>
          <div className="flashcard-word romanized">{card.phrase}</div>
          <div className="flashcard-hanzi">{card.chinese}</div>
        </>}
        back={<>
          <div className="flashcard-meaning">{card.meaning}</div>
          <div className="flashcard-roman">{card.romanisation}</div>
        </>}
        audio={<HearItButton wordId={cardWordId} dialect={dialectId} phrase={card.phrase} align="center" className="btn btn-rule" />} />

      <MasteryPair onLearning={stillLearning} onKnown={gotIt} />
    </div>
  );
}
