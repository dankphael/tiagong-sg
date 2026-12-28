'use client';

import { useRef, useState } from "react";
import { Mars, Venus } from "lucide-react";
import NamePreview from "@/components/NamePreview";
import DialectSeal from "@/components/DialectSeal";
import { dialects } from "@/data/staticData";
import { SIGN_UP, SPEAKS_CHOICES, FIELD_ERRORS, signUpError, roleFor } from "@/lib/signUpCopy";

// One line in Chinese, then English (wording: lib/signUpCopy.js).
export function Bi({ t }) {
  return <><span lang="zh-Hans" className="signup-zh">{t.zh}</span><span className="signup-en">{t.en}</span></>;
}

export function SignUpError({ error, id, children }) {
  return <div id={id} role="alert" className="signup-error"><Bi t={error} />{children}</div>;
}

// The one step after a first Google sign-in, for people who speak a dialect
// as much as for learners. Nothing is chosen for them.
// `adult`: 18 or over by the age question; only they can offer to teach.
export default function SignUpForm({ email, initial, adult, authError, onSubmit, onSignInAgain }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", languageInterest: "", gender: "", speaks: "", teach: false, ...initial });
  const [missing, setMissing] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);

  function set(field, value, errorKey) {
    setForm(f => ({ ...f, [field]: value }));
    if (value) setMissing(m => m.filter(k => k !== errorKey));
  }

  function submit(e) {
    e.preventDefault();
    if (submitting) return;
    const wrong = [
      !form.firstName.trim() && "firstName",
      !form.languageInterest && "dialect",
      !form.speaks && "role",
    ].filter(Boolean);
    setMissing(wrong);
    if (wrong.length > 0) {
      // Go to the first thing to fix; it can be off the screen.
      formRef.current.querySelector(`[data-field="${wrong[0]}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    onSubmit({
      firstName: form.firstName.trim(), lastName: form.lastName.trim(),
      languageInterest: form.languageInterest, gender: form.gender,
      role: roleFor(form.speaks, adult && form.teach),
      speaker: form.speaks !== "learn",
    })
      .finally(() => setSubmitting(false));
  }

  const err = key => missing.includes(key) && <SignUpError id={`signup-${key}-error`} error={FIELD_ERRORS[key]} />;
  const describe = (key, hint) => [hint, missing.includes(key) && `signup-${key}-error`].filter(Boolean).join(" ") || undefined;
  const failed = authError && signUpError(authError, { onForm: true });

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="card signup-form">
      <h1 className="signup-title"><Bi t={SIGN_UP.title} /></h1>
      <p className="signup-intro">
        <span lang="zh-Hans" className="signup-zh">{SIGN_UP.signedInAs.zh[0]}<strong>{email}</strong>{SIGN_UP.signedInAs.zh[1]}</span>
        <span className="signup-en">{SIGN_UP.signedInAs.en[0]}<strong>{email}</strong>{SIGN_UP.signedInAs.en[1]}</span>
      </p>

      <div className="signup-field">
        <label htmlFor="signin-first-name" className="signup-label"><Bi t={SIGN_UP.firstName} /></label>
        <input id="signin-first-name" data-field="firstName" className="input" type="text" value={form.firstName}
          onChange={e => set("firstName", e.target.value, "firstName")} placeholder="e.g. Ah Hock" autoComplete="given-name"
          aria-invalid={missing.includes("firstName") || undefined} aria-describedby={describe("firstName", "signin-first-name-hint")} />
        <div id="signin-first-name-hint" className="signup-hint"><span lang="zh-Hans" className="signup-zh">别人会看到这个名字。如果不想让人看到您的姓氏，这里就不要写。</span>This is the name others see. Leave out your family name if you&apos;d rather not show it.</div>
        {err("firstName")}
      </div>
      <div className="signup-field">
        <label htmlFor="signin-last-name" className="signup-label"><Bi t={SIGN_UP.lastName} /></label>
        <input id="signin-last-name" className="input" type="text" value={form.lastName}
          onChange={e => set("lastName", e.target.value)} placeholder="e.g. Tan" autoComplete="family-name" aria-describedby="signup-name-preview" />
      </div>
      <div id="signup-name-preview"><NamePreview firstName={form.firstName} lastName={form.lastName} bilingual /></div>

      <fieldset className="signup-field" aria-describedby={describe("dialect", "signup-dialect-hint")}>
        <legend className="signup-label"><Bi t={SIGN_UP.dialect} /></legend>
        <div id="signup-dialect-hint" className="signup-hint"><Bi t={SIGN_UP.dialectHint} /></div>
        <div className="signup-choices signup-choices--two">
          {dialects.map((d, i) => (
            <button key={d.id} type="button" data-field={i === 0 ? "dialect" : undefined} aria-pressed={form.languageInterest === d.name}
              onClick={() => set("languageInterest", d.name, "dialect")} className="signup-choice signup-choice--row">
              <DialectSeal dialect={d} size={32} /><span><Bi t={{ zh: d.chinese, en: d.name }} /></span>
            </button>
          ))}
        </div>
        {err("dialect")}
      </fieldset>

      <fieldset className="signup-field" aria-describedby={describe("role")}>
        <legend className="signup-label"><Bi t={SIGN_UP.role} /></legend>
        <div className="signup-choices">
          {SPEAKS_CHOICES.map((c, i) => (
            <button key={c.value} type="button" data-field={i === 0 ? "role" : undefined} aria-pressed={form.speaks === c.value}
              onClick={() => { set("speaks", c.value, "role"); if (c.value === "learn") set("teach", false); }} className="signup-choice">
              <strong><Bi t={c} /></strong>
            </button>
          ))}
        </div>
        {err("role")}
        {adult && (form.speaks === "speak" || form.speaks === "both") && (
          <div className="signup-teach">
            <label>
              <input type="checkbox" checked={form.teach} onChange={e => set("teach", e.target.checked)} aria-describedby="signup-teach-hint" />
              <span><Bi t={SIGN_UP.teach} /></span>
            </label>
            <div id="signup-teach-hint" className="signup-hint"><Bi t={SIGN_UP.teachHint} /></div>
          </div>
        )}
      </fieldset>

      <fieldset className="signup-field">
        <legend className="signup-label"><Bi t={SIGN_UP.gender} /></legend>
        <div className="signup-choices signup-choices--two">
          {[["male", Mars], ["female", Venus]].map(([value, Icon]) => (
            <button key={value} type="button" aria-pressed={form.gender === value}
              onClick={() => set("gender", form.gender === value ? "" : value)} className="signup-choice signup-choice--row">
              <Icon size={22} aria-hidden /><span><Bi t={SIGN_UP[value]} /></span>
            </button>
          ))}
        </div>
      </fieldset>

      {failed && (
        <SignUpError error={failed}>
          {failed.again && <button type="button" className="btn-secondary signup-again" onClick={onSignInAgain}><Bi t={SIGN_UP.signInAgain} /></button>}
        </SignUpError>
      )}
      <button type="submit" className="btn-primary signup-submit" disabled={submitting}>
        <Bi t={submitting ? SIGN_UP.saving : SIGN_UP.submit} />
      </button>
    </form>
  );
}
