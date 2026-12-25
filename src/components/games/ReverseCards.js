'use client';

import { useState, useEffect, useRef } from "react";
import { useApp } from "@/components/AppProvider";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { buildReverseCards } from "@/lib/gameDecks";
import { staticPhraseId } from "@/lib/wordId";
import { MasteryPair, Meter, ResultsScreen, StartScreen } from "@/components/games/GameShared";
import FlipCard from "@/components/games/FlipCard";
import TopicIndex from "@/components/games/TopicIndex";
import HearItButton from "@/components/HearItButton";
import { UncheckedBadge, isUncheckedCard } from "@/components/ui";

export default function ReverseCards({ dialect, dialectId, selectedCategory, onSelectCategory, autoStart, onSwitchMode }) {
  const { apiWords, awardXp } = useApp();
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionKnownCount, setSessionKnownCount] = useState(0);
  const [done, setDone] = useState(null); // { score, total } | null
  const autoStarted = useRef(false);

  function restart(catId) {
    setCards(buildReverseCards(apiWords, dialectId, catId));
    setIndex(0);
    setFlipped(false);
    setSessionKnownCount(0);
    setDone(null);
  }

  useEffect(() => {
    if (autoStart && !autoStarted.current) {
      autoStarted.current = true;
      restart(selectedCategory);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  if (done) {
    return (
      <ResultsScreen
        title="English to dialect: done"
        score={done.score}
        total={done.total}
        actions={[
          { label: "Try Again", onClick: () => restart(selectedCategory) },
          { label: "Back to Flashcards", primary: true, onClick: () => onSwitchMode("flashcards") },
        ]}
      />
    );
  }

  if (cards.length === 0) {
    return (
      <StartScreen image="reverse" action={<button type="button" className="btn btn-ink btn-lg" onClick={() => restart(selectedCategory)}>Start <ArrowRight size={16} aria-hidden /></button>}>
        <p>See the English and say the {dialect.name} phrase. Then turn the card over to check.</p>
      </StartScreen>
    );
  }

  const card = cards[index];
  const cardWordId = card && (card.wordId || staticPhraseId(dialectId, card.lessonTopic || selectedCategory, card.phrase));

  // Both answers move on; after the last card come the results.
  function answer(known) {
    const score = sessionKnownCount + (known ? 1 : 0);
    setSessionKnownCount(score);
    if (known) awardXp('correctAnswer', 'correct');
    setFlipped(false);
    setTimeout(() => {
      if (index < cards.length - 1) setIndex(c => c + 1);
      else setDone({ score, total: cards.length });
    }, 150);
  }

  return (
    <div>
      <div className="study-bar">
        <TopicIndex apiWords={apiWords} dialect={dialect} selected={selectedCategory} onSelect={id => { onSelectCategory(id); restart(id); }} />
        <span>{sessionKnownCount} known</span>
      </div>
      <Meter value={index + 1} total={cards.length} />

      <FlipCard flipped={flipped} onFlip={() => setFlipped(!flipped)}
        chop={{ name: dialect.chinese, n: index + 1, total: cards.length }}
        keys={flipped ? { 1: () => answer(false), 2: () => answer(true) } : undefined}
        showBackLabel={`Show the ${dialect.name} word`} showFrontLabel="Show the English again"
        badge={isUncheckedCard(card) && <UncheckedBadge />}
        report={{ dialectId, card, gameMode: "reverse-cards", category: selectedCategory }}
        front={<>
          <div className="stamp">How do you say</div>
          <div className="flashcard-meaning flashcard-meaning--big">{card.meaning}</div>
        </>}
        back={<>
          <div className="flashcard-word romanized">{card.phrase}</div>
          <div className="flashcard-hanzi">{card.chinese}</div>
          {card.ipa && <div className="flashcard-roman">{card.ipa}</div>}
        </>}
        audio={flipped && <HearItButton wordId={cardWordId} dialect={dialectId} phrase={card.phrase} label="Hear pronunciation" align="center" className="btn btn-rule" />} />

      {flipped ? <MasteryPair onLearning={() => answer(false)} onKnown={() => answer(true)} /> : (
        <div className="game-pair">
          <button type="button" className="btn btn-rule" onClick={() => setIndex(i => Math.max(0, i - 1))} disabled={index === 0}><ArrowLeft size={16} aria-hidden /> Prev</button>
          <button type="button" className="btn btn-ink" onClick={() => setIndex(index < cards.length - 1 ? index + 1 : 0)}>
            {index < cards.length - 1 ? <>Next <ArrowRight size={16} aria-hidden /></> : "Start again"}
          </button>
        </div>
      )}
    </div>
  );
}
