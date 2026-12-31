'use client';

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import Image from "next/image";
import VoiceRightsNote from "@/components/VoiceRightsNote";
import ConsentNote from "@/components/ConsentNote";
import { useApp } from "@/components/AppProvider";
import SignUpForm, { Bi, SignUpError } from "@/components/SignUpForm";
import { signUpError, SIGN_IN_LINE } from "@/lib/signUpCopy";
import { ageFromBirth, readAgeAnswer, ADULT_AGE } from "@/lib/age";
import { dialects } from "@/data/staticData";
import { safeNext } from "@/lib/safeNext";
import { AgeGatedSignIn } from "@/components/AgeGate";

const BENEFITS = [
  ["🔥", "Save your streak and points across devices"],
  ["🎙️", "Contribute words, examples, and real voice recordings"],
  ["👨‍👩‍👧", "Learn alongside your family and Sin Seh mentors"],
];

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
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "32px 16px 48px" }}>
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

  // Someone sent here from a word wants to get back to it: no picture or
  // benefits, so the first question is on the first screen.
  const fromWord = /^\/(record\/|word\/|dictionary\?(.*&)?word=)/.test(next || "");

  const panel = (
      <div className={`signin-panel${fromWord ? " signin-panel--short" : ""}`}>
        <div className="signin-head">
          <Image
            src="/logo/02-vertical-cropped.png"
            alt="tiagongSG"
            width={136}
            height={122}
            className="signin-brand-logo"
            priority
          />
          <h1>Sign in to tiagongSG</h1>
          {!fromWord && <p className="signin-lead"><Bi t={SIGN_IN_LINE} /></p>}
        </div>
        {!fromWord && (
          <ul className="signin-benefits">
            {BENEFITS.map(([icon, text]) => (
              <li key={text}><span aria-hidden="true">{icon}</span><span>{text}</span></li>
            ))}
          </ul>
        )}

        {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? (
          <div className="signin-google-wrap">
            <AgeGatedSignIn>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <GoogleLogin
                  onSuccess={onGoogleSuccess}
                  onError={() => setAuthError("Google sign-in failed")}
                  text="signin_with"
                  size="large"
                  width="360"
                />
              </div>
            </AgeGatedSignIn>
          </div>
        ) : (
          <p className="signin-lead">
            Sign-in is temporarily unavailable — please check back soon.
          </p>
        )}

        <VoiceRightsNote />

        <details className="signin-consent-drawer">
          <summary>
            <span><span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)" }}>录音之前，请先看一看</span> · Before you record</span>
          </summary>
          <ConsentNote kind="full" style={{ marginTop: 12 }} />
        </details>

        {authError && <SignUpError error={signUpError(authError)} />}
      </div>
  );
  if (fromWord) return panel;
  return (
    <div className="signin-split">
      <div className="signin-split-art" aria-hidden="true">
        <div><Image src="/images/page-signin.webp" alt="" fill sizes="(max-width: 767px) 100vw, 50vw" preload /></div>
      </div>
      <div className="signin-right">
        {panel}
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
