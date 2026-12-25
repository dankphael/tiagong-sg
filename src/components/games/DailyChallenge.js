'use client';

import { useState, useEffect, useRef } from "react";
import { useApp } from "@/components/AppProvider";
import { ArrowRight } from "lucide-react";
import { XP_REWARDS } from "@/data/xpSystem";
import { buildDailyQuestions } from "@/lib/gameDecks";
import { Meter, Question, ResultsScreen, StartScreen } from "@/components/games/GameShared";
import ReportButton from "@/components/games/ReportButton";
import HearItButton from "@/components/HearItButton";

export default function DailyChallenge({ dialect, dialectId, autoStart }) {
  const { apiWords, awardXp, streak, xp, dailyCompleted, markDailyComplete } = useApp();
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  // Captured at run start so a "Try Again" run started after completion
  // doesn't retroactively lose/gain reward status mid-run.
  const [countsForReward, setCountsForReward] = useState(true);
  const autoStarted = useRef(false);

  function start() {
    setQuestions(buildDailyQuestions(apiWords, dialectId));
    setIndex(0);
    setScore(0);
    setDone(false);
    setSelectedAnswer(null);
    setShowResult(false);
    setCountsForReward(!dailyCompleted);
  }

  useEffect(() => {
    if (autoStart && !autoStarted.current) {
      autoStarted.current = true;
      start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  if (questions.length === 0 && !done) {
    return (
      <StartScreen image="daily" action={<button type="button" className="btn btn-ink btn-lg" onClick={start}>{dailyCompleted ? "Practice Again" : "Start Challenge"} <ArrowRight size={16} aria-hidden /></button>}>
        <p>
          {dailyCompleted
            ? "You've already completed today's challenge. Play again for practice: no points or streak this time."
            : `10 questions in ${dialect.name}. Test your knowledge and earn bonus points.`}
        </p>
        <p className="game-standing">{streak} day streak · {xp} points</p>
      </StartScreen>
    );
  }

  if (done) {
    return (
      <ResultsScreen
        title="Challenge Complete!"
        score={score}
        total={questions.length}
        extraLine={countsForReward ? `+${score * XP_REWARDS.correctAnswer + XP_REWARDS.dailyComplete} points earned` : "Practice run: no points or streak"}
        actions={[
          {
            label: "Try Again", primary: true, onClick: () => {
              setDone(false); setQuestions([]); setIndex(0); setScore(0);
            },
          },
        ]}
      />
    );
  }

  const q = questions[index];
  return (
    <div>
      <Meter left={<>Question {index + 1} of {questions.length}</>} right={`${score} right`} value={index + 1} total={questions.length} />

      <Question label="Translate"
        report={<ReportButton dialectId={dialectId} card={{ phrase: q.options[q.correctIndex], chinese: q.chinese, meaning: q.english, romanisation: q.romanisation, staticSource: q.staticSource, wordId: q.wordId }} gameMode="daily-challenge" />}>
        <p className="quiz-big">{q.english}</p>
        {q.chinese && <p className="flashcard-hanzi">{q.chinese}</p>}
        <HearItButton wordId={q.wordId} dialect={dialectId} phrase={q.options[q.correctIndex] || ''} label="Hear answer" align="center" className="btn btn-rule" />
      </Question>

      <div className="answer-grid">
        {q.options.map((opt, idx) => {
          const state = !showResult ? "" : idx === q.correctIndex ? " right" : selectedAnswer === idx ? " wrong" : "";
          return (
            <button key={idx} type="button" className={`answer romanized${state}`} disabled={showResult} onClick={() => {
              setSelectedAnswer(idx);
              setShowResult(true);
              if (idx === q.correctIndex) {
                setScore(s => s + 1);
                if (countsForReward) awardXp('correctAnswer', 'correct');
              }
            }}>
              {opt}{state === " right" && <span aria-label="Right answer"> ✓</span>}{state === " wrong" && <span aria-label="Your answer, wrong"> ✗</span>}
            </button>
          );
        })}
      </div>

      {/* Next button */}
      {showResult && (
        <button type="button" className="btn btn-ink btn-lg btn-wide" onClick={() => {
          if (index < questions.length - 1) {
            setIndex(i => i + 1);
            setSelectedAnswer(null);
            setShowResult(false);
          } else {
            if (countsForReward) {
              awardXp('dailyComplete', 'daily challenge complete');
              markDailyComplete();
            }
            setDone(true);
          }
        }}>
          {index < questions.length - 1 ? <>Next <ArrowRight size={16} aria-hidden /></> : <>View Results <ArrowRight size={16} aria-hidden /></>}
        </button>
      )}
    </div>
  );
}
