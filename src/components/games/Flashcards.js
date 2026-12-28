'use client';

import { useState, useEffect, useMemo } from "react";
import { useApp } from "@/components/AppProvider";
import { hasLearnMode } from "@/lib/learnModes";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { buildCardsForCategory } from "@/lib/gameDecks";
import { staticPhraseId } from "@/lib/wordId";
import FlipCard from "@/components/games/FlipCard";
import TopicIndex from "@/components/games/TopicIndex";
import { MasteryPair, Meter } from "@/components/games/GameShared";
import { UncheckedBadge, isUncheckedCard } from "@/components/ui";
import HearItButton from "@/components/HearItButton";

// Plain words for the dictionary's frequency field (it stores "very_common").
const FREQUENCY_LABELS = { very_common: "Very common", common: "Common", uncommon: "Less common", rare: "Rare" };

export default function Flashcards({ dialect, dialectId, selectedCategory, onSelectCategory, onSwitchMode }) {
  const { apiWords, knownCards, setKnownCards, progress, setProgress } = useApp();
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const cards = useMemo(
    () => buildCardsForCategory(apiWords, dialectId, selectedCategory),
    [apiWords, dialectId, selectedCategory]
  );

  // Keep cardIndex in range: the deck can shrink after dictionary words load
  // in, or when switching categories, which would otherwise leave cardIndex
  // pointing past the end and render a blank card.
  useEffect(() => {
    if (cardIndex > cards.length - 1) setCardIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards.length]);

  const safeCardIndex = cards.length > 0 ? Math.min(cardIndex, cards.length - 1) : 0;
  const currentCard = cards[safeCardIndex];
  const currentWordId = currentCard && (currentCard.wordId || staticPhraseId(dialectId, currentCard.lessonTopic || selectedCategory, currentCard.phrase));

  // Every card has a recording page (lesson phrases too, since #151).
  const recordHref = currentWordId ? `/record/${encodeURIComponent(currentWordId)}` : null;
  const hasStories = hasLearnMode("situational-quiz", dialectId);

  const cardKey = `${dialectId}-${selectedCategory}-${currentCard?.phrase}`;

  function nextCard() {
    setFlipped(false);
    setTimeout(() => {
      if (cardIndex < cards.length - 1) setCardIndex(cardIndex + 1);
      else {
        const key = `${dialectId}-${selectedCategory}`;
        setProgress(p => ({ ...p, [key]: true }));
        setCardIndex(0);
      }
    }, 150);
  }

  function prevCard() {
    setFlipped(false);
    setTimeout(() => setCardIndex(Math.max(0, cardIndex - 1)), 150);
  }

  // Both answers move on to the next card.
  function stillLearning() {
    setKnownCards(prev => { const n = { ...prev }; delete n[cardKey]; return n; });
    nextCard();
  }
  function gotIt() {
    setKnownCards(prev => ({ ...prev, [cardKey]: true }));
    nextCard();
  }

  return (
    <div>
      <div className="study-bar">
        <TopicIndex apiWords={apiWords} dialect={dialect} selected={selectedCategory} knownCards={knownCards} progress={progress}
          onSelect={id => { onSelectCategory(id); setCardIndex(0); setFlipped(false); }} />
        {cards.length > 0 && <span>{cards.filter(c => knownCards[`${dialectId}-${selectedCategory}-${c.phrase}`]).length} known</span>}
      </div>

      {cards.length === 0 ? (
        <p className="game-empty">No cards in this topic yet. Pick another topic above, or contribute words to help grow it.</p>
      ) : (
        <>
          <Meter value={safeCardIndex + 1} total={cards.length} />

          <FlipCard flipped={flipped} onFlip={() => setFlipped(!flipped)}
            chop={{ name: dialect.chinese, n: safeCardIndex + 1, total: cards.length }}
            keys={flipped ? { 1: stillLearning, 2: gotIt } : undefined}
            badge={isUncheckedCard(currentCard) && <UncheckedBadge />}
            report={{ dialectId, card: currentCard, gameMode: "flashcards", category: selectedCategory }}
            front={<>
              <div className="flashcard-word romanized">{currentCard?.phrase}</div>
              <div className="flashcard-hanzi">{currentCard?.chinese}</div>
              <div className="flashcard-roman">/{currentCard?.romanisation}/</div>
            </>}
            back={<>
              <div className="flashcard-meaning">{currentCard?.meaning}</div>
              <div className="flashcard-roman">{currentCard?.romanisation}</div>
              <div className="flashcard-hanzi flashcard-hanzi--small">{currentCard?.chinese}</div>
              {FREQUENCY_LABELS[currentCard?.frequency] && <span className="fact">{FREQUENCY_LABELS[currentCard.frequency]}</span>}
              {/* Grammar term and IPA are for the curious: kept one tap away
                  so a first-time learner sees the word, not the jargon. */}
              {(currentCard?.pos || currentCard?.ipa) && (
                <details key={currentCard.phrase} className="card-more-details" onClick={e => e.stopPropagation()}>
                  <summary>More details</summary>
                  {currentCard?.pos && <div>Word type: {currentCard.pos}</div>}
                  {currentCard?.ipa && <div className="flashcard-roman">Sounds (IPA): {currentCard.ipa}</div>}
                </details>
              )}
              {currentCard?.examples?.length > 0 && (
                <div className="flashcard-examples">
                  <div className="stamp">Example</div>
                  {currentCard.examples.slice(0, 2).map((ex, i) => (
                    <div key={i}><em>&quot;{ex.text_source_lang}&quot;</em> {ex.text_target_lang}</div>
                  ))}
                </div>
              )}
            </>}
            audio={<HearItButton wordId={currentWordId} recordHref={recordHref} dialect={dialectId} phrase={currentCard?.phrase}
              label={flipped ? "Hear pronunciation" : "Hear it"} align="center" className="btn btn-rule" />} />

          {flipped ? <MasteryPair onLearning={stillLearning} onKnown={gotIt} /> : (
            <div className="game-pair">
              <button type="button" className="btn btn-rule" onClick={prevCard} disabled={cardIndex === 0}><ArrowLeft size={16} aria-hidden /> Prev</button>
              <button type="button" className="btn btn-ink" onClick={nextCard}>
                {cardIndex < cards.length - 1 ? <>Next <ArrowRight size={16} aria-hidden /></> : "Start again"}
              </button>
            </div>
          )}

          <div className="study-next">
            <div>
              <strong>Ready for a challenge?</strong>
              <span>{hasStories ? "Pick the right thing to say in a short story" : "Fill in the missing word in real sentences"}</span>
            </div>
            <button type="button" className="btn btn-on-dark" onClick={() => onSwitchMode(hasStories ? "situational-quiz" : "completing-sentence")}>
              {hasStories ? "Try Story Quiz" : "Try Fill in Blank"} <ArrowRight size={16} aria-hidden />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
