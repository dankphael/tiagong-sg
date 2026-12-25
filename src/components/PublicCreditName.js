'use client';

import { useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { ALIAS_MAX } from "@/lib/publicName";

// Profile: how your name shows next to your recordings, comments, the
// activity feed, leaderboards and Founding Contributors. Saves on its own,
// so it can be changed without editing the rest of the profile.
export default function PublicCreditName() {
  const { currentUser, showToast } = useApp();
  const [mode, setMode] = useState("first");
  const [alias, setAlias] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    let cancelled = false;
    fetch("/api/users/credit-name", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (!cancelled && d) { setMode(d.mode || "first"); setAlias(d.alias || ""); } })
      .finally(() => { if (!cancelled) setLoaded(true); });
    return () => { cancelled = true; };
  }, []);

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
        showToast("Saved. Your name is updated everywhere.", "success");
      })
      .catch(() => setError("Couldn't save. Please check your connection."))
      .finally(() => setSaving(false));
  }

  const fullName = `${currentUser?.firstName || ""} ${currentUser?.lastName || ""}`.trim() || "Your name";
  const options = [
    { id: "first", label: `My first name: ${currentUser?.firstName || "Your first name"}` },
    { id: "full", label: `My full name: ${fullName}` },
    { id: "alias", label: "A nickname" },
    { id: "none", label: "No name (shows as “A community member”)" },
  ];

  return (
    <fieldset className="credit-name" disabled={!loaded || saving}>
      <legend className="credit-name-title">Your name on your recordings</legend>
      <p className="credit-name-help">
        This is the name people see next to your recordings, comments and on the leaderboards. Your credit stays; you can change this any time.
      </p>
      {options.map(o => (
        <label key={o.id} className="credit-name-option">
          <input type="radio" name="credit-name" value={o.id} checked={mode === o.id} onChange={() => setMode(o.id)} />
          <span>{o.label}</span>
        </label>
      ))}
      {mode === "alias" && (
        <input className="input credit-name-alias" aria-label="Nickname" placeholder="e.g. Ah Hock from Bedok"
          value={alias} maxLength={ALIAS_MAX} onChange={e => setAlias(e.target.value)} />
      )}
      {error && <p className="credit-name-error" role="alert">{error}</p>}
      <button type="button" className="btn-primary credit-name-save" onClick={save}>
        {saving ? "Saving…" : "Save name choice"}
      </button>
    </fieldset>
  );
}
