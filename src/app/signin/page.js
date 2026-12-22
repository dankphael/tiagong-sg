'use client';

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import Image from "next/image";
import ConsentNote from "@/components/ConsentNote";
import { BookOpen, PenLine, Handshake } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import SignUpForm, { Bi, SignUpError } from "@/components/SignUpForm";
import { signUpError, SIGN_IN_LINE } from "@/lib/signUpCopy";
import { ageFromBirth, readAgeAnswer, ADULT_AGE } from "@/lib/age";
import { dialects } from "@/data/staticData";
import { AgeGatedSignIn } from "@/components/AgeGate";

const BENEFITS = [
  { icon: BookOpen, text: "Save your streak and points across devices" },
  { icon: PenLine, text: "Contribute words, examples, and recordings" },
  { icon: Handshake, text: "Learn alongside your family and other learners" },
];

// Only ever redirect within the site — an attacker-controlled ?next= must
// never be honored as an open redirect.
function safeNext(raw) {
  if (!raw || typeof raw !== "string") return null;
  // Browsers read "/\x" as "//x", another site, so check where it really goes.
  try {
    const url = new URL(raw, "https://site.invalid");
    if (!raw.startsWith("/") || url.origin !== "https://site.invalid") return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const dialectParam = dialects.find(d => d.id === searchParams.get("dialect"));
  const {
    currentUser, pendingGoogle, setPendingGoogle, handleGoogleSuccess, completeProfile,
    authError, setAuthError,
  } = useApp();

  const landing = useRef(null);
  useEffect(() => {
    if (currentUser) router.replace(landing.current || next || "/profile");
  }, [currentUser, next, router]);

  // Once signed in, the effect above goes to `landing`, replacing this page,
  // so Back doesn't come here again.
  function onGoogleSuccess(credentialResponse) {
    setAuthError(null);
    landing.current = next || "/";
    handleGoogleSuccess(credentialResponse).then(result => { if (!result?.signedIn) landing.current = null; });
  }

  // A new speaker with nowhere to return to starts at recording a word.
  function submitCompletion({ speaker, ...profile }) {
    landing.current = next || (speaker ? "/contribute?mode=record" : "/");
    return completeProfile(profile).then(ok => { if (!ok) landing.current = null; });
  }

  if (currentUser) return null;

  if (pendingGoogle) {
    const birth = readAgeAnswer();
    return (
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "32px 16px 48px" }} className="fade-up">
        <SignUpForm
          email={pendingGoogle.googleData?.email}
          initial={{
            firstName: pendingGoogle.googleData?.firstName || "",
            lastName: pendingGoogle.googleData?.lastName || "",
            languageInterest: dialectParam?.name || "",
          }}
          adult={ageFromBirth(birth?.birthYear, birth?.birthMonth) >= ADULT_AGE}
          authError={authError}
          onSubmit={submitCompletion}
          onSignInAgain={() => { setAuthError(null); setPendingGoogle(null); }}
        />
      </div>
    );
  }

  return (
    <div className="signin-wrap fade-up">
      <div className="signin-art" aria-hidden="true">
        <Image src="/images/page-signin.webp" alt="" fill sizes="(max-width: 768px) 100vw, 480px" />
      </div>
      <div className="card signin-card" style={{ padding: 36, textAlign: "center" }}>
        <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "1.75rem", fontWeight: 600, color: "#1B1511", marginBottom: 8 }}>Sign in to tiagongSG</h1>
        <p style={{ color: "#6E5B46", fontSize: "0.9375rem", marginBottom: 24 }}>
          <Bi t={SIGN_IN_LINE} />
        </p>

        <div style={{ textAlign: "left", marginBottom: 28, display: "flex", flexDirection: "column", gap: 10 }}>
          {BENEFITS.map(({ icon: Icon, text }, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "0.875rem", color: "#5E4F3E" }}>
              <Icon size={16} color="#A3271F" style={{ flexShrink: 0 }} /> {text}
            </div>
          ))}
        </div>

        {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? (
          <AgeGatedSignIn>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <GoogleLogin
                onSuccess={onGoogleSuccess}
                onError={() => setAuthError("Google sign-in failed")}
                text="signin_with"
              />
            </div>
          </AgeGatedSignIn>
        ) : (
          <div style={{ padding: 12, background: "#F5F0EA", borderRadius: 10, color: "#5E4F3E", fontSize: "0.875rem" }}>
            Sign-in is temporarily unavailable — please check back soon.
          </div>
        )}

        <ConsentNote kind="full" style={{ marginTop: 20 }} />

        {authError && <SignUpError error={signUpError(authError)} />}
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "60vh" }} />}>
      <SignInContent />
    </Suspense>
  );
}
