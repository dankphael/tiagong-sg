'use client';

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import Image from "next/image";
import ConsentNote from "@/components/ConsentNote";
import { Mars, Venus, BookOpen, PenLine, Handshake } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import NamePreview from "@/components/NamePreview";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";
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
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const dialectParam = dialects.find(d => d.id === searchParams.get("dialect"));
  const {
    currentUser, pendingGoogle, handleGoogleSuccess, completeProfile,
    authError, setAuthError,
  } = useApp();

  const [form, setForm] = useState({ firstName: "", lastName: "", languageInterest: dialectParam?.name || "", gender: "", role: "mentee" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser) router.replace(next || "/profile");
  }, [currentUser, next, router]);

  useEffect(() => {
    if (pendingGoogle) {
      setForm(f => ({
        ...f,
        firstName: pendingGoogle.googleData?.firstName || "",
        lastName: pendingGoogle.googleData?.lastName || "",
      }));
    }
  }, [pendingGoogle]);

  function onGoogleSuccess(credentialResponse) {
    setAuthError(null);
    handleGoogleSuccess(credentialResponse).then(result => {
      if (result?.signedIn) router.push(next || "/");
    });
  }

  function submitCompletion() {
    const errors = {};
    if (!form.firstName.trim()) errors.firstName = "Please enter the name people will see";
    if (!form.languageInterest) errors.languageInterest = "Pick a dialect you're learning";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    completeProfile({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      languageInterest: form.languageInterest,
      gender: form.gender,
      role: form.role,
    }).then(ok => {
      setSubmitting(false);
      if (ok) router.push(next || "/");
    });
  }

  if (currentUser) return null;

  if (pendingGoogle) {
    return (
      <div style={{ maxWidth: 460, margin: "0 auto", padding: "48px 24px" }} className="fade-up">
        <div className="card" style={{ padding: 32 }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.625rem", color: "#1B1511", marginBottom: 6 }}>Almost there</div>
          <p style={{ color: "#6E5B46", fontSize: "0.875rem", marginBottom: 24 }}>
            Signed in as <strong>{pendingGoogle.googleData?.email}</strong>. Just a few essentials to get started — you can fill in the rest of your profile any time.
          </p>

          <div className="form-grid-2" style={{ display: "grid", gap: 12, marginBottom: 16 }}>
            <div>
              <label htmlFor="signin-first-name" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 6 }}>Name people will see</label>
              <input id="signin-first-name" className="input" type="text" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} placeholder="e.g. Ah Hock" autoComplete="given-name" aria-describedby="signin-first-name-hint" />
              <div id="signin-first-name-hint" style={{ fontSize: "0.875rem", color: "#5E4F3E", marginTop: 4, lineHeight: 1.4 }}><span lang="zh-Hans" style={{ display: "block", fontFamily: "var(--font-chinese)" }}>别人会看到这个名字。如果不想让人看到您的姓氏，这里就不要写。</span>This is the name others see. Leave out your family name if you&apos;d rather not show it.</div>
              {fieldErrors.firstName && <div style={{ fontSize: "0.875rem", color: "#A3271F", marginTop: 4 }}>{fieldErrors.firstName}</div>}
            </div>
            <div>
              <label htmlFor="signin-last-name" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 6 }}>Last name</label>
              <input id="signin-last-name" className="input" type="text" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} placeholder="e.g. Tan" autoComplete="family-name" />
            </div>
          </div>
          <NamePreview firstName={form.firstName} lastName={form.lastName} />

          <div style={{ marginBottom: 16 }}>
            <div id="signin-dialect-label" style={{ fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>Which dialect are you learning?</div>
            <div role="group" aria-labelledby="signin-dialect-label" className="pill-toggle" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {dialects.map(d => (
                <button key={d.id} type="button" onClick={() => setForm(f => ({ ...f, languageInterest: d.name }))}
                  className={form.languageInterest === d.name ? "active" : ""}
                  style={{ padding: "8px 14px", borderRadius: 20, border: "2px solid " + (form.languageInterest === d.name ? d.color : "#E3D7C3"), background: form.languageInterest === d.name ? `${d.color}18` : "white", color: form.languageInterest === d.name ? d.color : "#5E4F3E", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  <DialectSeal dialect={d} size={20} /> {d.name}
                </button>
              ))}
            </div>
            {fieldErrors.languageInterest && <div style={{ fontSize: "0.875rem", color: "#A3271F", marginTop: 6 }}>{fieldErrors.languageInterest}</div>}
          </div>

          <div style={{ marginBottom: 16 }}>
            <div id="signin-gender-label" style={{ fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>Gender <span style={{ fontWeight: 400, color: "var(--color-text-muted)" }}>(optional, tap again to clear)</span></div>
            <div role="group" aria-labelledby="signin-gender-label" style={{ display: "flex", gap: 12 }}>
              {[["male", Mars, "Male"], ["female", Venus, "Female"]].map(([val, Icon, label]) => (
                <button key={val} type="button" aria-pressed={form.gender === val} onClick={() => setForm(f => ({ ...f, gender: f.gender === val ? "" : val }))}
                  style={{ flex: 1, padding: "14px 12px", borderRadius: 12, border: "2px solid " + (form.gender === val ? "#A3271F" : "#E3D7C3"), background: form.gender === val ? "#F8E9E4" : "white", cursor: "pointer", fontFamily: "inherit", textAlign: "center" }}>
                  <div style={{ fontSize: "1.375rem", marginBottom: 4, display: "flex", justifyContent: "center" }}><Icon size={20} /></div>
                  <div style={{ fontWeight: 700, fontSize: "0.875rem", color: form.gender === val ? "#A3271F" : "#1B1511" }}>{label}</div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <div id="signin-role-label" style={{ fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>I want to join as a</div>
            <div role="group" aria-labelledby="signin-role-label" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {[["mentee", "Learner"], ["mentor", "Sin Seh"], ["both", "Both"]].map(([val, label]) => (
                <button key={val} type="button" onClick={() => setForm(f => ({ ...f, role: val }))}
                  style={{ flex: 1, minWidth: 90, padding: "10px 12px", borderRadius: 10, border: "2px solid " + (form.role === val ? "#A3271F" : "#E3D7C3"), background: form.role === val ? "#F8E9E4" : "white", color: form.role === val ? "#A3271F" : "#5E4F3E", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button className="btn-primary" onClick={submitCompletion} disabled={submitting} style={{ width: "100%", opacity: submitting ? 0.7 : 1 }}>
            {submitting ? "Setting up…" : "Start learning"}
          </button>

          {authError && (
            <div style={{ marginTop: 16, padding: 12, background: "#F8E9E4", border: "1px solid #A3271F", borderRadius: 10, color: "#A3271F", fontSize: "0.875rem" }}>
              {authError}
            </div>
          )}
        </div>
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
          A language lost is a worldview lost.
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

        {authError && (
          <div style={{ marginTop: 16, padding: 12, background: "#F8E9E4", border: "1px solid #A3271F", borderRadius: 10, color: "#A3271F", fontSize: "0.875rem" }}>
            {authError}
          </div>
        )}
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
