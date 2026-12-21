'use client';

import { useState, useEffect, useMemo } from "react";
import { useApp } from "@/components/AppProvider";
import { hasLearnMode } from "@/lib/learnModes";
import { ArrowLeft, ArrowRight, Repeat, Languages } from "lucide-react";
import { categories } from "@/data/staticData";
import { buildCardsForCategory, smallTopicIds, MIXED_TOPIC } from "@/lib/gameDecks";
import { staticPhraseId } from "@/lib/wordId";
import { CATEGORY_ICONS, topicLabel, MAIN_TOPICS } from "@/components/games/GameShared";
import ReportButton from "@/components/games/ReportButton";
import { UncheckedBadge, isUncheckedCard } from "@/components/ui";
import FlipToggle, { hiddenFaceProps } from "@/components/games/FlipToggle";
import HearItButton from "@/components/HearItButton";

// Plain words for the dictionary's frequency field (it stores "very_common").
const FREQUENCY_LABELS = { very_common: "Very common", common: "Common", uncommon: "Less common", rare: "Rare" };
const COMMON_FREQUENCIES = ["very_common", "common"];

export default function Flashcards({ dialect, dialectId, selectedCategory, onSelectCategory, onSwitchMode }) {
  const { apiWords, knownCards, setKnownCards, progress, setProgress } = useApp();
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showAllTopics, setShowAllTopics] = useState(false);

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
  const currentWordId = currentCard && (currentCard.wordId || staticPhraseId(dialectId, selectedCategory, currentCard.phrase));

  // Only dictionary words have a recording page (/record/<id>); lesson
  // phrases (s_...) would open a "not found" page.
  const recordHref = currentWordId && !currentWordId.startsWith("s_") && apiWords.some(w => w.id === currentWordId) ? `/record/${encodeURIComponent(currentWordId)}` : null;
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
      {/* Category tabs — includes dictionary tags + part_of_speech */}
      {(() => {
        const dictTags = dialectId ? [...new Set(apiWords.filter(w => w.dialect === dialectId).flatMap(w => w.tags || []))] : [];
        const staticCats = categories.map(c => c.id);
        // Topics with only a few words go together in one "More words" deck.
        const small = smallTopicIds(apiWords, dialectId);
        const dictOnlyTags = dictTags.filter(t => !staticCats.includes(t) && !small.has(t)).map(t => ({ id: t }));
        if (small.size > 0) dictOnlyTags.push({ id: MIXED_TOPIC });
        const allCats = [...categories, ...dictOnlyTags].map(c => ({ ...c, label: topicLabel(c.id) }));
        // Eight everyday topics first; the long tail (some with one or two
        // words) behind "More topics", so a phone shows a short row. The
        // chosen topic always stays visible.
        const mainCats = MAIN_TOPICS.map(id => allCats.find(c => c.id === id)).filter(Boolean);
        const moreCats = allCats.filter(c => !MAIN_TOPICS.includes(c.id));
        const showMore = showAllTopics || moreCats.some(c => c.id === selectedCategory);
        const shownCats = showMore ? [...mainCats, ...moreCats] : mainCats;

        // Count the deck itself: a dictionary entry that matches a lesson card
        // is merged into that card, so adding the two lists counted it twice
        // (the pill said 0/68 while the deck had 67 cards).
        const deckFor = (catId) => buildCardsForCategory(apiWords, dialectId, catId);

        return (
          <div style={{ display: "flex", gap: 8, marginBottom: 20, overflowX: "auto", paddingBottom: 4, width: "100%", minWidth: 0 }}>
            {shownCats.map(cat => {
              const key = `${dialectId}-${cat.id}`;
              const done = progress[key];
              const deck = deckFor(cat.id);
              const knownCount = deck.filter(c => knownCards[`${dialectId}-${cat.id}-${c.phrase}`]).length;
              const total = deck.length;
              const CatIcon = CATEGORY_ICONS[cat.id] || Languages;
              return (
                <button key={cat.id} className="tab-btn" onClick={() => { onSelectCategory(cat.id); setCardIndex(0); setFlipped(false); }}
                  style={{ flex: "0 0 auto", padding: "10px 12px", borderRadius: "var(--radius-md)", background: selectedCategory === cat.id ? dialect.color : "var(--color-surface)", color: selectedCategory === cat.id ? "white" : "var(--color-text)", fontSize: "0.8125rem", fontWeight: 600, border: `2px solid ${selectedCategory === cat.id ? dialect.color : "var(--color-border)"}`, whiteSpace: "nowrap", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}><CatIcon size={14} /> {cat.label}</div>
                  <div style={{ fontSize: "0.8125rem", opacity: 0.7, marginTop: 2 }}>{knownCount}/{total} known {done ? "✓" : ""}</div>
                </button>
              );
            })}
            {moreCats.length > 0 && !moreCats.some(c => c.id === selectedCategory) && (
              <button type="button" className="tab-btn" aria-expanded={showMore} onClick={() => setShowAllTopics(v => !v)}
                style={{ flex: "0 0 auto", padding: "10px 12px", borderRadius: "var(--radius-md)", background: "var(--color-surface)", color: "var(--color-text)", border: "1.5px dashed var(--color-border-medium)", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                {showMore ? "Fewer topics" : `More topics (${moreCats.length})`}
              </button>
            )}
          </div>
        );
      })()}

      {cards.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 24px", color: "#6E5B46", background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)" }}>
          No cards in this category yet. Pick another category above, or contribute words to help grow it.
        </div>
      ) : (
        <>
          {/* Progress bar */}
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.8125rem", color: "#6E5B46" }}>
            <span>Card {safeCardIndex + 1} / {cards.length}</span>
            <span style={{ color: dialect.color, fontWeight: 600 }}>
              {cards.filter(c => knownCards[`${dialectId}-${selectedCategory}-${c.phrase}`]).length} known
            </span>
          </div>
          <div className="progress" style={{ marginBottom: 24 }}>
            <div className="progress-fill" style={{ width: `${((safeCardIndex + 1) / cards.length) * 100}%`, background: dialect.color }} />
          </div>

          {/* Flashcard */}
          <div className={`card-3d flashcard${flipped && currentCard?.examples?.length ? " flashcard-tall" : ""}`} style={{ marginBottom: 20, position: "relative" }} onClick={() => setFlipped(!flipped)}>
            <div style={{ position: "absolute", top: 12, right: 12, zIndex: 2 }}>
              <ReportButton dialectId={dialectId} card={currentCard} gameMode="flashcards" category={selectedCategory} />
            </div>
            {isUncheckedCard(currentCard) && (
              <div style={{ position: "absolute", top: 14, left: 14, zIndex: 2 }}><UncheckedBadge /></div>
            )}
            <div className={`card-inner ${flipped ? "flipped" : ""}`} style={{ height: "100%", width: "100%" }}>
              <div className="card-face" {...hiddenFaceProps(flipped)} style={{ background: `linear-gradient(135deg, ${dialect.color}, color-mix(in srgb, ${dialect.color} 70%, ${dialect.accent}))`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", borderRadius: 20 }}>
                <div style={{ fontSize: "0.8125rem", letterSpacing: 3, color: "rgba(255,255,255,0.92)", textTransform: "uppercase", marginBottom: 14 }}>Tap to reveal meaning</div>
                <div className="romanized" style={{ fontSize: "clamp(1.75rem, 9vw, 2.75rem)", fontWeight: 700, color: "white", textAlign: "center", padding: "0 24px" }}>
                  {currentCard?.phrase}
                </div>
                <div style={{ fontFamily: "var(--font-chinese)", fontSize: "1.625rem", color: "rgba(255,255,255,0.92)", marginTop: 8 }}>
                  {currentCard?.chinese}
                </div>
                <div style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.92)", marginTop: 8, fontStyle: "italic" }}>
                  /{currentCard?.romanisation}/
                </div>
                <span onClick={(e) => e.stopPropagation()} style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
                  <HearItButton wordId={currentWordId} recordHref={recordHref} dialect={dialectId} phrase={currentCard?.phrase} align="center"
                    className="btn-tts" mutedColor="rgba(255,255,255,0.92)"
                    style={{ minHeight: 44, padding: "8px 20px", background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "var(--radius-pill)", color: "white" }} />
                </span>
              </div>
              <div className="card-face card-back" {...hiddenFaceProps(!flipped)} style={{ background: "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", cursor: "pointer", border: `3px solid ${dialect.color}`, borderRadius: 20, padding: "24px 20px", overflowY: "auto" }}>
                <div style={{ fontSize: "0.8125rem", letterSpacing: 3, color: "var(--color-text-muted)", textTransform: "uppercase", marginBottom: 10 }}>Meaning</div>
                <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.75rem", fontWeight: 700, color: "#1B1511", textAlign: "center", padding: "0 12px" }}>
                  {currentCard?.meaning}
                </div>
                <div style={{ fontSize: "0.875rem", color: dialect.color, marginTop: 8, fontWeight: 600 }}>
                  {currentCard?.romanisation}
                </div>
                <div style={{ fontFamily: "var(--font-chinese)", fontSize: "1.125rem", color: "#6E5B46", marginTop: 4 }}>
                  {currentCard?.chinese}
                </div>
                {FREQUENCY_LABELS[currentCard?.frequency] && (
                  <div style={{ display: "flex", justifyContent: "center", marginTop: 8 }}>
                    <span style={{ fontSize: "0.8125rem", background: COMMON_FREQUENCIES.includes(currentCard.frequency) ? "#EAFAF1" : "#FEF9E7", color: COMMON_FREQUENCIES.includes(currentCard.frequency) ? "#2F6B5A" : "#7A5718", padding: "2px 8px", borderRadius: 8, fontWeight: 600 }}>{FREQUENCY_LABELS[currentCard.frequency]}</span>
                  </div>
                )}
                {/* Grammar term and IPA are for the curious: kept one tap away
                    so a first-time learner sees the word, not the jargon. */}
                {(currentCard?.pos || currentCard?.ipa) && (
                  <details className="card-more-details" onClick={e => e.stopPropagation()} style={{ marginTop: 8, fontSize: "0.8125rem", color: "var(--color-text-muted)", textAlign: "center" }}>
                    <summary style={{ cursor: "pointer", fontWeight: 600 }}>More details</summary>
                    {currentCard?.pos && <div style={{ marginTop: 4 }}>Word type: {currentCard.pos}</div>}
                    {currentCard?.ipa && <div style={{ marginTop: 2, fontStyle: "italic" }}>Sounds (IPA): {currentCard.ipa}</div>}
                  </details>
                )}
                {currentCard?.examples && currentCard?.examples.length > 0 && (
                  <div style={{ marginTop: 10, width: "100%" }}>
                    <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", fontWeight: 700, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Example</div>
                    {currentCard.examples.slice(0, 2).map((ex, i) => (
                      <div key={i} style={{ background: "#F4EDE1", borderRadius: 8, padding: "8px 12px", marginBottom: 4, fontSize: "0.8125rem", color: "#1B1511", borderLeft: `3px solid ${dialect.color}` }}>
                        <div style={{ fontStyle: "italic" }}>&quot;{ex.text_source_lang}&quot;</div>
                        <div style={{ color: "#6E5B46", marginTop: 2 }}>{ex.text_target_lang}</div>
                      </div>
                    ))}
                  </div>
                )}
                <span onClick={(e) => e.stopPropagation()} style={{ display: "flex", justifyContent: "center", marginTop: 12 }}>
                  <HearItButton wordId={currentWordId} recordHref={recordHref} dialect={dialectId} phrase={currentCard?.phrase} label="Hear pronunciation" align="center"
                    className="btn-tts"
                    style={{ minHeight: 44, padding: "8px 20px", background: `${dialect.color}15`, border: `1px solid ${dialect.color}40`, borderRadius: "var(--radius-pill)", color: dialect.color }} />
                </span>
              </div>
            </div>
          </div>

          <FlipToggle flipped={flipped} onToggle={() => setFlipped(!flipped)} />

          {/* Know it / Still learning + nav */}
          {flipped ? (
            <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
              <button className="btn-hover" onClick={() => {
                const key = `${dialectId}-${selectedCategory}-${currentCard?.phrase}`;
                setKnownCards(prev => { const n = { ...prev }; delete n[key]; return n; });
                setFlipped(false);
                setTimeout(() => setCardIndex(c => Math.max(0, c - 1)), 150);
              }} style={{ flex: 1, padding: "13px", background: "#FDEDEC", border: "2px solid #E74C3C", borderRadius: 12, fontSize: "0.875rem", fontWeight: 600, color: "#A3271F", cursor: "pointer", fontFamily: "inherit" }}>
                <Repeat size={15} /> Review Again
              </button>
              <button className="btn-hover" onClick={() => {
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
              }} style={{ flex: 2, padding: "13px", background: "#EAFAF1", border: "2px solid #27AE60", borderRadius: 12, fontSize: "0.875rem", fontWeight: 700, color: "#2F6B5A", cursor: "pointer", fontFamily: "inherit" }}>
                ✓ Know it!
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
              <button className="btn-hover" onClick={prevCard} disabled={cardIndex === 0}
                style={{ flex: 1, padding: "13px", background: cardIndex === 0 ? "#F0EBE3" : "white", border: "2px solid #E3D7C3", borderRadius: 12, fontSize: "0.875rem", cursor: cardIndex === 0 ? "default" : "pointer", color: cardIndex === 0 ? "#8A7866" : "#1B1511", fontFamily: "inherit" }}>
                <ArrowLeft size={15} /> Prev
              </button>
              <button className="btn-hover" onClick={nextCard}
                style={{ flex: 2, padding: "13px", background: dialect.color, color: "white", border: "none", borderRadius: 12, fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                {cardIndex < cards.length - 1 ? <>Next <ArrowRight size={15} /></> : <><Repeat size={15} /> Restart</>}
              </button>
            </div>
          )}

          {/* Bottom CTA */}
          <div style={{ background: "#1B1511", borderRadius: 14, padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ color: "#F4EDE1", fontSize: "0.9375rem", fontFamily: "var(--font-serif)" }}>Ready for a challenge?</div>
              <div style={{ color: "var(--color-on-dark-muted)", fontSize: "0.8125rem", marginTop: 2 }}>{hasStories ? "Pick the right thing to say in a short story" : "Fill in the missing word in real sentences"}</div>
            </div>
            <button className="btn-hover" onClick={() => onSwitchMode(hasStories ? "situational-quiz" : "completing-sentence")}
              style={{ background: dialect.color, color: "white", border: "none", padding: "10px 22px", borderRadius: 8, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit", fontWeight: 600, whiteSpace: "nowrap" }}>
              {hasStories ? "Try Story Quiz" : "Try Fill in Blank"} <ArrowRight size={15} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
