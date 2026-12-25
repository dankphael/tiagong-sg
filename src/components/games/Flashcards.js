'use client';

import { useState, useEffect, useMemo } from "react";
import { useApp } from "@/components/AppProvider";
import { hasLearnMode } from "@/lib/learnModes";
import { ArrowLeft, ArrowRight, Repeat } from "lucide-react";
import { buildCardsForCategory } from "@/lib/gameDecks";
import { staticPhraseId } from "@/lib/wordId";
import FlipCard from "@/components/games/FlipCard";
import TopicPills from "@/components/games/TopicPills";
import { UncheckedBadge, isUncheckedCard } from "@/components/ui";
import HearItButton from "@/components/HearItButton";

// Plain words for the dictionary's frequency field (it stores "very_common").
const FREQUENCY_LABELS = { very_common: "Very common", common: "Common", uncommon: "Less common", rare: "Rare" };
const COMMON_FREQUENCIES = ["very_common", "common"];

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

  return (
    <div>
      <TopicPills apiWords={apiWords} dialect={dialect} selected={selectedCategory} knownCards={knownCards} progress={progress}
        onSelect={id => { onSelectCategory(id); setCardIndex(0); setFlipped(false); }} />

      {cards.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 24px", color: "#6E5B46", background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sharp)" }}>
          No cards in this category yet. Pick another category above, or contribute words to help grow it.
        </div>
      ) : (
        <>
          {/* Progress bar */}
          <div className="card-count">
            <span>Card {safeCardIndex + 1} / {cards.length}</span>
            <span style={{ color: dialect.color, fontWeight: 600 }}>
              {cards.filter(c => knownCards[`${dialectId}-${selectedCategory}-${c.phrase}`]).length} known
            </span>
          </div>
          <div className="progress" style={{ marginBottom: 14 }}>
            <div className="progress-fill" style={{ width: `${((safeCardIndex + 1) / cards.length) * 100}%`, background: dialect.color }} />
          </div>

          <FlipCard flipped={flipped} onFlip={() => setFlipped(!flipped)}
            badge={isUncheckedCard(currentCard) && <UncheckedBadge />}
            report={{ dialectId, card: currentCard, gameMode: "flashcards", category: selectedCategory }}
            front={<>
              <div className="flashcard-hint">Tap to reveal meaning</div>
              <div className="flashcard-word romanized" style={{ color: dialect.color }}>{currentCard?.phrase}</div>
              <div className="flashcard-hanzi">{currentCard?.chinese}</div>
              <div className="flashcard-roman">/{currentCard?.romanisation}/</div>
            </>}
            back={<>
              <div className="flashcard-hint">Meaning</div>
              <div className="flashcard-meaning">{currentCard?.meaning}</div>
              <div className="flashcard-roman" style={{ color: dialect.color }}>{currentCard?.romanisation}</div>
              <div className="flashcard-hanzi flashcard-hanzi--small">{currentCard?.chinese}</div>
              {FREQUENCY_LABELS[currentCard?.frequency] && (
                <span className={`flashcard-pill${COMMON_FREQUENCIES.includes(currentCard.frequency) ? " flashcard-pill--common" : ""}`}>{FREQUENCY_LABELS[currentCard.frequency]}</span>
              )}
              {/* Grammar term and IPA are for the curious: kept one tap away
                  so a first-time learner sees the word, not the jargon. */}
              {(currentCard?.pos || currentCard?.ipa) && (
                <details key={currentCard.phrase} className="card-more-details" onClick={e => e.stopPropagation()}>
                  <summary>More details</summary>
                  {currentCard?.pos && <span className="flashcard-pill">Word type: {currentCard.pos}</span>}
                  {currentCard?.ipa && <div className="flashcard-roman">Sounds (IPA): {currentCard.ipa}</div>}
                </details>
              )}
              {currentCard?.examples?.length > 0 && (
                <div className="flashcard-examples">
                  <div className="flashcard-hint">Example</div>
                  {currentCard.examples.slice(0, 2).map((ex, i) => (
                    <div key={i} className="flashcard-example" style={{ borderLeftColor: dialect.color }}>
                      <div style={{ fontStyle: "italic" }}>&quot;{ex.text_source_lang}&quot;</div>
                      <div style={{ color: "var(--color-text-muted)", marginTop: 2 }}>{ex.text_target_lang}</div>
                    </div>
                  ))}
                </div>
              )}
            </>}
            audio={<HearItButton wordId={currentWordId} recordHref={recordHref} dialect={dialectId} phrase={currentCard?.phrase}
              label={flipped ? "Hear pronunciation" : "Hear it"} align="center" className="btn-tts flashcard-hear" />} />

          {/* Know it / Still learning + nav */}
          {flipped ? (
            <div className="game-pair">
              <button type="button" className="btn-secondary game-again" onClick={() => {
                const key = `${dialectId}-${selectedCategory}-${currentCard?.phrase}`;
                setKnownCards(prev => { const n = { ...prev }; delete n[key]; return n; });
                setFlipped(false);
                setTimeout(() => setCardIndex(c => Math.max(0, c - 1)), 150);
              }}>
                <Repeat size={15} /> Review Again
              </button>
              <button type="button" className="btn-secondary game-know" onClick={() => {
                const key = `${dialectId}-${selectedCategory}-${currentCard?.phrase}`;
                setKnownCards(prev => ({ ...prev, [key]: true }));
                setFlipped(false);
                setTimeout(() => {
                  if (cardIndex < cards.length - 1) {
                    setCardIndex(c => c + 1);
                  } else {
                    setProgress(p => ({ ...p, [`${dialectId}-${selectedCategory}`]: true }));
                    setCardIndex(0);
                  }
                }, 150);
              }}>
                ✓ Know it!
              </button>
            </div>
          ) : (
            <div className="game-pair">
              <button type="button" className="btn-secondary" onClick={prevCard} disabled={cardIndex === 0}>
                <ArrowLeft size={15} /> Prev
              </button>
              <button type="button" className="btn-primary" style={{ background: dialect.color }} onClick={nextCard}>
                {cardIndex < cards.length - 1 ? <>Next <ArrowRight size={15} /></> : <><Repeat size={15} /> Restart</>}
              </button>
            </div>
          )}

          {/* Bottom CTA */}
          <div style={{ background: "#1B1511", borderRadius: "var(--radius-sharp)", padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ color: "#F4EDE1", fontSize: "0.9375rem", fontFamily: "var(--font-serif)" }}>Ready for a challenge?</div>
              <div style={{ color: "var(--color-on-dark-muted)", fontSize: "0.875rem", marginTop: 2 }}>{hasStories ? "Pick the right thing to say in a short story" : "Fill in the missing word in real sentences"}</div>
            </div>
            <button className="btn-primary btn-lg" onClick={() => onSwitchMode(hasStories ? "situational-quiz" : "completing-sentence")}
              style={{ background: dialect.color }}>
              {hasStories ? "Try Story Quiz" : "Try Fill in Blank"} <ArrowRight size={15} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
