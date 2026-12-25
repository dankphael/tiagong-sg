'use client';

import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { ALIAS_MAX } from "@/lib/publicName";
import { nameNoteSeen, markNameNoteSeen } from "@/lib/nameNote";

// Profile: how your name shows next to your recordings, comments, the
// activity feed, leaderboards and Founding Contributors. Saves on its own,
// so it can be changed without editing the rest of the profile.
// It shows the name as it looks now; the choices open with Change. Until a
// member has answered once, "Looks right" shows too: the first/last split came from Google and can be wrong (for
// "Tan Ah Hock", the first name is "Tan"). We can't tell which are wrong, so
// we ask instead of guessing. The database can't tell "chose first name" from
// "never chose", so having seen the note is remembered on this device.
export default function PublicCreditName({ credit, onSaved, onChangeName }) {
  const { currentUser, showToast } = useApp();
  // What's picked but not saved yet; null means "as saved".
  const [draft, setDraft] = useState(null);
  const [open, setOpen] = useState(false); // the list of choices
  const { mode, alias } = draft || credit;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [noteSeen, setNoteSeen] = useState(() => nameNoteSeen(currentUser?.id));

  function hideNote() {
    markNameNoteSeen(currentUser?.id);
    setNoteSeen(true);
  }

  function save() {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    setSaving(true); setError(null);
    fetch("/api/users/credit-name", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ mode, alias }),
    })
      .then(r => r.json().then(d => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) { setError(d.error || "Couldn't save. Please try again."); return; }
        onSaved({ mode, alias, ok: true });
        setDraft(null); setOpen(false);
        hideNote();
        showToast("Saved. Your name is updated everywhere.", "success");
      })
      .catch(() => setError("Couldn't save. Please check your connection."))
      .finally(() => setSaving(false));
  }

  const fullName = `${currentUser?.firstName || ""} ${currentUser?.lastName || ""}`.trim() || "Your name";
  const shown = { first: currentUser?.firstName || "Your first name", full: fullName, alias: credit.alias, none: "A community member" };
  const options = [
    { id: "first", label: `My first name: ${currentUser?.firstName || "Your first name"}` },
    { id: "full", label: `Full name (only signed-in members see it): ${fullName}` },
    { id: "alias", label: "A nickname" },
    { id: "none", label: "No name (shows as “A community member”)" },
  ];

  return (
    <fieldset className="credit-name" disabled={!credit.ok || saving}>
      <legend className="credit-name-title">Your name on your recordings</legend>
      <p className="credit-name-help">
        This is the name people see next to your recordings, comments and on the leaderboards. Your credit stays; you can change this any time.
      </p>
      {!open && (
        <div className="name-note">
          <p>This is how your name shows: <strong>{credit.ok ? shown[credit.mode] : "…"}</strong></p>
          <div className="name-note-actions">
            <button type="button" className="btn btn-rule" onClick={() => setOpen(true)}>Change</button>
            {credit.ok && credit.mode === "first" && !noteSeen && <button type="button" className="btn-text-rule" onClick={hideNote}>Looks right</button>}
          </div>
        </div>
      )}
      {open && <>
      {options.map(o => (
        <label key={o.id} className="credit-name-option">
          <input type="radio" name="credit-name" autoFocus={credit.mode === o.id} value={o.id} checked={mode === o.id} onChange={() => setDraft({ mode: o.id, alias })} />
          <span>{o.label}</span>
        </label>
      ))}
      {mode === "full" && currentUser?.firstName && (
        <p className="credit-name-help">Anyone who isn&apos;t signed in sees only: <strong>{currentUser.firstName}</strong></p>
      )}
      {mode === "alias" && (
        <input className="input credit-name-alias" aria-label="Nickname" placeholder="e.g. Ah Hock from Bedok"
          value={alias} maxLength={ALIAS_MAX} onChange={e => setDraft({ mode, alias: e.target.value })} />
      )}
      {error && <p className="credit-name-error" role="alert">{error}</p>}
      <div className="name-note-actions">
        <button type="button" className="btn btn-ink" onClick={save}>{saving ? "Saving…" : "Save name choice"}</button>
        <button type="button" className="btn btn-rule" onClick={() => { setDraft(null); setError(null); setOpen(false); }}>Cancel</button>
      </div>
      {/* The first/last split came from Google and can be wrong. */}
      <button type="button" className="btn-text-rule" onClick={onChangeName}>Fix my first or last name</button>
      </>}
    </fieldset>
  );
}
