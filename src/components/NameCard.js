'use client';

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { useCreditName } from "@/lib/useCreditName";
import { Bi, SignUpError } from "@/components/SignUpForm";
import { SIGN_UP, FIELD_ERRORS } from "@/lib/signUpCopy";
import { NAME_NOTE, nameNoteSeen, markNameNoteSeen } from "@/lib/nameNote";

// Not over a recording, a sign-in or a form that asks about the name itself.
const QUIET = ["/profile", "/signin", "/welcome", "/record", "/contribute", "/r", "/check", "/custodian"];

// Members who joined before December 2026 had their Google name split at the
// first space, so "Tan Ah Hock" may show as "Tan". We can't tell which are
// wrong, so each member is asked once, on whichever page they land, and can
// change it right there. We never change a name for them.
export default function NameCard() {
  const { currentUser, setCurrentUser, showToast } = useApp();
  const pathname = usePathname();
  const [closedFor, setClosedFor] = useState(null);
  const id = currentUser?.id;
  const quiet = QUIET.some(p => pathname === p || pathname.startsWith(`${p}/`));
  // No birth year: the age question is on the screen, so wait for it.
  const ask = !!id && !quiet && !!currentUser.birthYear && !!currentUser.firstName && closedFor !== id && !nameNoteSeen(id);
  const [credit] = useCreditName(ask ? id : null);
  const [form, setForm] = useState(null); // null: just asking
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Only when the first name is what others see (not a nickname or no name).
  if (!ask || !credit.ok || credit.mode !== "first") return null;

  function close() {
    markNameNoteSeen(id);
    setClosedFor(id);
    setForm(null);
  }

  async function save(e) {
    e.preventDefault();
    if (saving) return;
    if (!form.firstName.trim()) { setError(FIELD_ERRORS.firstName); return; }
    setSaving(true); setError(null);
    try {
      const res = await fetch("/api/users/name", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      const { firstName, lastName } = await res.json();
      setCurrentUser(u => (u ? { ...u, firstName, lastName } : u));
      showToast(NAME_NOTE.saved, "success");
      close();
    } catch {
      setError(NAME_NOTE.failed);
    } finally {
      setSaving(false);
    }
  }

  return (
    <aside className="app-card name-card" aria-label={`${NAME_NOTE.now.zh} ${NAME_NOTE.now.en}`}>
      {!form && <p><Bi t={NAME_NOTE.now} /><strong className="name-card-name">{currentUser.firstName}</strong></p>}
      {form ? (
        <form onSubmit={save} noValidate>
          <label htmlFor="name-card-first" className="signup-label"><Bi t={NAME_NOTE.first} /></label>
          <input id="name-card-first" className="input" type="text" maxLength={100} autoFocus autoComplete="given-name" value={form.firstName}
            onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} aria-invalid={error === FIELD_ERRORS.firstName || undefined} />
          <label htmlFor="name-card-last" className="signup-label"><Bi t={SIGN_UP.lastName} /></label>
          <input id="name-card-last" className="input" type="text" maxLength={100} autoComplete="family-name" value={form.lastName}
            onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} />
          {error && <SignUpError error={error} />}
          <div className="app-card-actions">
            <button type="submit" className="btn-primary" disabled={saving}><Bi t={saving ? SIGN_UP.saving : NAME_NOTE.save} /></button>
          </div>
        </form>
      ) : (
        <div className="app-card-actions">
          <button type="button" className="btn-secondary" onClick={() => setForm({ firstName: currentUser.firstName || "", lastName: currentUser.lastName || "" })}><Bi t={NAME_NOTE.change} /></button>
          <button type="button" className="btn-primary" onClick={close}><Bi t={NAME_NOTE.right} /></button>
        </div>
      )}
    </aside>
  );
}
