'use client';

import { useState } from "react";
import { Wrench } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { ensureGuidelines } from "@/lib/guidelines";

// "Fix this word" in the word's pop-up, for custodians of its dialect and
// admins: characters, romanisation and meaning in one form, already filled
// in. Server: api/review/fix. `entry` is the dictionary.json entry.
const label = { display: "block", fontSize: "0.9375rem", fontWeight: 700, color: "#1B1511", margin: "0 0 4px" };
const input = { width: "100%", minHeight: 48, fontSize: "1.0625rem", padding: "8px 12px", borderRadius: "var(--radius-sharp)", border: "1px solid var(--rule-strong)", marginBottom: 12, fontFamily: "inherit", boxSizing: "border-box", background: "var(--folio)", color: "#1B1511" };
const btn = { minHeight: 48, padding: "0 18px", borderRadius: "var(--radius-sharp)", fontSize: "1rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 };

export default function QuickFix({ entry }) {
  const { currentUser, showToast, refreshOverlay } = useApp();
  const was = {
    characters: entry.headword?.traditional || "",
    romanisation: entry.headword?.romanized || "",
    english: entry.definitions?.[0]?.english || "",
  };
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(was);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const changed = Object.keys(was).some(k => form[k].trim() && form[k].trim() !== was[k].trim());
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  async function save(e) {
    e.preventDefault();
    if (!changed || saving || !(await ensureGuidelines(currentUser?.id))) return;
    setSaving(true);
    try {
      const res = await fetch("/api/review/fix", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
        body: JSON.stringify({ entryId: entry.id, ...form, note }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) { showToast(d.error || "Couldn't save the fix", "error"); return; }
      showToast("Fix saved — it now supersedes the original entry.", "success");
      setOpen(false); setNote("");
      refreshOverlay();
    } catch {
      showToast("Network error. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <button type="button" onClick={() => { setForm(was); setOpen(true); }} style={{ ...btn, width: "100%", background: "var(--vermilion)", color: "var(--folio)", border: "none", marginBottom: 16 }}>
        <Wrench size={18} aria-hidden="true" /> Fix this word
      </button>
    );
  }
  return (
    <form onSubmit={save} aria-label="Fix this word" style={{ borderBlock: "1px solid var(--rule)", padding: "16px 0", marginBottom: 16 }}>
      <label style={label} htmlFor="fix-characters">Characters</label>
      <input id="fix-characters" lang="zh" maxLength={60} value={form.characters} onChange={set("characters")} style={{ ...input, fontFamily: "var(--font-chinese)", fontSize: "1.375rem" }} />
      <label style={label} htmlFor="fix-romanisation">Romanisation</label>
      <input id="fix-romanisation" maxLength={120} autoCapitalize="none" autoCorrect="off" spellCheck={false} value={form.romanisation} onChange={set("romanisation")} style={input} />
      <label style={label} htmlFor="fix-english">Meaning in English</label>
      <input id="fix-english" maxLength={300} value={form.english} onChange={set("english")} style={input} />
      <label style={label} htmlFor="fix-note">Why? <span style={{ fontWeight: 400, color: "#5E4F3E" }}>(optional, everyone can see this)</span></label>
      <input id="fix-note" maxLength={300} value={note} onChange={e => setNote(e.target.value)} style={input} />
      <p style={{ fontSize: "0.9375rem", color: "#5E4F3E", lineHeight: 1.5, margin: "0 0 12px" }}>
        Your fix takes effect immediately, superseding the original entry across the dictionary and recording pages.
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="submit" disabled={!changed || saving} style={{ ...btn, background: "var(--vermilion)", color: "var(--folio)", border: "none", opacity: !changed || saving ? 0.55 : 1 }}>{saving ? "Saving…" : "Save fix"}</button>
        <button type="button" disabled={saving} onClick={() => { setOpen(false); setForm(was); setNote(""); }} style={{ ...btn, background: "var(--folio)", color: "#1B1511", border: "1px solid var(--rule-strong)" }}>Cancel</button>
      </div>
    </form>
  );
}
