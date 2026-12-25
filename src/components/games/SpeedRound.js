'use client';

import { useState, useEffect } from "react";
import { useApp } from "@/components/AppProvider";
import { ArrowRight } from "lucide-react";
import { XP_REWARDS } from "@/data/xpSystem";
import { buildSpeedQuestions } from "@/lib/gameDecks";
import { Meter, Question, ResultsScreen, StartScreen } from "@/components/games/GameShared";
import ReportButton from "@/components/games/ReportButton";
import { UncheckedBadge, isUncheckedCard } from "@/components/ui";

export default function SpeedRound({ dialect, dialectId }) {
  const { apiWords, awardXp } = useApp();
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [active, setActive] = useState(false);

  function start() {
    setQuestions(buildSpeedQuestions(apiWords, dialectId));
    setQuestionIdx(0);
    setScore(0);
    setTimeLeft(60);
    setActive(true);
  }

  function exit() {
    setActive(false); setQuestions([]); setScore(0); setQuestionIdx(0); setTimeLeft(60);
  }

  // Stop the clock once every question has been answered, so the timer
  // doesn't keep ticking behind the results screen.
  useEffect(() => {
    if (active && questions.length > 0 && questionIdx >= questions.length) {
      setActive(false);
    }
  }, [questionIdx, questions.length, active]);

  // Timer
  useEffect(() => {
    if (!active || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setActive(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [active, timeLeft]);

  if (!active && questions.length === 0) {
    return (
      <StartScreen image="speed-round" action={<button type="button" className="btn btn-ink btn-lg" onClick={start}>Start speed round <ArrowRight size={16} aria-hidden /></button>}>
        <p>Answer as many questions as you can in 60 seconds. +{XP_REWARDS.speedRoundCorrect} points for each right answer.</p>
      </StartScreen>
    );
  }

  if (timeLeft <= 0 || questionIdx >= questions.length) {
    return (
      <ResultsScreen
        title="Time's Up!"
        score={score}
        total={questions.length}
        extraLine={`+${score * XP_REWARDS.speedRoundCorrect} points earned`}
        actions={[
          {
            label: "Try Again", primary: true, onClick: exit,
          },
        ]}
      />
    );
  }

  const q = questions[questionIdx];
  return (
    <div>
      <div className="speed-head">
        <Meter left={<>Question {questionIdx + 1} of {questions.length}</>} right={<>{score} right · <strong>{timeLeft}s</strong></>} value={timeLeft} total={60} urgent={timeLeft <= 10} />
        <button type="button" className="btn btn-rule" onClick={exit}>Exit</button>
      </div>

      <Question label={`What is this in ${dialect.name}?`} badge={isUncheckedCard(q) && <UncheckedBadge />}
        report={<ReportButton dialectId={dialectId} card={{ phrase: q.answerPhrase, chinese: q.chinese, meaning: q.english, romanisation: q.romanisation, staticSource: q.staticSource, wordId: q.wordId }} gameMode="speed-round" />}>
        <p className="quiz-big">{q.english}</p>
        {q.chinese && <p className="flashcard-hanzi">{q.chinese}</p>}
      </Question>

      <div className="answer-grid">
        {q.options.map((opt, idx) => (
          <button key={idx} type="button" className="answer romanized" onClick={() => {
            if (idx === q.correctIndex) {
              setScore(s => s + 1);
              awardXp('speedRoundCorrect', 'speed round');
            }
            setQuestionIdx(i => i + 1);
          }}>{opt}</button>
        ))}
      </div>
    </div>
  );
}
