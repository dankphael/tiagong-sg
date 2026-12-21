'use client';

import { useState } from "react";
import { AnnotatedText, DialectTooltip, DraftBadge } from "@/components/ui";
import { ArrowRight, MessageCircle, Repeat } from "lucide-react";
import { checkedStoryQuizzes } from "@/data/storyQuizzesChecked";
import { ResultsScreen } from "@/components/games/GameShared";
import ReportButton from "@/components/games/ReportButton";
import HearItButton from "@/components/HearItButton";

// The data lists the right answer first in every scene. This puts the options
// in a mixed order that stays the same each time the scene is shown.
function mixOptions(cue) {
  const rank = (text) => { let h = 7; for (const ch of text) h = (h * 31 + ch.codePointAt(0)) % 1000003; return h; };
  return [...cue.dialogues].sort((a, b) => rank(cue.context + a.phrase) - rank(cue.context + b.phrase));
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
        <div style={{ background: `${dialect.color}18`, border: `1.5px solid ${dialect.color}40`, borderRadius: 20, padding: "4px 14px", fontSize: "0.875rem", fontWeight: 700, color: dialect.color }}>
          {score} / {totalScenes} ✓
        </div>
      </div>

      {/* Scene progress dots */}
      <div style={{ display: "flex", gap: 5, marginBottom: 24, alignItems: "center" }}>
        {quiz.cues.map((_, i) => (
          <div key={i} style={{
            flex: i === cueIndex ? 3 : 1,
            height: 8, borderRadius: 4,
            background: i < cueIndex ? dialect.color : i === cueIndex ? dialect.color : "#E3D7C3",
            opacity: i < cueIndex ? 0.45 : 1,
            transition: "all 0.35s ease"
          }} />
        ))}
      </div>

      {/* Scene badge + context */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: `${dialect.color}15`, border: `1.5px solid ${dialect.color}35`, borderRadius: 20, padding: "4px 12px", marginBottom: 12 }}>
          <span style={{ fontSize: "0.8125rem", fontWeight: 700, color: dialect.color, textTransform: "uppercase", letterSpacing: 1 }}>Scene {cueIndex + 1} of {totalScenes}</span>
        </div>
        <div style={{ background: "#F9F5EE", borderRadius: 14, padding: "18px 20px", border: `2px solid ${dialect.color}25`, position: "relative" }}>
          <div style={{ position: "absolute", top: 10, right: 10, zIndex: 2 }}>
            <ReportButton dialectId={dialectId} card={{ phrase: cue.context, meaning: quiz.title, staticSource: "storyQuizzes" }} gameMode="story-quiz"
              style={{ background: `${dialect.color}15`, border: `1px solid ${dialect.color}40`, color: dialect.color }} />
          </div>
          <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", fontWeight: 700, marginBottom: 8, letterSpacing: 0.5 }}><MessageCircle size={13} /> WHAT WOULD YOU SAY?</div>
          <div style={{ fontSize: "0.9375rem", color: "#1B1511", lineHeight: 1.6 }}>
            <AnnotatedText text={cue.context} dialectColor={dialect.color} />
          </div>
        </div>
      </div>

      {/* Result feedback banner */}
      {showResult && (
        <div style={{
          background: cue.dialogues[selectedAnswer]?.correct ? "#EAFAF1" : "#FDEDEC",
          border: `2px solid ${cue.dialogues[selectedAnswer]?.correct ? "#27AE60" : "#E74C3C"}`,
          borderRadius: 12, padding: "12px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10
        }}>
          <span style={{ fontSize: "1.375rem" }}>{cue.dialogues[selectedAnswer]?.correct ? "✅" : "❌"}</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.875rem", color: cue.dialogues[selectedAnswer]?.correct ? "#2F6B5A" : "#A3271F" }}>
              {cue.dialogues[selectedAnswer]?.correct ? "Correct!" : `Not quite. "${cue.dialogues[selectedAnswer]?.meaning}" doesn't fit here.`}
            </div>
            {!cue.dialogues[selectedAnswer]?.correct && (
              <div style={{ fontSize: "0.8125rem", color: "#5E4F3E", marginTop: 2 }}>
                Correct: <strong><DialectTooltip phrase={cue.dialogues.find(d => d.correct)?.phrase || ""} meaning={cue.dialogues.find(d => d.correct)?.meaning || ""} color={dialect.color} /></strong> — &quot;{cue.dialogues.find(d => d.correct)?.meaning}&quot;
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dialogue options */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
        {cue.dialogues.map((dialogue, idx) => {
          const isSelected = selectedAnswer === idx;
          const isCorrect = dialogue.correct;
          let bg = "white", border = "#E3D7C3", color = "#1B1511", shadow = "none";
          if (!showResult && isSelected) { border = dialect.color; bg = `${dialect.color}12`; shadow = `0 2px 8px ${dialect.color}30`; }
          if (showResult) {
            if (isCorrect) { bg = "#EAFAF1"; border = "#27AE60"; color = "#2F6B5A"; }
            else if (isSelected) { bg = "#FDEDEC"; border = "#E74C3C"; color = "#A3271F"; }
          }
          return (
            <button key={idx} className="btn-hover" onClick={() => !showResult && setSelectedAnswer(idx)}
              style={{ padding: "14px 16px", background: bg, border: `2px solid ${border}`, borderRadius: 12, fontSize: "0.875rem", cursor: showResult ? "default" : "pointer", color, fontFamily: "inherit", textAlign: "left", transition: "all 0.2s", boxShadow: shadow }}>
              <div style={{ fontWeight: 700, marginBottom: 3 }}>
                <DialectTooltip phrase={dialogue.phrase} meaning={dialogue.meaning} color={dialect.color} />
              </div>
              <div style={{ fontSize: "0.8125rem", opacity: 0.65 }}>&quot;{dialogue.meaning}&quot;</div>
              <span onClick={(e) => e.stopPropagation()} style={{ display: "inline-block", marginTop: 6 }}>
                <HearItButton dialect={dialectId} phrase={dialogue.phrase} label="Hear" compact as="span" hideDisclaimer
                  className="btn-tts"
                  style={{ minHeight: 44, padding: "4px 14px", background: `${dialect.color}10`, border: `1px solid ${dialect.color}30`, borderRadius: 12, color: dialect.color }} />
              </span>
              {showResult && isCorrect && <span style={{ float: "right", fontSize: "1.125rem", marginTop: -20 }}>✓</span>}
              {showResult && isSelected && !isCorrect && <span style={{ float: "right", fontSize: "1.125rem", marginTop: -20 }}>✗</span>}
            </button>
          );
        })}
      </div>

      {/* Action button */}
      {!showResult ? (
        <button className="btn-hover" onClick={() => {
          const correct = cue.dialogues[selectedAnswer]?.correct;
          if (correct) setScore(s => s + 1);
          setShowResult(true);
        }} disabled={selectedAnswer === null}
          style={{ width: "100%", padding: "14px", background: selectedAnswer !== null ? dialect.color : "#E3D7C3", color: selectedAnswer !== null ? "white" : "var(--color-text-muted)", border: "none", borderRadius: 12, fontSize: "0.9375rem", fontWeight: 600, cursor: selectedAnswer !== null ? "pointer" : "default", fontFamily: "inherit" }}>
          Check Answer
        </button>
      ) : (
        <button className="btn-hover" onClick={() => {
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
        }}
          style={{ width: "100%", padding: "14px", background: dialect.color, color: "white", border: "none", borderRadius: 12, fontSize: "0.9375rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          {cueIndex < quiz.cues.length - 1 ? <>Next Scene <ArrowRight size={15} /></> : quizIndex < quizzes.length - 1 ? <>Next Story <ArrowRight size={15} /></> : <>View Results <ArrowRight size={15} /></>}
        </button>
      )}
    </div>
  );
}
