'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, X, Sparkles, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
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

const INSTANT_PUBLISH_TYPES = ["correction", "usage_example", "pronunciation_audio", "interpretation"];

// Single modal handling 'correction', 'usage_example', 'interpretation',
// 'pronunciation_audio', and 'error_flag' submissions against an existing
// dictionary word.
export default function ContributionModal({ word, type, onClose }) {
  const router = useRouter();
  const { currentUser, showToast, refreshOverlay } = useApp();
  const giveXp = useContribXpFeedback();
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
  const [audioClip, setAudioClip] = useState(null);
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

  const { containerRef, titleId } = useModalA11y(onClose, { active: !!word, focusPanel: true });

  if (!word) return null;

  const dialectObj = dialects.find(d => d.id === word.dialect);
  const accentColor = dialectObj?.color || "var(--lacquer)";
  const title = type === "correction" ? "Suggest an Edit"
    : type === "usage_example" ? "Add a Usage Example"
    : type === "pronunciation_audio" ? "Add a Pronunciation"
    : type === "interpretation" ? "Add Your Interpretation"
    : "Flag an Issue";

  async function handleSubmit() {
    if (!currentUser) {
      showToast("Sign in to contribute", "error");
      onClose();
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

  const submitDisabled = submitting || (type === "pronunciation_audio" && !audioClip);

  return (
    <div className="contrib-scrim" onClick={onClose}>
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="contrib-modal"
        onClick={e => e.stopPropagation()}
      >
        {/* Dialect-coloured heritage header */}
        <header className="contrib-head" style={{ background: accentColor }}>
          <div className="contrib-head-top">
            <span id={titleId} className="contrib-head-eyebrow">
              {title}{dialectObj ? ` · ${dialectObj.name}` : ""}
            </span>
            <button type="button" className="contrib-close" onClick={onClose} aria-label="Close">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="contrib-head-word">
            {word.chinese && (
              <span className="contrib-head-zh" lang="zh-Hant">{word.chinese}</span>
            )}
            <div className="contrib-head-meta">
              {word.phrase && <span className="contrib-head-rom romanized">{word.phrase}</span>}
              {word.meaning && <span className="contrib-head-en">{word.meaning}</span>}
            </div>
          </div>
        </header>

        {/* Clean action-first body */}
        <div className="contrib-body">
          {type !== "error_flag" && type !== "pronunciation_audio" && (
            <p className="contrib-lead">
              Published right away alongside the existing entry — community votes decide the top version.
            </p>
          )}

          {type === "interpretation" && (
            <div className="contrib-fields">
              <label htmlFor="cm-meaning" className="contrib-label">What does this word mean to you?</label>
              <textarea id="cm-meaning" value={meaning} onChange={e => setMeaning(e.target.value)} rows={3}
                placeholder="How your family or community uses it — even if it differs from the entry above"
                className="input contrib-input" />
            </div>
          )}

          {type === "correction" && (
            <div className="contrib-fields">
              <label htmlFor="cm-field" className="contrib-label">Which part would you change?</label>
              <select id="cm-field" value={field} onChange={e => setField(e.target.value)} className="input contrib-input">
                {CORRECTION_FIELDS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
              <label htmlFor="cm-proposed-value" className="contrib-label">Your proposed value</label>
              <input id="cm-proposed-value" type="text" value={proposedValue} onChange={e => setProposedValue(e.target.value)}
                placeholder={currentFieldValue() ? `Current: ${currentFieldValue()}` : "Enter your proposed value"}
                className="input contrib-input" />
            </div>
          )}

          {type === "usage_example" && (
            <div className="contrib-fields">
              <label htmlFor="cm-example-text" className="contrib-label">Example sentence</label>
              <textarea id="cm-example-text" value={exampleText} onChange={e => setExampleText(e.target.value)} rows={2}
                placeholder="e.g. how this word is used in a real sentence"
                className="input contrib-input" />
              <label htmlFor="cm-translation" className="contrib-label">Translation (optional)</label>
              <input id="cm-translation" type="text" value={translation} onChange={e => setTranslation(e.target.value)} className="input contrib-input" />
            </div>
          )}

          {type === "pronunciation_audio" && (
            existingRec ? (
              <div className="contrib-existing">
                <div className="contrib-existing-title">
                  <CheckCircle2 size={18} color="var(--jade)" aria-hidden="true" />
                  <span>You&apos;ve already recorded this word</span>
                </div>
                <p className="contrib-existing-sub">
                  Each person can submit one recording per word listing. Delete your existing clip below if you&apos;d like to record a new take.
                </p>
                {existingRec.audioClipId && (
                  <audio controls src={`/api/audio/${existingRec.audioClipId}`} style={{ width: "100%", height: 42, marginBottom: 12 }} />
                )}
                {existingRec.id && (
                  <button
                    type="button"
                    onClick={handleDeleteExisting}
                    disabled={deletingRec}
                    className="contrib-btn contrib-btn--danger"
                    style={{ width: "100%" }}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    <span>{deletingRec ? "Deleting…" : "Delete & record again"}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="contrib-recorder-wrap">
                <AudioRecorder compactConsent onAudioReady={setAudioClip} onClear={() => setAudioClip(null)} />
                <p className="contrib-tip">
                  Say it the way your family does · <Link href="/how-we-write" target="_blank">How we write dialects</Link>
                </p>
              </div>
            )
          )}

          {type === "error_flag" && (
            <div className="contrib-fields">
              <label htmlFor="cm-description" className="contrib-label">What&apos;s wrong with this entry?</label>
              <textarea id="cm-description" value={description} onChange={e => setDescription(e.target.value)} rows={3}
                placeholder="Describe the issue you noticed..."
                className="input contrib-input" />
            </div>
          )}

          {CONTRIB_XP[type] && !existingRec && (
            <div className="contrib-xp-pill">
              <Sparkles size={14} aria-hidden="true" />
              <span>
                {CONTRIB_XP[type].now > 0 && <><strong>+{CONTRIB_XP[type].now} pts</strong> now{privateVoice ? "" : " · "}</>}
                {!privateVoice && <><strong>+{CONTRIB_XP[type].confirmed} pts</strong> {type === "error_flag" ? "if confirmed" : "when upvoted"}</>}
              </span>
            </div>
          )}

          {!existingRec && (
            <details className="contrib-details">
              <summary>More details (optional)</summary>
              <div className="contrib-details-inner">
                {type !== "error_flag" && (
                  <>
                    <label htmlFor="cm-context-note" className="contrib-label">Context note (optional)</label>
                    <input id="cm-context-note" type="text" value={contextNote} onChange={e => setContextNote(e.target.value)}
                      placeholder={`e.g. "How my grandma from Penang says it"`}
                      className="input contrib-input" />
                  </>
                )}
                <label htmlFor="cm-reason" className="contrib-label">Why do you think this is right? (optional)</label>
                <textarea id="cm-reason" value={reason} onChange={e => setReason(e.target.value)} rows={2}
                  placeholder={type === "error_flag" ? "Any background that helps a custodian review this" : "Any background that helps others judge this"}
                  className="input contrib-input" />
              </div>
            </details>
          )}
        </div>

        {/* Matching rounded footer actions */}
        <footer className="contrib-foot">
          <button type="button" className="contrib-btn contrib-btn--cancel" onClick={onClose}>
            {existingRec ? "Close" : "Cancel"}
          </button>
          {!existingRec && (
            <button type="button" className="contrib-btn contrib-btn--submit" onClick={handleSubmit} disabled={submitDisabled}>
              {submitting ? "Submitting…" : "Submit"}
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
