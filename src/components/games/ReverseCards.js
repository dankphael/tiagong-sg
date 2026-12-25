'use client';

import { useState, useEffect, useRef } from "react";
import { useApp } from "@/components/AppProvider";
import { ArrowLeft, ArrowRight, Repeat } from "lucide-react";
import { buildReverseCards } from "@/lib/gameDecks";
import { staticPhraseId } from "@/lib/wordId";
import { ResultsScreen } from "@/components/games/GameShared";
import FlipCard from "@/components/games/FlipCard";
import TopicPills from "@/components/games/TopicPills";
import HearItButton from "@/components/HearItButton";
import { UncheckedBadge, isUncheckedCard } from "@/components/ui";

export default function ReverseCards({ dialect, dialectId, selectedCategory, onSelectCategory, autoStart, onSwitchMode }) {
  const { apiWords, awardXp } = useApp();
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState({});
  const [sessionKnownCount, setSessionKnownCount] = useState(0);
  const [done, setDone] = useState(null); // { score, total } | null
  const autoStarted = useRef(false);

  function restart(catId) {
    setCards(buildReverseCards(apiWords, dialectId, catId));
    setIndex(0);
    setFlipped(false);
    setKnown({});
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
        dialectColor={dialect.color}
        actions={[
          { label: "Try Again", icon: <Repeat size={15} />, onClick: () => restart(selectedCategory) },
          { label: "Back to Flashcards", icon: <ArrowRight size={15} />, primary: true, onClick: () => onSwitchMode("flashcards") },
        ]}
      />
    );
  }

  if (cards.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "60px 24px" }}>
        <div style={{ marginBottom: 16, display: "flex", justifyContent: "center" }}><Repeat size={56} /></div>
        <p style={{ color: "#5E4F3E", fontSize: "0.9375rem", marginBottom: 32, maxWidth: 400, margin: "0 auto 32px" }}>
          See the English and say the {dialect.name} phrase. Then turn the card over to check.
        </p>
        <button type="button" className="btn-primary btn-lg" style={{ background: dialect.color }} onClick={() => restart(selectedCategory)}>
          Start <ArrowRight size={15} />
        </button>
      </div>
    );
  }

  const card = cards[index];
  const cardWordId = card && (card.wordId || staticPhraseId(dialectId, card.lessonTopic || selectedCategory, card.phrase));

  return (
    <div>
      <TopicPills apiWords={apiWords} dialect={dialect} selected={selectedCategory} onSelect={id => { onSelectCategory(id); restart(id); }} />
      <div className="card-count">
        <span>Card {index + 1} of {cards.length}</span>
        <span style={{ color: dialect.color, fontWeight: 600 }}>{sessionKnownCount} known</span>
      </div>
      <div className="progress" style={{ marginBottom: 14 }}>
        <div className="progress-fill" style={{ width: `${((index + 1) / cards.length) * 100}%`, background: dialect.color }} />
      </div>

      <FlipCard flipped={flipped} onFlip={() => setFlipped(!flipped)}
        showBackLabel={`Show the ${dialect.name} word`} showFrontLabel="Show the English again"
        badge={isUncheckedCard(card) && <UncheckedBadge />}
        report={{ dialectId, card, gameMode: "reverse-cards", category: selectedCategory }}
        front={<>
          <div className="flashcard-hint">How do you say</div>
          <div className="flashcard-meaning flashcard-meaning--big">{card.meaning}</div>
          <div className="flashcard-hint">Tap to see it in {dialect.name}</div>
        </>}
        back={<>
          <div className="flashcard-hanzi">{card.chinese}</div>
          <div className="flashcard-word romanized" style={{ color: dialect.color }}>{card.phrase}</div>
          {card.ipa && <div className="flashcard-roman">{card.ipa}</div>}
        </>}
        audio={flipped && <HearItButton wordId={cardWordId} dialect={dialectId} phrase={card.phrase} label="Hear pronunciation" align="center" className="btn-tts flashcard-hear" />} />

      {/* Know it / Still learning + nav */}
      {flipped ? (
        <div className="game-pair">
          <button type="button" className="btn-secondary game-again" onClick={() => {
            const key = `${dialectId}-reverse-${card.cardIndex}`;
            setKnown(prev => { const n = { ...prev }; delete n[key]; return n; });
            setFlipped(false);
            setTimeout(() => setIndex(c => Math.max(0, c - 1)), 150);
          }}>
            <Repeat size={15} /> Review Again
          </button>
          <button type="button" className="btn-secondary game-know" onClick={() => {
            const key = `${dialectId}-reverse-${card.cardIndex}`;
            setKnown(prev => ({ ...prev, [key]: true }));
            setSessionKnownCount(c => c + 1);
            awardXp('correctAnswer', 'correct');
            setFlipped(false);
            setTimeout(() => {
              if (index < cards.length - 1) {
                setIndex(c => c + 1);
              } else {
                setDone({ score: sessionKnownCount + 1, total: cards.length });
              }
            }, 150);
          }}>
            ✓ Know it!
          </button>
        </div>
      ) : (
        <div className="game-pair">
          <button type="button" className="btn-secondary" onClick={() => setIndex(i => Math.max(0, i - 1))} disabled={index === 0}>
            <ArrowLeft size={15} /> Prev
          </button>
          <button type="button" className="btn-primary" style={{ background: dialect.color }} onClick={() => {
            if (index < cards.length - 1) {
              setIndex(i => i + 1);
            } else {
              setIndex(0);
            }
          }}>
            {index < cards.length - 1 ? <>Next <ArrowRight size={15} /></> : <><Repeat size={15} /> Restart</>}
          </button>
        </div>
      )}
    </div>
  );
}
