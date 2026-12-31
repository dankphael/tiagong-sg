'use client';

import { useState } from "react";
import { Check, CheckCircle2, Wrench } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { ensureGuidelines } from "@/lib/guidelines";
import { markWordChecked, refreshCheckStatus } from "@/lib/useCheckStatus";

// Custodian-only controls inside the Dictionary word card (rendered only when
// canModerate is true — custodians of this dialect and admins):
// 1. 1-tap "Verify & remove AI draft" (or "Looks right ✓") to mark the entry
//    accurate and remove the AI draft disclaimer immediately via /api/review/answer.
// 2. "Fix this word" inline editor to override characters, romanisation, and
//    meaning immediately via /api/review/fix.
export default function QuickFix({ entry, checkStatus, isDraft }) {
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
  const [verifying, setVerifying] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const alreadyVerified = confirmed || (checkStatus?.speakers || 0) > 0;
  const changed = Object.keys(was).some(k => form[k].trim() && form[k].trim() !== was[k].trim());
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  async function verifyAccurate() {
    if (verifying || alreadyVerified) return;
    setVerifying(true);
    try {
      const res = await fetch("/api/review/answer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: JSON.stringify({ entryId: entry.id, answer: "correct" }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(d.error || "Couldn't save verification", "error");
        return;
      }
      setConfirmed(true);
      markWordChecked(entry.id);
      refreshCheckStatus();
      showToast(
        isDraft ? "Verified — AI draft label removed" : "Marked as verified",
        "success"
      );
    } catch {
      showToast("Network error. Please try again.", "error");
    } finally {
      setVerifying(false);
    }
  }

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
      <div className="cust-word-bar" role="region" aria-label="Custodian controls">
        <div className="cust-word-bar-eyebrow">Custodian tools</div>
        <div className="cust-word-bar-actions">
          {alreadyVerified ? (
            <span className="cust-word-btn cust-word-btn--verified" aria-live="polite">
              <Check size={17} aria-hidden="true" />
              Verified accurate
            </span>
          ) : (
            <button
              type="button"
              onClick={verifyAccurate}
              disabled={verifying}
              className="cust-word-btn cust-word-btn--verify"
            >
              <CheckCircle2 size={17} aria-hidden="true" />
              {verifying
                ? "Verifying…"
                : isDraft
                  ? "Verify & remove AI draft"
                  : "Looks right"}
            </button>
          )}
          <button
            type="button"
            onClick={() => { setForm(was); setOpen(true); }}
            className="cust-word-btn cust-word-btn--fix"
          >
            <Wrench size={16} aria-hidden="true" />
            Fix this word
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={save} aria-label="Fix this word" className="cust-fix-form">
      <div className="cust-word-bar-eyebrow" style={{ marginBottom: 12 }}>Fix this word</div>
      <label className="cust-fix-label" htmlFor="fix-characters">Characters</label>
      <input id="fix-characters" lang="zh" maxLength={60} value={form.characters} onChange={set("characters")} className="cust-fix-input cust-fix-input--zh" />
      <label className="cust-fix-label" htmlFor="fix-romanisation">Romanisation</label>
      <input id="fix-romanisation" maxLength={120} autoCapitalize="none" autoCorrect="off" spellCheck={false} value={form.romanisation} onChange={set("romanisation")} className="cust-fix-input" />
      <label className="cust-fix-label" htmlFor="fix-english">Meaning in English</label>
      <input id="fix-english" maxLength={300} value={form.english} onChange={set("english")} className="cust-fix-input" />
      <label className="cust-fix-label" htmlFor="fix-note">Why? <span className="cust-fix-opt">(optional, everyone can see this)</span></label>
      <input id="fix-note" maxLength={300} value={note} onChange={e => setNote(e.target.value)} className="cust-fix-input" />
      <p className="cust-fix-hint">
        Your fix takes effect immediately, superseding the original entry across the dictionary and recording pages.
      </p>
      <div className="cust-word-bar-actions">
        <button type="submit" disabled={!changed || saving} className="cust-word-btn cust-word-btn--fix">
          {saving ? "Saving…" : "Save fix"}
        </button>
        <button type="button" disabled={saving} onClick={() => { setOpen(false); setForm(was); setNote(""); }} className="cust-word-btn cust-word-btn--cancel">
          Cancel
        </button>
      </div>
    </form>
  );
}
