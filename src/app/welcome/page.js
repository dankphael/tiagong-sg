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
import { Meter } from "@/components/games/GameShared";
import DialectSeal from "@/components/DialectSeal";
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

  const word = microCards[cardIndex];

  return (
    <div className="page-sheet welcome">
      <p className="stamp" aria-live="polite">Step {step + 1} of {STEPS.length}</p>

      {/* Step 1: pick a dialect */}
      {step === 0 && (
        <div className="welcome-split">
          <div className="welcome-art"><Image src="/images/onboard-learn.webp" alt="" fill sizes="(max-width: 767px) 100vw, 520px" preload /></div>
          <div>
            <h1>Pick a dialect to start</h1>
            <p>A language lost is a worldview lost. You can always explore the others later.</p>
            <ul className="ledger">
              {dialects.map(d => (
                <li key={d.id}>
                  <button type="button" className="ledger-row" onClick={() => pickDialect(d)}>
                    <DialectSeal dialect={d} size={40} />
                    <span className="ledger-main"><span className="ledger-title">{d.name} <span lang="zh" style={{ color: d.color }}>{d.chinese}</span></span></span>
                    <span className="ledger-go" aria-hidden>→</span>
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="btn-text-rule" onClick={skip}>Skip for now</button>
          </div>
        </div>
      )}

      {/* Step 2: three greetings */}
      {step === 1 && word && (
        <div className="welcome-lesson">
          <h1>{dialect.name} greetings</h1>
          <Meter value={cardIndex + 1} total={microCards.length} />
          <FlipCard flipped={flipped} onFlip={() => setFlipped(!flipped)}
            chop={{ name: dialect.chinese, n: cardIndex + 1, total: microCards.length }}
            front={<>
              <div className="flashcard-word romanized">{word.phrase}</div>
              <div className="flashcard-hanzi">{word.chinese}</div>
            </>}
            back={<>
              <div className="flashcard-meaning">{word.meaning}</div>
              <div className="flashcard-roman">{word.romanisation}</div>
            </>}
            audio={<HearItButton align="center" wordId={staticPhraseId(dialect.id, "greetings", word.phrase)}
              dialect={dialect.id} phrase={word.phrase} className="btn btn-rule" />} />
          <button type="button" className="btn btn-ink btn-lg btn-wide" onClick={onKnowCard}>
            {cardIndex < microCards.length - 1 ? "Next phrase" : "Finish"} <ArrowRight size={16} aria-hidden />
          </button>
        </div>
      )}

      {/* Step 3: a soft finish, with no need to sign up */}
      {step === 2 && (
        <div className="welcome-split">
          <div className="welcome-art welcome-art--paper">
            <Image src="/images/welcome-complete-voices.webp" alt="A Singaporean grandmother and grandchild smiling over kopi while recording a dialect greeting together" fill sizes="(max-width: 767px) 100vw, 520px" preload />
          </div>
          <div>
            <h1>+{earnedXp} points earned</h1>
            <p>Nice work! You&apos;re ready to keep going in {dialect?.name || "your dialect"}.</p>
            <button type="button" className="btn btn-ink btn-lg" onClick={goLearn}>Start learning {dialect?.name} <ArrowRight size={16} aria-hidden /></button>
            {FAMILY_WORD[dialectId] && (
              <div className="welcome-part">
                <h2>Record 1 greeting with your family</h2>
                <p>
                  Ask someone at home how they say &quot;thank you&quot;. {guestRecordingOn() ? "You don't need an account, but the speaker must be 18 or older."
                    : <>Sign in to record it, or <Link href={`/signin?next=${encodeURIComponent("/profile#family-link")}`} onClick={markIntroSeen}>make a family link</Link> so they can record without signing in.</>}
                </p>
                <Link href={`/record/${FAMILY_WORD[dialectId]}`} onClick={markIntroSeen} className="btn btn-rule"><Mic size={18} aria-hidden /> Record &quot;thank you&quot; →</Link>
              </div>
            )}
            <div className="welcome-part">
              <h2>Keep your progress</h2>
              <p>Want to save this progress across devices? Sign in. It&apos;s optional.</p>
              <AgeGatedSignIn>
                <GoogleLogin onSuccess={onSignIn} onError={() => setAuthError("Google sign-in failed")} text="signup_with" />
              </AgeGatedSignIn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
