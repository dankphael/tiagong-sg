'use client';

import { Suspense, useState, useEffect, useRef } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { notFound } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { getLevel, getNextLevel, getLevelProgress } from "@/data/xpSystem";
import { dialects } from "@/data/staticData";
import { resolveLearnMode, hasLearnMode } from "@/lib/learnModes";
import IndexPicker from "@/components/IndexPicker";
import DialectSwitcher from "@/components/DialectSwitcher";
import Flashcards from "@/components/games/Flashcards";
import StoryQuiz from "@/components/games/StoryQuiz";
import FillInBlank from "@/components/games/FillInBlank";
import SpeedRound from "@/components/games/SpeedRound";
import DailyChallenge from "@/components/games/DailyChallenge";
import ReverseCards from "@/components/games/ReverseCards";
import Review from "@/components/games/Review";

const ALL_MODES = [
  { mode: "flashcards", label: "Flashcards" },
  { mode: "situational-quiz", label: "Story Quiz" },
  { mode: "completing-sentence", label: "Fill in Blank" },
  { mode: "reverse-cards", label: "Reverse" },
  { mode: "speed-round", label: "Speed Round" },
  { mode: "daily-challenge", label: "Daily" },
  { mode: "review", label: "Review" },
];

function LearnDialectContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const dialectId = params.dialect;
  const dialect = dialects.find(d => d.id === dialectId);

  // Story Quiz only shows where there are checked stories (learnModes.js).
  const MODES = ALL_MODES.filter(m => hasLearnMode(m.mode, dialectId));

  const { xp, streak, setSelectedDialect, loadDictionary } = useApp();

  useEffect(() => {
    if (dialect) setSelectedDialect(dialect.id);
  }, [dialect, setSelectedDialect]);

  useEffect(() => { loadDictionary(); }, [loadDictionary]);

  const [lessonMode, setLessonMode] = useState("flashcards");
  const [selectedCategory, setSelectedCategory] = useState("greetings");
  // Which mode (if any) should auto-start itself from a deep link, e.g.
  // /learn/hokkien?mode=daily-challenge from the home dashboard's "Today's
  // Challenge" card. Read once — after that, switching modes normally
  // via the mode bar should never auto-start anything.
  const [autoStartMode, setAutoStartMode] = useState(null);

  // The bar sits right above the game. A switch from further down the page
  // (such as "Try Story Quiz") brings it back into view.
  const barRef = useRef(null);
  const gameRef = useRef(null);
  function pickMode(mode) {
    setLessonMode(mode);
    if (barRef.current?.getBoundingClientRect().top < 64) barRef.current.scrollIntoView({ behavior: "instant", block: "start" });
    gameRef.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    // Accepts the names used in links too (?mode=fill-in-blank and so on).
    // A mode this dialect does not have (Story Quiz) opens the default game.
    const mode = resolveLearnMode(searchParams.get('mode'));
    if (hasLearnMode(mode, dialectId)) {
      setLessonMode(mode);
      setAutoStartMode(mode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!dialect) {
    notFound();
  }

  const label = MODES.find(m => m.mode === lessonMode)?.label;
  const level = getLevel(xp), next = getNextLevel(xp);

  return (
    <div className="study-desk">
      <div className="desk-ribbon" ref={barRef}>
        <DialectSwitcher dialect={dialect} />
        <div className="tabs desk-modes" role="group" aria-label="Choose a way to learn">
          {MODES.map(m => (
            <button key={m.mode} type="button" aria-pressed={lessonMode === m.mode} onClick={() => pickMode(m.mode)}>{m.label}</button>
          ))}
        </div>
        <IndexPicker className="desk-mode" title="Ways to learn" value={lessonMode} onPick={pickMode} options={MODES.map(m => ({ id: m.mode, label: m.label }))}>
          Mode: <strong>{label}</strong>
        </IndexPicker>
      </div>

      {/* Every game mounts exclusively — switching modes unmounts the
          previous game, which resets all of its state for free. */}
      <section ref={gameRef} tabIndex={-1} className="game-area" aria-label={label}>
      <h2 className="sr-only">{label}</h2>
      {lessonMode === "flashcards" && (
        <Flashcards dialect={dialect} dialectId={dialectId} selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} onSwitchMode={pickMode} />
      )}
      {lessonMode === "situational-quiz" && hasLearnMode(lessonMode, dialectId) && (
        <StoryQuiz dialect={dialect} dialectId={dialectId} onSwitchMode={pickMode} />
      )}
      {lessonMode === "completing-sentence" && (
        <FillInBlank dialect={dialect} dialectId={dialectId} onSwitchMode={pickMode} />
      )}
      {lessonMode === "speed-round" && (
        <SpeedRound dialect={dialect} dialectId={dialectId} />
      )}
      {lessonMode === "daily-challenge" && (
        <DailyChallenge dialect={dialect} dialectId={dialectId} autoStart={autoStartMode === "daily-challenge"} />
      )}
      {lessonMode === "reverse-cards" && (
        <ReverseCards dialect={dialect} dialectId={dialectId} selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} autoStart={autoStartMode === "reverse-cards"} onSwitchMode={pickMode} />
      )}
      {lessonMode === "review" && (
        <Review dialect={dialect} dialectId={dialectId} autoStart={autoStartMode === "review"} onSwitchMode={pickMode} />
      )}
      </section>

      <div className="desk-foot">
        <div className="desk-level">
          <div><strong>{level.name}</strong> · {xp} points{streak > 0 ? ` · ${streak} day streak` : ""}</div>
          <div>{next ? `${next.minXP - xp} points to ${next.name}` : "Top level reached"}</div>
          <div className="progress"><div className="progress-fill" style={{ width: `${getLevelProgress(xp)}%` }} /></div>
        </div>
        <p>Heard it differently at home? Add your family&apos;s version of a {dialect.name} word or phrase. <Link href="/contribute">Add your version →</Link></p>
      </div>
    </div>
  );
}

export default function LearnDialectPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
      <LearnDialectContent />
    </Suspense>
  );
}
