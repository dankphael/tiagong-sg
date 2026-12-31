'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { useModalA11y } from "@/lib/useModalA11y";
import AudioRecorder from "@/components/AudioRecorder";
import { isSyntheticWordId } from "@/lib/wordId";
import { CONTRIB_XP } from "@/data/contribRules";
import { useContribXpFeedback } from "@/lib/contribute";
import { ensureGuidelines } from "@/lib/guidelines";
import { countRecording } from "@/lib/referralClient";

const CORRECTION_FIELDS = [
  ["spelling", "Spelling / Chinese characters"],
  ["romanisation", "Romanisation"],
  ["definition", "Definition"],
  ["usage_context", "Usage context"],
];

// Every type this modal handles except 'error_flag' publishes instantly —
// see api/contributions/route.js — and is added as a variant alongside the
// existing entry rather than replacing it (db/schema.sql: word_variants).
const INSTANT_PUBLISH_TYPES = ["correction", "usage_example", "pronunciation_audio", "interpretation"];

// Single modal handling 'correction', 'usage_example', 'interpretation',
// 'pronunciation_audio', and 'error_flag' submissions against an existing
// dictionary word. New-word submissions are handled by the /contribute page
// form instead, since they still go through custodian review rather than
// publishing instantly.
export default function ContributionModal({ word, type, onClose }) {
  const router = useRouter();
  const { currentUser, showToast, refreshOverlay } = useApp();
  const giveXp = useContribXpFeedback();
  // Their recording goes to the checkers only (lib/voice.js); AudioRecorder says so.
  const privateVoice = type === "pronunciation_audio" && !!currentUser?.voicePrivate;
  const [field, setField] = useState("definition");
  const [proposedValue, setProposedValue] = useState("");
  const [meaning, setMeaning] = useState("");
  const [exampleText, setExampleText] = useState("");
  const [translation, setTranslation] = useState("");
  const [description, setDescription] = useState("");
  const [contextNote, setContextNote] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [audioClip, setAudioClip] = useState(null); // { base64, mimeType, durationMs }
  const [existingRec, setExistingRec] = useState(null);
  const [deletingRec, setDeletingRec] = useState(false);

  // Check if this member already has an active audio recording for this word.
  useEffect(() => {
    if (!word || type !== "pronunciation_audio" || !currentUser || !word.wordId || !word.dialect) {
      setExistingRec(null);
      return;
    }
    let live = true;
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    fetch(`/api/contributions?wordId=${encodeURIComponent(word.wordId)}&dialect=${encodeURIComponent(word.dialect)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => (r.ok ? r.json() : { existing: null }))
      .then(d => { if (live) setExistingRec(d.existing || null); })
      .catch(() => { if (live) setExistingRec(null); });
    return () => { live = false; };
  }, [word, type, currentUser]);

  async function handleDeleteExisting() {
    if (!existingRec?.id || deletingRec) return;
    setDeletingRec(true);
    try {
      const res = await fetch(`/api/contributions/${existingRec.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      if (!res.ok) throw new Error();
      setExistingRec(null);
      refreshOverlay();
      showToast("Previous recording deleted — you can record a new one now.", "success");
    } catch {
      showToast("Couldn't delete your previous recording. Please try again.", "error");
    } finally {
      setDeletingRec(false);
    }
  }

  // Focus the panel, not its first link: that is far down the consent note,
  // so the form opened half scrolled.
  const { containerRef, titleId } = useModalA11y(onClose, { active: !!word, focusPanel: true });

  if (!word) return null;

  const title = type === "correction" ? "Suggest an Edit"
    : type === "usage_example" ? "Add a Usage Example"
    : type === "pronunciation_audio" ? "Add a Pronunciation"
    : type === "interpretation" ? "Add Your Interpretation"
    : "Flag an Issue";

  async function handleSubmit() {
    if (!currentUser) {
      showToast("Sign in to contribute", "error");
      onClose();
      // From the dictionary: back to this word, with this form open. Learn and
      // Contribute open this form too, so from there: back to the same page.
      const { pathname, search } = window.location;
      const back = pathname === "/dictionary" && word.wordId ? `/dictionary?word=${encodeURIComponent(word.wordId)}&add=${type}` : pathname + search;
      router.push("/signin?next=" + encodeURIComponent(back));
      return;
    }

    let payload;
    let audioFields = {};
    if (type === "correction") {
      if (!proposedValue.trim()) { showToast("Please enter your proposed value", "error"); return; }
      payload = { field, proposedValue: proposedValue.trim(), currentValue: currentFieldValue(), contextNote: contextNote.trim() };
    } else if (type === "usage_example") {
      if (!exampleText.trim()) { showToast("Please enter an example sentence", "error"); return; }
      payload = { exampleText: exampleText.trim(), translation: translation.trim(), contextNote: contextNote.trim() };
    } else if (type === "interpretation") {
      if (!meaning.trim()) { showToast("Please share your interpretation", "error"); return; }
      payload = { meaning: meaning.trim(), contextNote: contextNote.trim() };
    } else if (type === "pronunciation_audio") {
      if (!audioClip) { showToast("Record a clip first", "error"); return; }
      payload = { contextNote: contextNote.trim() };
      audioFields = { audioData: audioClip.base64, audioMimeType: audioClip.mimeType, durationMs: audioClip.durationMs };
    } else {
      if (!description.trim()) { showToast("Please describe the issue", "error"); return; }
      payload = { description: description.trim() };
    }

    // A custodian reviewing this in the queue can only look up the current
    // entry by word_id in public/dictionary.json — that lookup misses both
    // game-flashcard flags (no wordId at all) and static/community dictionary
    // cards (a synthetic wordId, see src/lib/wordId.js), so give the reviewer
    // a snapshot of what the submitter actually saw.
    if (!word.wordId || isSyntheticWordId(word.wordId)) {
      payload.snapshot = { phrase: word.phrase, chinese: word.chinese, meaning: word.meaning, romanisation: word.romanisation };
      payload.source = { gameMode: word.gameMode, category: word.category, staticSource: word.staticSource };
    }

    if (type !== "error_flag" && !(await ensureGuidelines(currentUser?.id))) return;

    setSubmitting(true);
    const token = localStorage.getItem("auth_token");
    try {
      const res = await fetch("/api/contributions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type, wordId: word.wordId || undefined, dialect: word.dialect, payload, reason: reason.trim() || null, ...audioFields }),
      });
      const data = await res.json();
      if (res.status === 409 && data.code === "ALREADY_RECORDED") {
        setExistingRec(data.existing || { id: null });
        showToast(data.error || "You have already recorded this word.", "error");
      } else if (!res.ok) {
        showToast(data.error || "Failed to submit", "error");
      } else {
        if (audioFields.audioData) countRecording();
        let lead = "Thanks! A Language Custodian will review your submission.";
        if (data.status === "review_only") {
          lead = "Thanks! Only the people checking words can hear it.";
        } else if (INSTANT_PUBLISH_TYPES.includes(type)) {
          lead = "Published! The community can now see and vote on it.";
          refreshOverlay();
        }
        giveXp(data, type === "error_flag" ? null : "thanks for adding to the archive", lead);
        onClose();
      }
    } catch (e) {
      console.error("Failed to submit contribution:", e);
      showToast("Network error — please try again", "error");
    } finally {
      setSubmitting(false);
    }
  }

  function currentFieldValue() {
    if (field === "spelling") return word.chinese;
    if (field === "romanisation") return word.romanisation;
    if (field === "definition") return word.meaning;
    return "";
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 105, display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(12px, 4vw, 24px)" }}
      onClick={onClose}>
      <div ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        style={{ background: "var(--folio)", borderRadius: "var(--radius-sharp)", padding: "clamp(20px, 5vw, 32px)", maxWidth: 460, width: "100%", maxHeight: "85vh", overflowY: "auto", outline: "none" }}
        onClick={e => e.stopPropagation()}>
        <div id={titleId} style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", color: "#1B1511", marginBottom: 4 }}>{title}</div>
        <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: 8 }}>{word.phrase} · {word.meaning}</div>
        {type !== "error_flag" && !privateVoice && (
          <div style={{ fontSize: "1rem", color: "var(--ink-2)", borderTop: "1px solid var(--rule)", paddingTop: 10, marginBottom: 16 }}>
            This goes live right away, added alongside the existing entry — it doesn&apos;t replace it. The community votes on it from there; a custodian can still remove anything that shouldn&apos;t be up.
          </div>
        )}

        {type === "interpretation" && (
          <>
            <label htmlFor="cm-meaning" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>What does this word mean to you?</label>
            <textarea id="cm-meaning" value={meaning} onChange={e => setMeaning(e.target.value)} rows={3}
              placeholder="How your family or your community uses it — even if it differs from the entry above"
              className="input" style={{ marginBottom: 16, resize: "vertical", padding: 12 }} />
          </>
        )}

        {type === "correction" && (
          <>
            <label htmlFor="cm-field" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>Which part would you change?</label>
            <select id="cm-field" value={field} onChange={e => setField(e.target.value)} className="input" style={{ height: 44, marginBottom: 16 }}>
              {CORRECTION_FIELDS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
            <label htmlFor="cm-proposed-value" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>Your proposed value</label>
            <input id="cm-proposed-value" type="text" value={proposedValue} onChange={e => setProposedValue(e.target.value)}
              placeholder={currentFieldValue() ? `Current: ${currentFieldValue()}` : "Enter your proposed value"}
              className="input" style={{ marginBottom: 16 }} />
          </>
        )}

        {type === "usage_example" && (
          <>
            <label htmlFor="cm-example-text" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>Example sentence</label>
            <textarea id="cm-example-text" value={exampleText} onChange={e => setExampleText(e.target.value)} rows={2}
              placeholder="e.g. how this word is used in a real sentence"
              className="input" style={{ marginBottom: 16, resize: "vertical", padding: 12 }} />
            <label htmlFor="cm-translation" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>Translation (optional)</label>
            <input id="cm-translation" type="text" value={translation} onChange={e => setTranslation(e.target.value)} className="input" style={{ marginBottom: 16 }} />
          </>
        )}

        {type === "pronunciation_audio" && (
          existingRec ? (
            <div style={{ padding: "14px 16px", borderRadius: "var(--radius-word-inner)", background: "var(--paper)", border: "1px solid var(--rule-subtle)", marginBottom: 16 }}>
              <div style={{ fontWeight: 700, color: "#1B1511", marginBottom: 6 }}>You&apos;ve already recorded this word</div>
              <p style={{ fontSize: "0.875rem", color: "#5E4F3E", lineHeight: 1.5, margin: "0 0 12px" }}>
                Each person can submit one recording per word listing. Delete your existing recording below if you&apos;d like to replace it.
              </p>
              {existingRec.audioClipId && (
                <audio controls src={`/api/audio/${existingRec.audioClipId}`} style={{ width: "100%", height: 42, marginBottom: 10 }} />
              )}
              {existingRec.id && (
                <button
                  type="button"
                  onClick={handleDeleteExisting}
                  disabled={deletingRec}
                  className="btn btn-rule"
                  style={{ width: "100%", color: "#A3271F", borderColor: "rgba(163, 39, 31, 0.35)", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  {deletingRec ? "Deleting…" : "Delete & record again"}
                </button>
              )}
            </div>
          ) : (
            <>
              <AudioRecorder onAudioReady={setAudioClip} onClear={() => setAudioClip(null)} />
              <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", margin: "10px 0 0" }}>
                Say it the way your family does. <Link href="/how-we-write" target="_blank">How we write dialects</Link>
              </p>
            </>
          )
        )}

        {type === "error_flag" && (
          <>
            <label htmlFor="cm-description" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>What&apos;s wrong with this entry?</label>
            <textarea id="cm-description" value={description} onChange={e => setDescription(e.target.value)} rows={3}
              placeholder="Describe the issue you noticed..."
              className="input" style={{ marginBottom: 16, resize: "vertical", padding: 12 }} />
          </>
        )}

        <details className="flow-more" style={{ marginBottom: 20 }}>
          <summary>More details (optional)</summary>
        {type !== "error_flag" && (
          <>
            <label htmlFor="cm-context-note" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>Context note (optional)</label>
            <input id="cm-context-note" type="text" value={contextNote} onChange={e => setContextNote(e.target.value)}
              placeholder={`e.g. "This is how my grandma from Penang says it"`}
              className="input" style={{ marginBottom: 16 }} />
          </>
        )}

        <label htmlFor="cm-reason" style={{ display: "block", fontSize: "0.875rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 8 }}>Why do you think this is right? (optional)</label>
        <textarea id="cm-reason" value={reason} onChange={e => setReason(e.target.value)} rows={2}
          placeholder={type === "error_flag" ? "Any evidence or background that helps a custodian review this" : "Any evidence or background that helps others judge this"}
          className="input" style={{ marginBottom: 4, resize: "vertical", padding: 12 }} />

        </details>

        {CONTRIB_XP[type] && (
          <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", margin: "0 0 16px" }}>
            {CONTRIB_XP[type].now > 0 && <>Earns <strong style={{ color: "#2F6B5A" }}>+{CONTRIB_XP[type].now} points</strong> now{privateVoice ? "" : " and "}</>}
            {!privateVoice && <><strong style={{ color: "#2F6B5A" }}>+{CONTRIB_XP[type].confirmed} points</strong> {type === "error_flag" ? "if a custodian confirms the problem" : "when someone upvotes it"}</>}.
          </p>
        )}

        <div style={{ display: "flex", gap: 12 }}>
          <button type="button" className="btn btn-rule btn-lg" style={{ flex: 1 }} onClick={onClose}>
            {existingRec ? "Close" : "Cancel"}
          </button>
          {!existingRec && (
            <button type="button" className="btn btn-ink btn-lg" style={{ flex: 1 }} onClick={handleSubmit} disabled={submitting}>
              {submitting ? "Submitting..." : "Submit"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
