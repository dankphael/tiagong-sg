'use client';

import { Suspense, useState, useEffect, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { notFound } from "next/navigation";
import Image from "next/image";
import { useApp } from "@/components/AppProvider";
import { getLevel, getNextLevel, getLevelProgress } from "@/data/xpSystem";
import { dialects } from "@/data/staticData";
import { resolveLearnMode, hasLearnMode } from "@/lib/learnModes";
import { ContributeCallout } from "@/components/ui";
import DialectSwitcher from "@/components/DialectSwitcher";
import Flashcards from "@/components/games/Flashcards";
import StoryQuiz from "@/components/games/StoryQuiz";
import FillInBlank from "@/components/games/FillInBlank";
import SpeedRound from "@/components/games/SpeedRound";
import DailyChallenge from "@/components/games/DailyChallenge";
import ReverseCards from "@/components/games/ReverseCards";
import Review from "@/components/games/Review";
import { ArrowLeft, Flame } from "lucide-react";

const ALL_MODES = [
  { mode: "flashcards", label: "Flashcards" },
  { mode: "situational-quiz", label: "Story Quiz" },
  { mode: "completing-sentence", label: "Fill in Blank" },
  { mode: "speed-round", label: "Speed Round" },
  { mode: "daily-challenge", label: "Daily" },
  { mode: "reverse-cards", label: "Reverse" },
  { mode: "review", label: "Review" },
];

function LearnDialectContent() {
  const params = useParams();
  const router = useRouter();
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
    const bar = barRef.current, on = bar?.querySelector('[aria-pressed="true"]');
    if (on) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - 16;
  }, [lessonMode]);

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

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "16px 20px 32px" }}>

      <div className="learn-header learn-header--compact" style={{ "--seal-color": dialect.color }}>
        <Image src={`/images/emblem-${dialect.id}.webp`} alt="" width={48} height={48} className="learn-header-emblem" preload />
        <DialectSwitcher dialect={dialect} />
        <button className="btn-secondary learn-all" onClick={() => router.push("/learn")}>
          <ArrowLeft size={15} aria-hidden /> All dialects
        </button>
      </div>

      <div className="pill-strip mode-bar" role="group" aria-label="Choose a way to learn" ref={barRef} style={{ "--seal-color": dialect.color }}>
        {MODES.map(({ mode, label }) => (
          <button key={mode} type="button" className="strip-pill" aria-pressed={lessonMode === mode} onClick={() => pickMode(mode)}>{label}</button>
        ))}
      </div>

      {/* Every game mounts exclusively — switching modes unmounts the
          previous game, which resets all of its state for free. */}
      <section ref={gameRef} tabIndex={-1} className="game-area" aria-label={MODES.find(m => m.mode === lessonMode)?.label}>
      <h2 className="sr-only">{MODES.find(m => m.mode === lessonMode)?.label}</h2>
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

      <div style={{ marginTop: 24 }}>
        <ContributeCallout compact
          title="Heard it differently at home?"
          body={`Add your family's version of a ${dialect.name} word or phrase.`}
          href="/contribute" cta="Add your version →" />
      </div>

      {/* XP Bar */}
      <div style={{ marginTop: 24, background: "var(--folio)", borderRadius: "var(--radius-sharp)", padding: "16px 20px", border: "1px solid #EBE1CF" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: "1.25rem" }}>{getLevel(xp).icon}</span>
            <span style={{ fontWeight: 700, fontSize: "0.875rem", color: "#1B1511" }}>{getLevel(xp).name}</span>
            <span style={{ fontSize: "0.875rem", color: "#6E5B46" }}>• {xp} points</span>
          </div>
          <div style={{ fontSize: "0.875rem", color: "#6E5B46" }}>
            {getNextLevel(xp) ? `${getNextLevel(xp).minXP - xp} points to ${getNextLevel(xp).name}` : "Max Level!"}
          </div>
        </div>
        <div style={{ height: 8, background: "#EBE1CF", borderRadius: "var(--radius-sharp)" }}>
          <div style={{ width: `${getLevelProgress(xp)}%`, height: "100%", background: getLevel(xp).color, borderRadius: "var(--radius-sharp)", transition: "width 0.5s ease" }} />
        </div>
        {streak > 0 && (
          <div style={{ marginTop: 8, fontSize: "0.875rem", color: "#7A5718", fontWeight: 600 }}>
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
