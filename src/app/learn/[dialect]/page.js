'use client';

import { Suspense, useState, useEffect, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { notFound } from "next/navigation";
import Image from "next/image";
import { useApp } from "@/components/AppProvider";
import { getLevel, getNextLevel, getLevelProgress } from "@/data/xpSystem";
import { dialects } from "@/data/staticData";
import { resolveLearnMode, LEARN_MODE_IDS, STORY_QUIZ_ENABLED } from "@/lib/learnModes";
import { ContributeCallout } from "@/components/ui";
import DialectSwitcher from "@/components/DialectSwitcher";
import Flashcards from "@/components/games/Flashcards";
import StoryQuiz from "@/components/games/StoryQuiz";
import FillInBlank from "@/components/games/FillInBlank";
import SpeedRound from "@/components/games/SpeedRound";
import DailyChallenge from "@/components/games/DailyChallenge";
import ReverseCards from "@/components/games/ReverseCards";
import Review from "@/components/games/Review";
import { ArrowLeft, ArrowUp, Flame } from "lucide-react";

const ALL_MODES = [
  { mode: "flashcards", art: "game-flashcards", label: "Flashcards", desc: "Tap to flip & learn" },
  { mode: "situational-quiz", art: "game-story-quiz", label: "Story Quiz", desc: "Real-life scenarios" },
  { mode: "completing-sentence", art: "game-fill-blank", label: "Fill in the blank", desc: "Complete sentences" },
  { mode: "speed-round", art: "game-speed-round", label: "Speed round", desc: "60 seconds" },
  { mode: "daily-challenge", art: "game-daily", label: "Daily Challenge", desc: "10 questions" },
  { mode: "reverse-cards", art: "game-reverse", label: "English to dialect", desc: "See English, pick the dialect" },
  { mode: "review", art: "game-review", label: "Review", desc: "Cards you don't know yet" },
];
// Modes switched off in src/lib/learnModes.js (Story Quiz, for now) drop out here.
const MODES = ALL_MODES.filter(m => LEARN_MODE_IDS.includes(m.mode));


function LearnDialectContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const dialectId = params.dialect;
  const dialect = dialects.find(d => d.id === dialectId);

  const { xp, streak, setSelectedDialect, loadDictionary, currentUser } = useApp();

  useEffect(() => {
    if (dialect) setSelectedDialect(dialect.id);
  }, [dialect, setSelectedDialect]);

  useEffect(() => { loadDictionary(); }, [loadDictionary]);

  const [lessonMode, setLessonMode] = useState("flashcards");
  const [selectedCategory, setSelectedCategory] = useState("greetings");
  // Which mode (if any) should auto-start itself from a deep link, e.g.
  // /learn/hokkien?mode=daily-challenge from the home dashboard's "Today's
  // Challenge" card. Read once — after that, switching modes normally
  // via the mode grid should never auto-start anything.
  const [autoStartMode, setAutoStartMode] = useState(null);

  // On a phone the game sits below the tile grid, a screen or more down,
  // so picking a tile used to look like nothing happened. Picking one now
  // brings its game into view (and focus, for keyboard/screen-reader users).
  const tilesRef = useRef(null);
  const gameRef = useRef(null);
  const [jumpToGame, setJumpToGame] = useState(0);
  useEffect(() => {
    if (!jumpToGame || !gameRef.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gameRef.current.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    gameRef.current.focus({ preventScroll: true });
  }, [jumpToGame]);
  function pickMode(mode) {
    setLessonMode(mode);
    setJumpToGame(n => n + 1);
  }
  function backToTiles() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    tilesRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  useEffect(() => {
    // Accepts the names used in links too (?mode=fill-in-blank and so on).
    // A switched-off mode resolves to null, so the default game opens.
    const mode = resolveLearnMode(searchParams.get('mode'));
    if (mode && MODES.some(m => m.mode === mode)) {
      setLessonMode(mode);
      setAutoStartMode(mode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!dialect) {
    notFound();
  }

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "32px 20px" }} className="fade-up">

      {/* Dialect header */}
      <h1 className="sr-only">Learn {dialect.name}</h1>
      <div className="learn-header" style={{ "--seal-color": dialect.color }}>
        <Image src={`/images/emblem-${dialect.id}.webp`} alt="" width={72} height={72} className="learn-header-emblem" preload />
        <DialectSwitcher dialect={dialect} />
        <button className="btn-secondary" onClick={() => router.push("/learn")} style={{ fontSize: "0.875rem", padding: "8px 16px", display: "inline-flex", alignItems: "center", gap: 6 }}>
          <ArrowLeft size={15} aria-hidden /> All dialects
        </button>
      </div>

      {/* A first step for signed-out beginners, who otherwise face seven
          games and thirty topics with no obvious place to start. */}
      {!currentUser && (
        <p className="learn-first-step">
          New to {dialect.name}?{" "}
          <button type="button" onClick={() => { setSelectedCategory("greetings"); pickMode("flashcards"); }}>
            Start with Greetings
          </button>
          : a few cards, about two minutes.
        </p>
      )}

      {/* Mode picker: one illustrated tile per game */}
      <div className="game-tiles" role="group" aria-label="Choose a way to learn" ref={tilesRef}>
        {MODES.map(({ mode, art, label, desc }) => (
          <button key={mode} type="button" aria-pressed={lessonMode === mode}
            className={`game-tile${lessonMode === mode ? " active" : ""}`}
            style={{ "--seal-color": dialect.color }}
            onClick={() => pickMode(mode)}>
            <Image src={`/images/${art}.webp`} alt="" width={88} height={88} className="game-tile-art" />
            <span className="game-tile-label">{label}</span>
            <span className="game-tile-desc">{desc}</span>
          </button>
        ))}
      </div>

      {/* Every game mounts exclusively — switching modes unmounts the
          previous game, which resets all of its state for free. */}
      <section ref={gameRef} tabIndex={-1} className="game-area" aria-label={MODES.find(m => m.mode === lessonMode)?.label}>
      <div className="game-area-head">
        <h2>{MODES.find(m => m.mode === lessonMode)?.label}</h2>
        <button type="button" className="game-area-back" onClick={backToTiles}>
          <ArrowUp size={16} aria-hidden /> Choose another game
        </button>
      </div>
      {lessonMode === "flashcards" && (
        <Flashcards dialect={dialect} dialectId={dialectId} selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} onSwitchMode={pickMode} />
      )}
      {STORY_QUIZ_ENABLED && lessonMode === "situational-quiz" && (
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
        <Review dialect={dialect} dialectId={dialectId} autoStart={autoStartMode === "review"} />
      )}
      </section>

      <div style={{ marginTop: 24 }}>
        <ContributeCallout compact
          title="Heard it differently at home?"
          body={`Add your family's version of a ${dialect.name} word or phrase.`}
          href="/contribute" cta="Add your version →" />
      </div>

      {/* XP Bar */}
      <div style={{ marginTop: 24, background: "white", borderRadius: 14, padding: "16px 20px", boxShadow: "0 2px 12px rgba(0,0,0,0.04)", border: "1px solid #EBE1CF" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: "1.25rem" }}>{getLevel(xp).icon}</span>
            <span style={{ fontWeight: 700, fontSize: "0.875rem", color: "#1B1511" }}>{getLevel(xp).name}</span>
            <span style={{ fontSize: "0.8125rem", color: "#6E5B46" }}>• {xp} points</span>
          </div>
          <div style={{ fontSize: "0.8125rem", color: "#6E5B46" }}>
            {getNextLevel(xp) ? `${getNextLevel(xp).minXP - xp} points to ${getNextLevel(xp).name}` : "Max Level!"}
          </div>
        </div>
        <div style={{ height: 8, background: "#EBE1CF", borderRadius: 4 }}>
          <div style={{ width: `${getLevelProgress(xp)}%`, height: "100%", background: getLevel(xp).color, borderRadius: 4, transition: "width 0.5s ease" }} />
        </div>
        {streak > 0 && (
          <div style={{ marginTop: 8, fontSize: "0.8125rem", color: "#7A5718", fontWeight: 600 }}>
            <Flame size={16} /> {streak} day streak
          </div>
        )}
      </div>
    </div>
  );
}

export default function LearnDialectPage() {
  return (
    <Suspense fallback={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }} />}>
      <LearnDialectContent />
    </Suspense>
  );
}
