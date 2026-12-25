'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import { AgeGatedSignIn } from "@/components/AgeGate";
import { ArrowRight, Mic } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { dialects, lessons } from "@/data/staticData";
import { staticPhraseId } from "@/lib/wordId";
import { guestRecordingOn } from "@/lib/guestRecording";
import HearItButton from "@/components/HearItButton";
import FlipCard from "@/components/games/FlipCard";
import Image from "next/image";

// "Thank you" in each dialect: the word the last step offers to record with
// family. Paths under /record/ (100-word list where there is one, else the
// dictionary entry kept by #143).
const FAMILY_WORD = {
  hokkien: "hokkien/thank-you",
  teochew: "teochew/thank-you",
  cantonese: "da33c4ff-4a57-4ff2-907d-01ad6fd1a72b",
  hakka: "3f520bd5-de3d-4628-a1c2-3e1b21e23000",
  hainanese: "536f5cc3-3e08-4393-802f-471eaa752d6b",
};

const STEPS = ["pick", "micro-lesson", "done"];

export default function WelcomePage() {
  const router = useRouter();
  const { awardXp, handleGoogleSuccess, setAuthError, setSelectedDialect, markIntroSeen } = useApp();

  const [step, setStep] = useState(0);
  const [dialectId, setDialectId] = useState(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);

  const dialect = dialects.find(d => d.id === dialectId);
  const microCards = dialect ? (lessons[dialect.id]?.greetings || []).slice(0, 3) : [];

  // Each step starts at the top, at once: on a phone, picking a dialect from
  // lower down the list left the first card half off the screen.
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [step]);

  function pickDialect(d) {
    setDialectId(d.id);
    setSelectedDialect(d.id);
    setStep(1);
  }

  function onKnowCard() {
    setEarnedXp(x => x + 10);
    // No toast: this screen counts the points itself ("+30 points earned" at
    // the end), and three toasts in a row covered the step dots.
    awardXp('greetingLearned', 'greeting learned', { toast: false });
    if (cardIndex < microCards.length - 1) {
      setFlipped(false);
      setTimeout(() => setCardIndex(i => i + 1), 150);
    } else {
      setTimeout(() => setStep(2), 400);
    }
  }

  function goLearn() {
    markIntroSeen();
    router.push(dialectId ? `/learn/${dialectId}` : '/learn');
  }

  function skip() {
    markIntroSeen();
    router.push('/');
  }

  async function onSignIn(credentialResponse) {
    const result = await handleGoogleSuccess(credentialResponse);
    markIntroSeen();
    if (result?.needsProfile) {
      const next = dialectId ? `/learn/${dialectId}` : '/';
      router.push(`/signin?next=${encodeURIComponent(next)}${dialectId ? `&dialect=${dialectId}` : ''}`);
    } else {
      router.push(dialectId ? `/learn/${dialectId}` : '/');
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "24px 20px 48px", minHeight: "70vh" }}>
      {/* Progress dots */}
      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 20 }}>
        {STEPS.map((s, i) => (
          <div key={s} style={{ width: 8, height: 8, borderRadius: "50%", background: i <= step ? "var(--color-primary)" : "var(--color-border)" }} />
        ))}
      </div>

      {/* Step 0: Pick a dialect */}
      {step === 0 && (
        <div>
          <div className="welcome-art welcome-art--short">
            <Image src="/images/onboard-learn.webp" alt="" fill sizes="(max-width: 640px) 100vw, 592px" preload />
          </div>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Welcome to tiagongSG</div>
            <h1 className="display-1" style={{ fontSize: "2.25rem", marginBottom: 12 }}>Pick a dialect to start</h1>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.9375rem" }}>
              A language lost is a worldview lost — you can always explore the others later.
            </p>
          </div>
          <div className="welcome-dialects">
            {dialects.map(d => (
              <button key={d.id} type="button" className="card card-hover welcome-dialect" onClick={() => pickDialect(d)}>
                <Image src={`/images/emblem-${d.id}.webp`} alt="" width={64} height={64} />
                <span>
                  <strong>{d.name}</strong> <span lang="zh" style={{ whiteSpace: "nowrap", display: "inline-block", color: d.color, fontFamily: "var(--font-chinese)" }}>{d.chinese}</span>
                  <span className="welcome-speakers">{d.speakers}</span>
                </span>
              </button>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: 24 }}>
            <button className="btn-ghost" onClick={skip}>Skip for now</button>
          </div>
        </div>
      )}

      {/* Step 1: Micro-lesson */}
      {step === 1 && dialect && microCards.length > 0 && (
        <div>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <h1 className="eyebrow" style={{ marginBottom: 6 }}>{dialect.name} · Greetings</h1>
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>Card {cardIndex + 1} of {microCards.length}</div>
          </div>
          <div className="progress" style={{ marginBottom: 24 }}>
            <div className="progress-fill" style={{ width: `${((cardIndex + 1) / microCards.length) * 100}%`, background: dialect.color }} />
          </div>
          <FlipCard flipped={flipped} onFlip={() => setFlipped(!flipped)}
            front={<>
              <div className="flashcard-hint">Tap to reveal meaning</div>
              <div className="flashcard-word romanized" style={{ color: dialect.color }}>{microCards[cardIndex]?.phrase}</div>
              <div className="flashcard-hanzi">{microCards[cardIndex]?.chinese}</div>
            </>}
            back={<>
              <div className="flashcard-meaning">{microCards[cardIndex]?.meaning}</div>
              <div className="flashcard-roman" style={{ color: dialect.color }}>{microCards[cardIndex]?.romanisation}</div>
            </>}
            audio={<HearItButton align="center" wordId={staticPhraseId(dialect.id, "greetings", microCards[cardIndex]?.phrase || "")}
              dialect={dialect.id} phrase={microCards[cardIndex]?.phrase} className="btn-tts flashcard-hear" />} />
          <button className="btn-primary btn-lg btn-wide" onClick={onKnowCard} style={{ marginTop: 16 }}>
            {cardIndex < microCards.length - 1 ? "Next phrase" : "Finish"} <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Step 2: You're in — soft finish, no sign-up gate */}
      {step === 2 && (
        <div style={{ textAlign: "center" }}>
          <div className="welcome-art">
            <Image src="/images/welcome-complete-voices.webp" alt="A Singaporean grandmother and grandchild smiling over kopi while recording a dialect greeting together" fill sizes="(max-width: 768px) 92vw, 520px" preload />
          </div>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Nice work!</div>
          <h1 className="display-1" style={{ fontSize: "2rem", marginBottom: 12 }}>+{earnedXp} points earned</h1>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9375rem", marginBottom: 28 }}>
            You&apos;re ready to keep going in {dialect?.name || "your dialect"}.
          </p>
          <button className="btn-primary" onClick={goLearn} style={{ width: "100%", marginBottom: 12 }}>
            Start learning {dialect?.name} <ArrowRight size={16} />
          </button>
          {FAMILY_WORD[dialectId] && (
            <Link href={`/record/${FAMILY_WORD[dialectId]}`} onClick={markIntroSeen} className="btn-secondary welcome-record">
              <Mic size={18} aria-hidden="true" /> Record 1 greeting with your family <span aria-hidden="true">→</span>
            </Link>
          )}
          <p style={{ color: "var(--color-text-secondary)", fontSize: "1rem", lineHeight: 1.55, margin: "10px 0 20px" }}>
            Ask someone at home how they say &quot;thank you&quot;. {guestRecordingOn() ? "You don't need an account, but the speaker must be 18 or older."
              : <>Sign in to record it, or <Link href={`/signin?next=${encodeURIComponent("/profile#family-link")}`} onClick={markIntroSeen} style={{ color: "#A3271F", fontWeight: 600 }}>make a family link</Link> so they can record without signing in.</>}
          </p>
          <div style={{ paddingTop: 20, borderTop: "1px solid var(--color-border)" }}>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", marginBottom: 14 }}>
              Want to save this progress across devices? Sign in — totally optional.
            </p>
            <AgeGatedSignIn>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <GoogleLogin
                  onSuccess={onSignIn}
                  onError={() => setAuthError("Google sign-in failed")}
                  text="signup_with"
                />
              </div>
            </AgeGatedSignIn>
          </div>
        </div>
      )}
    </div>
  );
}
