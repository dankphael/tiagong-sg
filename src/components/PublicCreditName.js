'use client';

import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { ALIAS_MAX } from "@/lib/publicName";
import { nameNoteSeen, markNameNoteSeen } from "@/lib/nameNote";

// Profile: how your name shows next to your recordings, comments, the
// activity feed, leaderboards and Founding Contributors. Saves on its own,
// so it can be changed without editing the rest of the profile.
// Until a member saves a choice or closes it, a note shows how their name
// looks now: the first/last split came from Google and can be wrong (for
// "Tan Ah Hock", the first name is "Tan"). We can't tell which are wrong, so
// we ask instead of guessing. The database can't tell "chose first name" from
// "never chose", so having seen the note is remembered on this device.
export default function PublicCreditName({ credit, onSaved, onChangeName }) {
  const { currentUser, showToast } = useApp();
  // What's picked but not saved yet; null means "as saved".
  const [draft, setDraft] = useState(null);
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
        setDraft(null);
        hideNote();
        showToast("Saved. Your name is updated everywhere.", "success");
      })
      .catch(() => setError("Couldn't save. Please check your connection."))
      .finally(() => setSaving(false));
  }

  const fullName = `${currentUser?.firstName || ""} ${currentUser?.lastName || ""}`.trim() || "Your name";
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
      {credit.ok && credit.mode === "first" && !noteSeen && currentUser?.firstName && (
        <div className="name-note" role="note">
          <p>This is how your name shows: <strong>{currentUser.firstName}</strong></p>
          <div className="name-note-actions">
            <button type="button" className="btn-secondary" onClick={() => { hideNote(); onChangeName(); }}>Change</button>
            <button type="button" className="btn-ghost" onClick={hideNote}>Looks right</button>
          </div>
        </div>
      )}
      {options.map(o => (
        <label key={o.id} className="credit-name-option">
          <input type="radio" name="credit-name" value={o.id} checked={mode === o.id} onChange={() => setDraft({ mode: o.id, alias })} />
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
      <button type="button" className="btn-primary credit-name-save" onClick={save}>
        {saving ? "Saving…" : "Save name choice"}
      </button>
    </fieldset>
  );
}
