'use client';

import { useState } from "react";
import { AnnotatedText, DraftBadge } from "@/components/ui";
import { ArrowRight } from "lucide-react";
import { checkedStoryQuizzes } from "@/data/storyQuizzesChecked";
import feedback from "@/data/storyQuizFeedback.json";
import { Meter, Question, ResultsScreen } from "@/components/games/GameShared";
import ReportButton from "@/components/games/ReportButton";
import HearItButton from "@/components/HearItButton";

// The data lists the right answer first in every scene. This puts the options
// in a mixed order that stays the same each time the scene is shown.
function mixOptions(cue) {
  const rank = (text) => { let h = 7; for (const ch of text) h = (h * 31 + ch.codePointAt(0)) % 1000003; return h; };
  return [...cue.dialogues].sort((a, b) => rank(cue.context + a.phrase) - rank(cue.context + b.phrase));
}

// What a phrase means, shown only after answering.
function Breakdown({ dialectId, dialogue }) {
  const more = feedback[dialectId]?.[dialogue.phrase];
  return (
    <div className="quiz-breakdown">
      <div><strong className="romanized">{dialogue.phrase}</strong> {more && <span className="quiz-hanzi">{more.chinese}</span>}</div>
      <div>&quot;{dialogue.meaning}&quot;</div>
      {more && <div>Word by word: {more.literal}</div>}
      {more?.note && <div>{more.note}</div>}
    </div>
  );
}

export default function StoryQuiz({ dialect, dialectId, onSwitchMode }) {
  const [quizIndex, setQuizIndex] = useState(0);
  const [cueIndex, setCueIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const quizzes = checkedStoryQuizzes[dialectId] || [];
  if (quizzes.length === 0) return <p className="game-empty">No quizzes available for this dialect yet.</p>;
  const quiz = quizzes[quizIndex];
  const totalScenes = quiz.cues.length;

  if (done) {
    return (
      <ResultsScreen
        title="Story Complete!"
        subtitle={quiz.title}
        score={score}
        total={totalScenes}
        actions={[
          {
            label: "Try Again", onClick: () => {
              setQuizIndex(0); setCueIndex(0); setSelectedAnswer(null); setShowResult(false); setScore(0); setDone(false);
            },
          },
          { label: "Try Fill in the blank", primary: true, onClick: () => onSwitchMode("completing-sentence") },
        ]}
      />
    );
  }

  const cue = { ...quiz.cues[cueIndex], dialogues: mixOptions(quiz.cues[cueIndex]) };
  return (
    <div>
      <Meter left={<>Scene {cueIndex + 1} of {totalScenes}</>} right={`${score} right`} value={cueIndex + 1} total={totalScenes} />

      <Question label="What would you say?" badge={<DraftBadge />}
        report={<ReportButton dialectId={dialectId} card={{ phrase: cue.context, meaning: quiz.title, staticSource: "storyQuizzes" }} gameMode="story-quiz" />}>
        <h3 className="quiz-story">{quiz.title}</h3>
        <p className="quiz-context"><AnnotatedText text={cue.context} dialectColor={dialect.color} /></p>
      </Question>

      {/* Answers: the English stays hidden until one is checked */}
      <div className="quiz-options">
        {cue.dialogues.map((dialogue, idx) => {
          const picked = selectedAnswer === idx;
          const state = showResult ? (dialogue.correct ? " right" : picked ? " wrong" : "") : picked ? " picked" : "";
          return (
            <div key={dialogue.phrase} className={`quiz-option${state}`}>
              <button type="button" className="quiz-pick romanized" aria-pressed={picked} disabled={showResult} onClick={() => setSelectedAnswer(idx)}>
                {dialogue.phrase}
                {showResult && dialogue.correct && <span aria-label="Right answer"> ✓</span>}
                {showResult && picked && !dialogue.correct && <span aria-label="Your answer, wrong"> ✗</span>}
              </button>
              <HearItButton dialect={dialectId} phrase={dialogue.phrase} label="Hear" hideDisclaimer className="quiz-hear" />
            </div>
          );
        })}
      </div>

      {showResult && (
        <div role="status" className={`quiz-feedback ${cue.dialogues[selectedAnswer]?.correct ? "right" : "wrong"}`}>
          <strong>{cue.dialogues[selectedAnswer]?.correct ? "Correct!" : `Not quite. "${cue.dialogues[selectedAnswer]?.meaning}" doesn't fit here.`}</strong>
          <Breakdown dialectId={dialectId} dialogue={cue.dialogues.find(d => d.correct)} />
          {!cue.dialogues[selectedAnswer]?.correct && <>
            <div className="quiz-yours">You picked:</div>
            <Breakdown dialectId={dialectId} dialogue={cue.dialogues[selectedAnswer]} />
          </>}
        </div>
      )}

      {/* Action button */}
      {!showResult ? (
        <button type="button" className="btn btn-ink btn-lg btn-wide" onClick={() => {
          const correct = cue.dialogues[selectedAnswer]?.correct;
          if (correct) setScore(s => s + 1);
          setShowResult(true);
        }} disabled={selectedAnswer === null}>
          Check Answer
        </button>
      ) : (
        <button type="button" className="btn btn-ink btn-lg btn-wide" onClick={() => {
          const isLastCue = cueIndex >= quiz.cues.length - 1;
          const isLastScenario = quizIndex >= quizzes.length - 1;
          if (!isLastCue) {
            setCueIndex(c => c + 1);
            setSelectedAnswer(null); setShowResult(false);
          } else if (!isLastScenario) {
            setQuizIndex(i => i + 1);
            setCueIndex(0); setSelectedAnswer(null); setShowResult(false);
          } else {
            setDone(true);
          }
        }}>
          {cueIndex < quiz.cues.length - 1 ? <>Next Scene <ArrowRight size={16} aria-hidden /></> : quizIndex < quizzes.length - 1 ? <>Next Story <ArrowRight size={16} aria-hidden /></> : <>View Results <ArrowRight size={16} aria-hidden /></>}
        </button>
      )}
    </div>
  );
}
