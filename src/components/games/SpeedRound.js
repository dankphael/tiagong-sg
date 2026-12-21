'use client';

import { useState, useEffect } from "react";
import { useApp } from "@/components/AppProvider";
import { Zap, ArrowRight, Repeat } from "lucide-react";
import { XP_REWARDS } from "@/data/xpSystem";
import { buildSpeedQuestions } from "@/lib/gameDecks";
import { ResultsScreen } from "@/components/games/GameShared";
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
      <div style={{ textAlign: "center", padding: "60px 24px" }}>
        <div style={{ marginBottom: 16, display: "flex", justifyContent: "center" }}><Zap size={56} /></div>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", color: "#1B1511", marginBottom: 12 }}>Speed round</h2>
        <p style={{ color: "#5E4F3E", fontSize: "0.9375rem", marginBottom: 32, maxWidth: 400, margin: "0 auto 32px" }}>
          Answer as many questions as you can in 60 seconds! +10 points for each right answer, +15 for a fast one.
        </p>
        <button className="btn-hover" onClick={start}
          style={{ padding: "14px 36px", background: dialect.color, color: "white", border: "none", borderRadius: 12, fontSize: "1rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          Start speed round <ArrowRight size={15} />
        </button>
      </div>
    );
  }

  if (timeLeft <= 0 || questionIdx >= questions.length) {
    return (
      <ResultsScreen
        title="Time's Up!"
        score={score}
        total={questions.length}
        dialectColor={dialect.color}
        extraLine={`+${score * XP_REWARDS.speedRoundCorrect} XP earned!`}
        actions={[
          {
            label: "Try Again", icon: <Repeat size={15} />, primary: true, onClick: () => {
              setActive(false); setQuestions([]); setScore(0); setQuestionIdx(0); setTimeLeft(60);
            },
          },
        ]}
      />
    );
  }

  const q = questions[questionIdx];
  return (
    <div>
      {/* Timer bar */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.875rem", color: "#5E4F3E" }}>
          <span>Question {questionIdx + 1} of {questions.length}</span>
          <span style={{ color: timeLeft <= 10 ? "#A3271F" : dialect.color, fontWeight: 700, fontSize: "1rem" }}>{timeLeft}s</span>
        </div>
        <div style={{ height: 8, background: "#E3D7C3", borderRadius: 4 }}>
          <div style={{ width: `${(timeLeft / 60) * 100}%`, height: "100%", background: timeLeft <= 10 ? "#A3271F" : dialect.color, borderRadius: 4, transition: "width 1s linear" }} />
        </div>
      </div>

      {/* Score */}
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <span style={{ background: `${dialect.color}18`, border: `1.5px solid ${dialect.color}40`, borderRadius: 20, padding: "6px 16px", fontSize: "0.875rem", fontWeight: 700, color: dialect.color }}>
          Score: {score}
        </span>
      </div>

      {/* Question */}
      <div style={{ background: `linear-gradient(135deg, ${dialect.color}, ${dialect.accent})`, borderRadius: 20, padding: "30px 28px", textAlign: "center", marginBottom: 24, position: "relative" }}>
        <div style={{ position: "absolute", top: 12, right: 12, zIndex: 2 }}>
          <ReportButton dialectId={dialectId} card={{ phrase: q.answerPhrase, chinese: q.chinese, meaning: q.english, romanisation: q.romanisation, staticSource: q.staticSource, wordId: q.wordId }} gameMode="speed-round" />
        </div>
        {isUncheckedCard(q) && (
          <div style={{ position: "absolute", top: 14, left: 14, zIndex: 2 }}><UncheckedBadge /></div>
        )}
        <div style={{ fontSize: "0.8125rem", letterSpacing: 3, color: "rgba(255,255,255,0.55)", marginBottom: 16, textTransform: "uppercase" }}>What is this in {dialect.name}?</div>
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", fontWeight: 700, color: "white" }}>{q.english}</div>
        {q.chinese && <div style={{ fontFamily: "var(--font-chinese)", fontSize: "1.25rem", color: "rgba(255,255,255,0.7)", marginTop: 8 }}>{q.chinese}</div>}
        {(q.ipa || q.pos) && (
          <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 10 }}>
            {q.ipa && <span style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.6)", fontStyle: "italic" }}>{q.ipa}</span>}
            {q.pos && <span style={{ fontSize: "0.8125rem", background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)", padding: "2px 8px", borderRadius: 8 }}>{q.pos}</span>}
          </div>
        )}
      </div>

      {/* Options */}
      <div className="answer-grid" style={{ display: "grid", gap: 10 }}>
        {q.options.map((opt, idx) => (
          <button key={idx} className="btn-hover" onClick={() => {
            const correct = idx === q.correctIndex;
            if (correct) {
              setScore(s => s + 1);
              awardXp('speedRoundCorrect', 'speed round');
            }
            setQuestionIdx(i => i + 1);
          }}
            style={{ padding: "14px 16px", background: "white", border: `2px solid #E3D7C3`, borderRadius: 12, fontSize: "0.875rem", cursor: "pointer", color: "#1B1511", fontFamily: "inherit", textAlign: "left", transition: "all 0.2s" }}>
            <div className="romanized" style={{ fontWeight: 700 }}>{opt}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
