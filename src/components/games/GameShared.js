'use client';

import Image from "next/image";

// Topic names as learners read them. Dictionary tags and the static
// category list use ids like "emotions" or "interrogative"; these are the
// plain-English names shown on the topic tabs.
const TOPIC_LABELS = {
  emotions: "Feelings", interrogative: "Questions", daily_life: "Daily life",
  hawker: "Hawker", hawker_culture: "Hawker",
  person: "People",
};
export function topicLabel(id, fallback) {
  if (TOPIC_LABELS[id]) return TOPIC_LABELS[id];
  if (fallback) return fallback;
  const s = String(id).replace(/[_\s]+/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

// The topics a beginner sees first in the index.
export const MAIN_TOPICS = ["greetings", "family", "food", "numbers", "daily_life", "emotions", "time", "hawker"];

// Where you are in a deck or a quiz: two short facts over a thin ink line.
export function Meter({ left, right, value, total, urgent }) {
  return (
    <div className={`game-meter${urgent ? " is-urgent" : ""}`}>
      {(left || right) && <div className="game-meter-row"><span>{left}</span><span>{right}</span></div>}
      <div className="progress"><div className="progress-fill" style={{ width: `${total ? (value / total) * 100 : 0}%` }} /></div>
    </div>
  );
}

// A game before it starts: its picture, what to do, one button.
export function StartScreen({ image, children, action }) {
  return (
    <div className="game-start">
      <Image src={`/images/game-${image}.webp`} alt="" width={220} height={220} className="game-start-art" />
      <div>
        {children}
        {action}
      </div>
    </div>
  );
}

// The question of a quiz: straight on the page, between two rules.
export function Question({ label, badge, report, children }) {
  return (
    <div className="quiz-question">
      <span className="stamp">{label}</span> {badge}
      {report && <div className="quiz-report">{report}</div>}
      {children}
    </div>
  );
}

// "Still learning" and "Got it", the same two buttons in every card game.
export function MasteryPair({ onLearning, onKnown }) {
  return (
    <div className="game-pair">
      <button type="button" className="btn btn-rule" onClick={onLearning}>Still learning<kbd className="key-hint">1</kbd></button>
      <button type="button" className="btn btn-rule game-known" onClick={onKnown}>Got it ✓<kbd className="key-hint">2</kbd></button>
    </div>
  );
}

const gradeFor = pct => (pct >= 80 ? "Excellent!" : pct >= 60 ? "Good job!" : "Keep practising!");

// The end of every scored game (Story Quiz, Fill in Blank, Speed Round, Daily
// Challenge, Reverse Cards), so finishing one always looks the same.
export function ResultsScreen({ title, subtitle, score, total, extraLine, actions = [] }) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  return (
    <div className="game-result">
      <h3>{title}</h3>
      {subtitle && <p>{subtitle}</p>}
      <div className="game-score">{score}<span>/{total}</span></div>
      <p><strong>{gradeFor(pct)}</strong> {pct}% correct{extraLine ? ` · ${extraLine}` : ""}</p>
      <div className="game-result-actions">
        {actions.map(a => (
          <button key={a.label} type="button" className={`btn btn-lg ${a.primary ? "btn-ink" : "btn-rule"}`} onClick={a.onClick}>{a.label}</button>
        ))}
      </div>
    </div>
  );
}
