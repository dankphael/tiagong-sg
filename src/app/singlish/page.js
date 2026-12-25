'use client';

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { dialects, singlishPhrases } from "@/data/staticData";
import FlipCard from "@/components/games/FlipCard";
import { Meter } from "@/components/games/GameShared";
import IndexPicker from "@/components/IndexPicker";
import HearItButton from "@/components/HearItButton";
import Masthead from "@/components/Masthead";
import EmptyState from "@/components/EmptyState";

const CATEGORIES = ["Feelings & Attitudes", "Character & Personality", "Exclamations", "Actions & Behaviours", "Culture & Mindset", "People & Relationships", "Work & Effort", "Food & Eating", "Reactions & Responses", "Expletives & Intensifiers"];
const inCategory = c => (c === "All" ? singlishPhrases : singlishPhrases.filter(p => p.category === c));
const OPTIONS = ["All", ...CATEGORIES].map(c => ({ id: c, label: c === "All" ? "All topics" : c, count: inCategory(c).length })).filter(o => o.count);
const phrases = n => `${n} ${n === 1 ? "phrase" : "phrases"}`;

// "Hokkien 福建话", in the dialect's own colour.
function Dialect({ phrase }) {
  const d = dialects.find(x => x.id === phrase.dialect);
  return <span className="fact" style={{ color: d?.color }}>{d?.name || phrase.dialect[0].toUpperCase() + phrase.dialect.slice(1)}</span>;
}

function Details({ phrase }) {
  return (
    <div className="phrase-details">
      <p>{phrase.fullExplanation}</p>
      <div className="stamp">Examples</div>
      <ul>{phrase.examples.map(ex => <li key={ex}>&quot;{ex}&quot;</li>)}</ul>
      <p className="phrase-tags">{[phrase.category, ...phrase.tags].join(" · ")}</p>
    </div>
  );
}

export default function SinglishPage() {
  const [mode, setMode] = useState("cards"); // cards | search
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [expanded, setExpanded] = useState(null);

  // The search belongs to "Look up a phrase": it never filters the flashcards.
  const deck = inCategory(category);
  const q = search.trim().toLowerCase();
  const found = deck.filter(p => !q || [p.phrase, p.meaning, ...p.tags].some(t => t.toLowerCase().includes(q)));
  const card = deck[index] || deck[0];

  const go = i => { setFlipped(false); setExpanded(null); setIndex(i); };
  const toggle = id => setExpanded(expanded === id ? null : id);
  const topic = (
    <IndexPicker title="Topics" value={category} options={OPTIONS} onPick={c => { setCategory(c); go(0); }}>
      <strong>{category === "All" ? "All topics" : category}</strong> · {phrases(deck.length)}
    </IndexPicker>
  );

  return (
    <div>
      <div className="page-sheet">
        <Masthead title="Dialects in Singlish" chinese="星式英语">
          The Singlish we speak every day, at the market, in NS, at the kopitiam, is woven through with dialect. Find out where your favourite phrases really come from.
        </Masthead>
        <div className="tabs" role="group" aria-label="How to look through them">
          {[["cards", "Flashcards"], ["search", "Look up a phrase"]].map(([id, label]) => (
            <button key={id} type="button" aria-pressed={mode === id} onClick={() => { setMode(id); go(0); }}>{label}</button>
          ))}
        </div>

        {mode === "cards" && card && (
          <div className="game-area">
            <div className="study-bar">{topic}</div>
            <Meter value={index + 1} total={deck.length} />
            <FlipCard flipped={flipped} onFlip={() => setFlipped(!flipped)}
              chop={{ name: "星式英语", n: index + 1, total: deck.length }}
              front={<>
                <div className="flashcard-word romanized">{card.phrase}</div>
                <div className="flashcard-hanzi">{card.chinese}</div>
                <Dialect phrase={card} />
              </>}
              back={<>
                <div className="flashcard-meaning">{card.meaning}</div>
                <p>{card.fullExplanation}</p>
                <p><em>&quot;{card.examples[0]}&quot;</em></p>
              </>}
              audio={<HearItButton dialect={card.dialect} phrase={card.phrase} align="center" className="btn btn-rule" />} />
            <div className="game-pair">
              <button type="button" className="btn btn-rule" disabled={index === 0} onClick={() => go(index - 1)}><ArrowLeft size={16} aria-hidden /> Prev</button>
              <button type="button" className="btn btn-ink" disabled={index >= deck.length - 1} onClick={() => go(index + 1)}>Next <ArrowRight size={16} aria-hidden /></button>
            </div>
            <button type="button" className="btn-text-rule" aria-expanded={expanded === card.id} onClick={() => toggle(card.id)}>
              {expanded === card.id ? "Hide the full story" : "Read the full story"}
            </button>
            {expanded === card.id && <Details phrase={card} />}
          </div>
        )}

        {mode === "search" && (
          <>
            <div className="lookup-bar">
              <input type="search" className="input" value={search} onChange={e => { setSearch(e.target.value); setExpanded(null); }}
                placeholder="Search: sian, food, NS" aria-label="Search phrases, meanings or situations" />
              {topic}
            </div>
            <p role="status" className="lookup-count">
              {found.length === singlishPhrases.length ? `All ${phrases(found.length)}` : `${phrases(found.length)} found${q ? ` for "${search.trim()}"` : ""}`}
            </p>
            {found.length === 0 ? (
              <EmptyState image="birdcage" title="No phrases found">Try a different search or another topic.</EmptyState>
            ) : (
              <ul className="ledger">
                {found.map(p => (
                  <li key={p.id}>
                    <button type="button" className="ledger-row phrase-row" aria-expanded={expanded === p.id} onClick={() => toggle(p.id)}>
                      <span className="phrase-word"><span className="romanized">{p.phrase}</span> <span lang="zh">{p.chinese}</span></span>
                      <span className="ledger-main">{p.meaning}</span>
                      <Dialect phrase={p} />
                      <ChevronDown size={18} aria-hidden />
                    </button>
                    {expanded === p.id && <Details phrase={p} />}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        <p className="page-aside">Know a phrase we&apos;re missing? Singlish phrases with dialect roots are added by the community too. <Link href="/contribute">Add a phrase →</Link></p>
      </div>

      <div className="lacquer-band on-lacquer flush-footer">
        <div className="lacquer-band-inner">
          <h2>Singlish is dialect in disguise</h2>
          <p>
            From &quot;bojio&quot; to &quot;jialat&quot;, the phrases that make Singlish uniquely ours are rooted in Hokkien, Cantonese, Teochew, Hakka and Hainanese. Every time you say &quot;walao&quot; or &quot;paiseh&quot;, you&apos;re speaking dialect, and keeping it alive.
          </p>
        </div>
      </div>
    </div>
  );
}
