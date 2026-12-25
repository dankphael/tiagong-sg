'use client';

import { useState } from "react";
import { FolderOpen, Search, ArrowLeft, ArrowRight, ChevronUp, ChevronDown, Mic } from "lucide-react";
import { dialects, singlishPhrases } from "@/data/staticData";
import FlipCard from "@/components/games/FlipCard";
import HearItButton from "@/components/HearItButton";
import { ContributeCallout } from "@/components/ui";
import Masthead from "@/components/Masthead";
import EmptyState from "@/components/EmptyState";

// "Hokkien", dark on a light tint of the dialect's colour: 5.5:1 or more.
function DialectPill({ phrase }) {
  const d = dialects.find(x => x.id === phrase.dialect), name = phrase.dialect.charAt(0).toUpperCase() + phrase.dialect.slice(1);
  return <span className="flashcard-pill" style={{ background: d?.bg || "#F5EAE4", color: `color-mix(in srgb, ${phrase.dialectColor} 85%, #000)` }}>{name}</span>;
}

export default function SinglishPage() {
  const [disMode, setDisMode] = useState("cards"); // cards | search
  const [disSearch, setDisSearch] = useState("");
  const [disFilter, setDisFilter] = useState("All");
  const [disCard, setDisCard] = useState(0);
  const [disFlipped, setDisFlipped] = useState(false);
  const [disExpanded, setDisExpanded] = useState(null);

  const disCategories = ["All", "Feelings & Attitudes", "Character & Personality", "Exclamations", "Actions & Behaviours", "Culture & Mindset", "People & Relationships", "Work & Effort", "Food & Eating", "Reactions & Responses", "Expletives & Intensifiers"];
  const filtered = singlishPhrases.filter(p => {
    const catMatch = disFilter === "All" || p.category === disFilter;
    const searchMatch = disSearch === "" || p.phrase.toLowerCase().includes(disSearch.toLowerCase()) || p.meaning.toLowerCase().includes(disSearch.toLowerCase()) || p.tags.some(t => t.toLowerCase().includes(disSearch.toLowerCase()));
    return catMatch && searchMatch;
  });
  // The search belongs to "Look up a phrase": it never filters the flashcards.
  const deck = singlishPhrases.filter(p => disFilter === "All" || p.category === disFilter);
  const cardPhrase = deck[disCard] || deck[0];

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <Masthead title="Dialects in Singlish" chinese="星式英语">
        The Singlish we speak every day, at the market, in NS, at the kopitiam, is woven through with dialect. Find out where your favourite phrases really come from.
      </Masthead>

      {/* Mode Toggle */}
      <div className="tabs" style={{ maxWidth: 360, margin: "0 auto 24px" }}>
        {[["cards", FolderOpen, "Flashcards"],["search", Search, "Look up a phrase"]].map(([mode, Icon, label]) => (
          <button key={mode} className={disMode === mode ? "active" : ""} onClick={() => { setDisMode(mode); setDisCard(0); setDisFlipped(false); setDisExpanded(null); }}
            style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 640, margin: "0 auto 36px" }}>
        <ContributeCallout compact
          title="Know a phrase we're missing?"
          body="Singlish phrases with dialect roots are added by the community too."
          href="/contribute" cta="Add a phrase →" />
      </div>

      {/* FLASHCARD MODE */}
      {disMode === "cards" && cardPhrase && (
        <div style={{ maxWidth: 680, margin: "0 auto" }}>
          {/* Category Filter Pills */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", marginBottom: 28 }}>
            {disCategories.map(c => (
              <button key={c} className="tab-btn" onClick={() => { setDisFilter(c); setDisCard(0); setDisFlipped(false); }}
                style={{ padding: "6px 14px", borderRadius: "var(--radius-sharp)", background: disFilter === c ? "#A3271F" : "white", color: disFilter === c ? "white" : "#5E4F3E", fontSize: "0.875rem", border: "1px solid " + (disFilter === c ? "#A3271F" : "#E3D7C3"), fontWeight: disFilter === c ? 600 : 400 }}>
                {c}
              </button>
            ))}
          </div>

          {/* Progress */}
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: "0.875rem", color: "#6E5B46" }}>
            <span>{disFilter !== "All" ? disFilter : "All Categories"}</span>
            <span style={{ color: "#A3271F" }}>{disCard + 1} / {deck.length}</span>
          </div>
          <div className="progress" style={{ marginBottom: 28 }}>
            <div className="progress-fill" style={{ width: deck.length ? ((disCard + 1) / deck.length * 100) + "%" : "0%", background: "#A3271F" }} />
          </div>

          <FlipCard flipped={disFlipped} onFlip={() => setDisFlipped(!disFlipped)}
            front={<>
              <div className="flashcard-hint">Tap to reveal meaning</div>
              <div className="flashcard-word romanized">{cardPhrase.phrase}</div>
              <div className="flashcard-hanzi">{cardPhrase.chinese}</div>
              <div className="flashcard-pills"><DialectPill phrase={cardPhrase} /><span className="flashcard-pill">{cardPhrase.category}</span></div>
            </>}
            back={<>
              <div className="flashcard-hint">Meaning</div>
              <div className="flashcard-meaning">{cardPhrase.meaning}</div>
              <p style={{ margin: 0, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{cardPhrase.fullExplanation}</p>
              <div style={{ color: "#A3271F", fontStyle: "italic", fontWeight: 600 }}>&quot;{cardPhrase.examples[0]}&quot;</div>
            </>}
            audio={<HearItButton dialect={cardPhrase.dialect} phrase={cardPhrase.phrase} align="center" className="btn-tts flashcard-hear" />} />

          {/* Nav + Expand */}
          <div className="game-pair" style={{ marginBottom: 12 }}>
            <button type="button" className="btn-secondary" disabled={disCard === 0} onClick={() => { setDisFlipped(false); setDisCard(Math.max(0, disCard - 1)); }}>
              <ArrowLeft size={15} aria-hidden /> Prev
            </button>
            <button type="button" className="btn-primary" disabled={disCard >= deck.length - 1} onClick={() => { setDisFlipped(false); setDisCard(Math.min(deck.length - 1, disCard + 1)); }}>
              Next <ArrowRight size={15} aria-hidden />
            </button>
          </div>
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <button type="button" className="btn-ghost" aria-expanded={disExpanded === cardPhrase.id} onClick={() => setDisExpanded(disExpanded === cardPhrase.id ? null : cardPhrase.id)}>
              {disExpanded === cardPhrase.id ? <><ChevronUp size={16} aria-hidden /> Less</> : <><ChevronDown size={16} aria-hidden /> Full details</>}
            </button>
          </div>

          {/* Expanded Detail Panel */}
          {disExpanded === cardPhrase.id && (
            <div style={{ background: "var(--folio)", borderRadius: "var(--radius-sharp)", padding: 28, border: "1px solid #EBE1CF", marginBottom: 24 }}>
              <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
                <DialectPill phrase={cardPhrase} />
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.875rem", background: "#EBE1CF", color: "#5E4F3E", padding: "5px 14px", borderRadius: "var(--radius-sharp)" }}><FolderOpen size={13} /> {cardPhrase.category}</span>
              </div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.625rem", fontWeight: 700, color: "#1B1511", marginBottom: 8 }}>{cardPhrase.phrase} <span style={{ fontFamily: "var(--font-chinese)", fontSize: "1.125rem", color: "var(--color-text-muted)" }}>{cardPhrase.chinese}</span></div>
              <div style={{ fontSize: "0.9375rem", color: "#A3271F", fontWeight: 600, marginBottom: 12 }}>{cardPhrase.meaning}</div>
              <div style={{ fontSize: "0.875rem", color: "#5E4F3E", lineHeight: 1.8, marginBottom: 20 }}>{cardPhrase.fullExplanation}</div>
              <div style={{ fontSize: "0.875rem", color: "#6E5B46", fontWeight: 700, marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>Examples in use:</div>
              {cardPhrase.examples.map((ex, i) => (
                <div key={i} style={{ background: "#F4EDE1", borderRadius: "var(--radius-sharp)", padding: "12px 16px", marginBottom: 8, fontSize: "0.875rem", color: "#1B1511", fontStyle: "italic", borderLeft: "3px solid #A3271F" }}>
                  &quot;{ex}&quot;
                </div>
              ))}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 16 }}>
                {cardPhrase.tags.map(t => <span key={t} style={{ fontSize: "0.875rem", background: "#F5F0EA", color: "var(--color-text-muted)", padding: "4px 10px", borderRadius: "var(--radius-sharp)" }}>#{t}</span>)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SMART SEARCH MODE */}
      {disMode === "search" && (
        <div>
          {/* Search Bar */}
          <div style={{ maxWidth: 600, margin: "0 auto 28px", position: "relative" }}>
            <input
              type="text"
              value={disSearch}
              onChange={e => { setDisSearch(e.target.value); setDisExpanded(null); }}
              placeholder="Search phrases, meanings, or contexts (e.g. 'NS', 'food', 'sian')..."
              style={{ width: "100%", padding: "16px 56px 16px 20px", borderRadius: "var(--radius-sharp)", border: "2px solid " + (disSearch ? "#A3271F" : "#E3D7C3"), fontSize: "0.9375rem", fontFamily: "inherit", background: "var(--folio)", transition: "border 0.2s" }}
            />
            <Search size={20} style={{ position: "absolute", right: 20, top: "50%", transform: "translateY(-50%)", color: "var(--color-text-faint)" }} />
          </div>

          {/* Category Filter */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", marginBottom: 28 }}>
            {disCategories.map(c => (
              <button key={c} className="tab-btn" onClick={() => { setDisFilter(c); setDisExpanded(null); }}
                style={{ padding: "6px 14px", borderRadius: "var(--radius-sharp)", background: disFilter === c ? "#A3271F" : "white", color: disFilter === c ? "white" : "#5E4F3E", fontSize: "0.875rem", border: "1px solid " + (disFilter === c ? "#A3271F" : "#E3D7C3"), fontWeight: disFilter === c ? 600 : 400 }}>
                {c}
              </button>
            ))}
          </div>

          {/* Results count */}
          <div style={{ textAlign: "center", fontSize: "0.875rem", color: "#6E5B46", marginBottom: 24 }}>
            {filtered.length === singlishPhrases.length ? `Showing all ${singlishPhrases.length} Singlish dialect phrases` : `Found ${filtered.length} phrase${filtered.length !== 1 ? "s" : ""}${disSearch ? " for \"" + disSearch + "\"" : ""}`}
          </div>

          {/* Results Grid */}
          {filtered.length === 0 ? (
            <EmptyState image="birdcage" title="No phrases found">
              Try a different search or clear the filters.
            </EmptyState>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(320px, 100%), 1fr))", gap: 16 }}>
              {filtered.map(p => (
                <button key={p.id} type="button" style={{ background: "var(--folio)", borderRadius: "var(--radius-sharp)", padding: 24, border: "1px solid " + (disExpanded === p.id ? "#A3271F" : "#EBE1CF"), cursor: "pointer", transition: "all 0.2s", font: "inherit", color: "inherit" }}
                  className="dialect-card" onClick={() => setDisExpanded(disExpanded === p.id ? null : p.id)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <div>
                      <div className="romanized" style={{ fontSize: "1.625rem", fontWeight: 700, color: "#1B1511", lineHeight: 1 }}>{p.phrase}</div>
                      <div style={{ fontFamily: "var(--font-chinese)", fontSize: "0.875rem", color: "var(--color-text-muted)", marginTop: 2 }}>{p.chinese}</div>
                    </div>
                    <DialectPill phrase={p} />
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "#A3271F", fontWeight: 600, marginBottom: 8 }}>{p.meaning}</div>
                  {disExpanded !== p.id && (
                    <div style={{ fontSize: "0.875rem", color: "#6E5B46", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.fullExplanation}</div>
                  )}
                  {disExpanded === p.id && (
                    <div>
                      <div style={{ fontSize: "0.875rem", color: "#5E4F3E", lineHeight: 1.7, marginBottom: 16 }}>{p.fullExplanation}</div>
                      <div style={{ fontSize: "0.875rem", color: "#6E5B46", fontWeight: 700, marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Examples:</div>
                      {p.examples.map((ex, i) => (
                        <div key={i} style={{ background: "#F4EDE1", borderRadius: "var(--radius-sharp)", padding: "10px 14px", marginBottom: 6, fontSize: "0.875rem", color: "#1B1511", fontStyle: "italic", borderLeft: "3px solid " + p.dialectColor }}>
                          &quot;{ex}&quot;
                        </div>
                      ))}
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "0.875rem", background: "#EBE1CF", color: "#6E5B46", padding: "3px 10px", borderRadius: "var(--radius-sharp)" }}><FolderOpen size={11} /> {p.category}</span>
                        {p.tags.map(t => <span key={t} style={{ fontSize: "0.875rem", background: "#F5F0EA", color: "var(--color-text-muted)", padding: "3px 8px", borderRadius: "var(--radius-sharp)" }}>#{t}</span>)}
                      </div>
                    </div>
                  )}
                  <div style={{ marginTop: 12, fontSize: "0.875rem", color: "var(--color-text-faint)", textAlign: "right", display: "inline-flex", alignItems: "center", gap: 4, justifyContent: "flex-end" }}>{disExpanded === p.id ? <><ChevronUp size={12} /> Collapse</> : <><ChevronDown size={12} /> Expand</>}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Context banner at bottom */}
      <div style={{ marginTop: 56, background: "linear-gradient(135deg, #1B1511, #3D1F10)", borderRadius: "var(--radius-sharp)", padding: "36px 32px", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 12, color: "var(--color-cream)" }}><Mic size={32} /></div>
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.625rem", color: "#F4EDE1", marginBottom: 8 }}>Singlish is dialect in disguise</div>
        <p style={{ color: "var(--color-on-dark-muted)", fontSize: "0.9375rem", lineHeight: 1.7, maxWidth: 600, margin: "0 auto" }}>
          From &quot;bojio&quot; to &quot;jialat&quot;, the phrases that make Singlish uniquely ours are rooted in Hokkien, Cantonese, Teochew, Hakka and Hainanese. Every time you say &quot;walao&quot; or &quot;paiseh&quot;, you&apos;re speaking dialect — and keeping it alive.
        </p>
      </div>
    </div>
  );
}
