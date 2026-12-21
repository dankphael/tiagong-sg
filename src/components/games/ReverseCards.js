'use client';

import { useState, useEffect, useRef } from "react";
import { useApp } from "@/components/AppProvider";
import { ArrowLeft, ArrowRight, Repeat } from "lucide-react";
import { categories } from "@/data/staticData";
import { buildReverseCards } from "@/lib/gameDecks";
import { staticPhraseId } from "@/lib/wordId";
import { ResultsScreen, topicLabel } from "@/components/games/GameShared";
import ReportButton from "@/components/games/ReportButton";
import FlipToggle from "@/components/games/FlipToggle";
import HearItButton from "@/components/HearItButton";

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
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", color: "#1B1511", marginBottom: 12 }}>Reverse Flashcards</h2>
        <p style={{ color: "#5E4F3E", fontSize: "0.9375rem", marginBottom: 32, maxWidth: 400, margin: "0 auto 32px" }}>
          See the English meaning — pick the correct {dialect.name} phrase. Harder mode!
        </p>
        <button className="btn-hover" onClick={() => restart(selectedCategory)}
          style={{ padding: "14px 36px", background: dialect.color, color: "white", border: "none", borderRadius: 12, fontSize: "1rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          Start <ArrowRight size={15} />
        </button>
      </div>
    );
  }

  const card = cards[index];
  const cardWordId = card && (card.wordId || staticPhraseId(dialectId, selectedCategory, card.phrase));

  return (
    <div>
      {/* Progress */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.875rem", color: "#6E5B46" }}>
        <span>Card {index + 1} of {cards.length}</span>
        <span style={{ color: dialect.color, fontWeight: 600 }}>{sessionKnownCount} known</span>
      </div>
      <div style={{ height: 4, background: "#E3D7C3", borderRadius: 2, marginBottom: 24 }}>
        <div style={{ width: `${((index + 1) / cards.length) * 100}%`, height: "100%", background: dialect.color, borderRadius: 2, transition: "width 0.3s" }} />
      </div>

      {/* Category tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, overflowX: "auto", paddingBottom: 4, width: "100%", minWidth: 0 }}>
        {categories.map(cat => (
          <button key={cat.id} className="tab-btn" onClick={() => { onSelectCategory(cat.id); restart(cat.id); }}
            style={{ flex: "0 0 auto", padding: "8px 12px", borderRadius: 12, background: selectedCategory === cat.id ? dialect.color : "white", color: selectedCategory === cat.id ? "white" : "#1B1511", fontSize: "0.8125rem", fontWeight: 600, border: `2px solid ${selectedCategory === cat.id ? dialect.color : "#E3D7C3"}`, whiteSpace: "nowrap" }}>
            {cat.icon} {topicLabel(cat.id)}
          </button>
        ))}
      </div>

      {/* Card */}
      <div style={{ background: `linear-gradient(135deg, ${dialect.color}, ${dialect.accent})`, borderRadius: 20, padding: "30px 28px", textAlign: "center", marginBottom: 24, cursor: "pointer", position: "relative" }}
        onClick={() => setFlipped(!flipped)}>
        <div style={{ position: "absolute", top: 12, right: 12, zIndex: 2 }}>
          <ReportButton dialectId={dialectId} card={card} gameMode="reverse-cards" category={selectedCategory} />
        </div>
        <div style={{ fontSize: "0.8125rem", letterSpacing: 3, color: "rgba(255,255,255,0.55)", marginBottom: 16, textTransform: "uppercase" }}>Tap to {flipped ? "see question" : "reveal answer"}</div>
        {!flipped ? (
          <>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.75rem", fontWeight: 700, color: "white" }}>{card.english}</div>
            {card.chinese && <div style={{ fontFamily: "var(--font-chinese)", fontSize: "1.125rem", color: "rgba(255,255,255,0.7)", marginTop: 8 }}>{card.chinese}</div>}
            <div style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.4)", marginTop: 16 }}>Tap to reveal {dialect.name} phrase</div>
          </>
        ) : (
          <>
            <div className="romanized" style={{ fontSize: "2.25rem", fontWeight: 700, color: "white", padding: "0 24px" }}>{card.phrase}</div>
            <div style={{ fontFamily: "var(--font-chinese)", fontSize: "1.375rem", color: "rgba(255,255,255,0.7)", marginTop: 8 }}>{card.chinese}</div>
            {card.ipa && <div style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.5)", marginTop: 8, fontStyle: "italic" }}>{card.ipa}</div>}
            {card.pos && <span style={{ fontSize: "0.8125rem", background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)", padding: "2px 8px", borderRadius: 8, marginTop: 6, display: "inline-block" }}>{card.pos}</span>}
            <div style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.4)", marginTop: 10 }}>Tap to go back</div>
            <span onClick={(e) => e.stopPropagation()} style={{ display: "flex", justifyContent: "center", marginTop: 10 }}>
              <HearItButton wordId={cardWordId} dialect={dialectId} phrase={card.phrase} label="Hear pronunciation" align="center"
                className="btn-tts" mutedColor="rgba(255,255,255,0.6)"
                style={{ padding: "8px 20px", background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 20, color: "white" }} />
            </span>
          </>
        )}
      </div>

      <FlipToggle flipped={flipped} onToggle={() => setFlipped(!flipped)}
        showBackLabel={`Show the ${dialect.name} word`} showFrontLabel="Show the English again" />

      {/* Know it / Still learning + nav */}
      {flipped ? (
        <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
          <button className="btn-hover" onClick={() => {
            const key = `${dialectId}-reverse-${card.cardIndex}`;
            setKnown(prev => { const n = { ...prev }; delete n[key]; return n; });
            setFlipped(false);
            setTimeout(() => setIndex(c => Math.max(0, c - 1)), 150);
          }} style={{ flex: 1, padding: "13px", background: "#FDEDEC", border: "2px solid #E74C3C", borderRadius: 12, fontSize: "0.875rem", fontWeight: 600, color: "#A3271F", cursor: "pointer", fontFamily: "inherit" }}>
            <Repeat size={15} /> Review Again
          </button>
          <button className="btn-hover" onClick={() => {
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
          }} style={{ flex: 2, padding: "13px", background: "#EAFAF1", border: "2px solid #27AE60", borderRadius: 12, fontSize: "0.875rem", fontWeight: 700, color: "#2F6B5A", cursor: "pointer", fontFamily: "inherit" }}>
            ✓ Know it!
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
          <button className="btn-hover" onClick={() => setIndex(i => Math.max(0, i - 1))} disabled={index === 0}
            style={{ flex: 1, padding: "13px", background: index === 0 ? "#F0EBE3" : "white", border: "2px solid #E3D7C3", borderRadius: 12, fontSize: "0.875rem", cursor: index === 0 ? "default" : "pointer", color: index === 0 ? "#8A7866" : "#1B1511", fontFamily: "inherit" }}>
            <ArrowLeft size={15} /> Prev
          </button>
          <button className="btn-hover" onClick={() => {
            if (index < cards.length - 1) {
              setIndex(i => i + 1);
            } else {
              setIndex(0);
            }
          }} style={{ flex: 2, padding: "13px", background: dialect.color, color: "white", border: "none", borderRadius: 12, fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
            {index < cards.length - 1 ? <>Next <ArrowRight size={15} /></> : <><Repeat size={15} /> Restart</>}
          </button>
        </div>
      )}
    </div>
  );
}
