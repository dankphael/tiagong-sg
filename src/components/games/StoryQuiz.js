'use client';

import { useState } from "react";
import { AnnotatedText, DraftBadge } from "@/components/ui";
import { ArrowRight, MessageCircle, Repeat } from "lucide-react";
import { checkedStoryQuizzes } from "@/data/storyQuizzesChecked";
import feedback from "@/data/storyQuizFeedback.json";
import { ResultsScreen } from "@/components/games/GameShared";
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
  if (quizzes.length === 0) return <div style={{ textAlign: "center", padding: "40px", color: "#6E5B46" }}>No quizzes available for this dialect yet.</div>;
  const quiz = quizzes[quizIndex];
  const totalScenes = quiz.cues.length;

  if (done) {
    return (
      <ResultsScreen
        title="Story Complete!"
        subtitle={quiz.title}
        score={score}
        total={totalScenes}
        dialectColor={dialect.color}
        actions={[
          {
            label: "Try Again", icon: <Repeat size={15} />, onClick: () => {
              setQuizIndex(0); setCueIndex(0); setSelectedAnswer(null); setShowResult(false); setScore(0); setDone(false);
            },
          },
          { label: "Try Fill in the blank", icon: <ArrowRight size={15} />, primary: true, onClick: () => onSwitchMode("completing-sentence") },
        ]}
      />
    );
  }

  const cue = { ...quiz.cues[cueIndex], dialogues: mixOptions(quiz.cues[cueIndex]) };
  return (
    <div>
      {/* Header: score + progress */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ fontSize: "0.875rem", color: "#5E4F3E" }}>
          <span style={{ fontWeight: 700, color: "#1B1511" }}>{quiz.title}</span> <DraftBadge />
        </div>
        <div style={{ background: `${dialect.color}18`, border: `1.5px solid ${dialect.color}40`, borderRadius: "var(--radius-sharp)", padding: "4px 14px", fontSize: "0.875rem", fontWeight: 700, color: dialect.color }}>
          {score} / {totalScenes} ✓
        </div>
      </div>

      {/* Scene progress dots */}
      <div style={{ display: "flex", gap: 5, marginBottom: 24, alignItems: "center" }}>
        {quiz.cues.map((_, i) => (
          <div key={i} style={{
            flex: i === cueIndex ? 3 : 1,
            height: 8, borderRadius: "var(--radius-sharp)",
            background: i < cueIndex ? dialect.color : i === cueIndex ? dialect.color : "#E3D7C3",
            opacity: i < cueIndex ? 0.45 : 1,
            transition: "all 0.35s ease"
          }} />
        ))}
      </div>

      {/* Scene badge + context */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: `${dialect.color}15`, border: `1.5px solid ${dialect.color}35`, borderRadius: "var(--radius-sharp)", padding: "4px 12px", marginBottom: 12 }}>
          <span style={{ fontSize: "0.875rem", fontWeight: 700, color: dialect.color, textTransform: "uppercase", letterSpacing: 1 }}>Scene {cueIndex + 1} of {totalScenes}</span>
        </div>
        <div style={{ background: "#F9F5EE", borderRadius: "var(--radius-sharp)", padding: "18px 64px 18px 20px", border: `2px solid ${dialect.color}25`, position: "relative" }}>
          <div style={{ position: "absolute", top: 10, right: 10, zIndex: 2 }}>
            <ReportButton dialectId={dialectId} card={{ phrase: cue.context, meaning: quiz.title, staticSource: "storyQuizzes" }} gameMode="story-quiz"
              style={{ background: `${dialect.color}15`, border: `1px solid ${dialect.color}40`, color: dialect.color }} />
          </div>
          <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 700, marginBottom: 8, letterSpacing: 0.5 }}><MessageCircle size={13} /> WHAT WOULD YOU SAY?</div>
          <div style={{ fontSize: "0.9375rem", color: "#1B1511", lineHeight: 1.6 }}>
            <AnnotatedText text={cue.context} dialectColor={dialect.color} />
          </div>
        </div>
      </div>

      {/* Answers: the English stays hidden until one is checked */}
      <div className="quiz-options">
        {cue.dialogues.map((dialogue, idx) => {
          const picked = selectedAnswer === idx;
          const state = showResult ? (dialogue.correct ? " right" : picked ? " wrong" : "") : picked ? " picked" : "";
          return (
            <div key={dialogue.phrase} className={`quiz-option${state}`} style={{ "--seal-color": dialect.color }}>
              <button type="button" className="quiz-pick romanized" aria-pressed={picked} disabled={showResult} onClick={() => setSelectedAnswer(idx)}>
                {dialogue.phrase}
                {showResult && dialogue.correct && <span aria-label="Right answer"> ✓</span>}
                {showResult && picked && !dialogue.correct && <span aria-label="Your answer, wrong"> ✗</span>}
              </button>
              <HearItButton dialect={dialectId} phrase={dialogue.phrase} label="Hear" hideDisclaimer className="btn-tts quiz-hear" />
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
        <button type="button" className="btn-primary btn-lg btn-wide" style={{ background: dialect.color }} onClick={() => {
          const correct = cue.dialogues[selectedAnswer]?.correct;
          if (correct) setScore(s => s + 1);
          setShowResult(true);
        }} disabled={selectedAnswer === null}>
          Check Answer
        </button>
      ) : (
        <button type="button" className="btn-primary btn-lg btn-wide" style={{ background: dialect.color }} onClick={() => {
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
          {cueIndex < quiz.cues.length - 1 ? <>Next Scene <ArrowRight size={15} /></> : quizIndex < quizzes.length - 1 ? <>Next Story <ArrowRight size={15} /></> : <>View Results <ArrowRight size={15} /></>}
        </button>
      )}
    </div>
  );
}
