'use client';

import { useState, useEffect, useMemo } from "react";
import { useApp } from "@/components/AppProvider";
import { ArrowRight } from "lucide-react";
import { buildSentenceExercises } from "@/lib/gameDecks";
import { Meter, Question, ResultsScreen } from "@/components/games/GameShared";
import ReportButton from "@/components/games/ReportButton";
import HearItButton from "@/components/HearItButton";

export default function FillInBlank({ dialect, dialectId, onSwitchMode }) {
  const { apiWords, wordsLoading, wordsError } = useApp();
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  // Memoised on the dialect + dictionary size so it doesn't reshuffle each render.
  const exercises = useMemo(() => buildSentenceExercises(apiWords, dialectId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dialectId, apiWords.length]);

  // Keep the pointer in range if the exercise set changes.
  useEffect(() => {
    if (sentenceIndex > exercises.length - 1) { setSentenceIndex(0); setSelectedAnswer(null); setShowResult(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercises.length]);

  // Half the questions come from the dictionary, so wait for it: otherwise the
  // question on screen changes when it arrives.
  if (apiWords.length === 0 && (wordsLoading || !wordsError)) return <p role="status" className="game-empty">Loading the questions…</p>;
  if (exercises.length === 0) return <p className="game-empty">No exercises available yet.</p>;

  if (done) {
    return (
      <ResultsScreen
        title="All Done!"
        subtitle={`Fill in the Blank, ${dialect.name}`}
        score={score}
        total={exercises.length}
        actions={[
          {
            label: "Try Again", onClick: () => {
              setSentenceIndex(0); setSelectedAnswer(null); setShowResult(false); setScore(0); setDone(false);
            },
          },
          { label: "Back to Flashcards", primary: true, onClick: () => onSwitchMode("flashcards") },
        ]}
      />
    );
  }

  const exercise = exercises[sentenceIndex];
  const parts = exercise.sentence.split("___");
  const selectedWord = selectedAnswer !== null ? exercise.options[selectedAnswer] : null;

  return (
    <div>
      <Meter left={<>Question {sentenceIndex + 1} of {exercises.length}</>} right={`${score} right`} value={sentenceIndex + 1} total={exercises.length} />

      <Question label="Fill in the blank"
        report={<ReportButton dialectId={dialectId} card={{ phrase: exercise.sentence, meaning: exercise.meaning, staticSource: exercise.staticSource, wordId: exercise.wordId }} gameMode="fill-in-blank" />}>
        <p className="quiz-big">
          {parts.map((part, idx) => (
            <span key={idx}>
              {part}
              {idx < parts.length - 1 && <span className={`quiz-blank${showResult ? (selectedAnswer === exercise.correctIndex ? " right" : " wrong") : ""}`}>{selectedWord || "?"}</span>}
            </span>
          ))}
        </p>
        <HearItButton dialect={dialectId} phrase={exercise.sentence.replace('___', exercise.options[exercise.correctIndex] || '')} label="Hear full sentence"
          align="center" className="btn btn-rule" />
      </Question>

      <div className="answer-stack">
        {exercise.options.map((opt, idx) => {
          const isSelected = selectedAnswer === idx, isCorrect = idx === exercise.correctIndex;
          const state = showResult ? (isCorrect ? " right" : isSelected ? " wrong" : "") : isSelected ? " picked" : "";
          return (
            <button key={idx} type="button" className={`answer romanized${state}`} aria-pressed={isSelected} disabled={showResult} onClick={() => setSelectedAnswer(idx)}>
              {opt}{showResult && isCorrect && <span aria-label="Right answer"> ✓</span>}{showResult && isSelected && !isCorrect && <span aria-label="Your answer, wrong"> ✗</span>}
            </button>
          );
        })}
      </div>

      {showResult && (
        <div role="status" className={`quiz-feedback ${selectedAnswer === exercise.correctIndex ? "right" : "wrong"}`}>
          <strong>{selectedAnswer === exercise.correctIndex ? "Correct!" : <>Not quite. The answer is {exercise.options[exercise.correctIndex]}.</>}</strong>
          <div>&quot;{exercise.meaning}&quot;</div>
        </div>
      )}

      {/* Action button */}
      {!showResult ? (
        <button type="button" className="btn btn-ink btn-lg btn-wide" onClick={() => {
          const correct = selectedAnswer === exercise.correctIndex;
          if (correct) setScore(s => s + 1);
          setShowResult(true);
        }} disabled={selectedAnswer === null}>
          Check Answer
        </button>
      ) : (
        <button type="button" className="btn btn-ink btn-lg btn-wide" onClick={() => {
          if (sentenceIndex < exercises.length - 1) {
            setSentenceIndex(i => i + 1);
            setSelectedAnswer(null); setShowResult(false);
          } else {
            setDone(true);
          }
        }}>
          {sentenceIndex < exercises.length - 1 ? <>Next <ArrowRight size={16} aria-hidden /></> : <>View Results <ArrowRight size={16} aria-hidden /></>}
        </button>
      )}
    </div>
  );
}
