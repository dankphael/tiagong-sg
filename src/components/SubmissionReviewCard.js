'use client';

import { useState, useEffect, useRef } from "react";
import { Check, ExternalLink, Pause, Play, X } from "lucide-react";
import { dialects } from "@/data/staticData";

const TYPE_META = {
  correction: { label: "Correction", tone: "ochre" },
  new_word: { label: "New Word", tone: "jade" },
  usage_example: { label: "Usage Example", tone: "ochre" },
  error_flag: { label: "Flagged Issue", tone: "vermilion" },
  pronunciation_audio: { label: "Pronunciation", tone: "jade" },
  interpretation: { label: "Interpretation", tone: "ochre" },
};

function formatSubmittedAt(ts) {
  if (!ts) return null;
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return null;
  const diffMin = Math.round((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.round(diffHr / 24);
  if (diffDays < 14) return `${diffDays}d ago`;
  return d.toLocaleDateString("en-SG", { day: "numeric", month: "short" });
}

// Renders one pending contribution in the custodian review queue, with
// Accept / Reject actions.
export default function SubmissionReviewCard({ submission, currentWord, onReview }) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioElRef = useRef(null);

  const dialect = dialects.find(d => d.id === submission.dialect);
  const typeInfo = TYPE_META[submission.type] || { label: submission.type, tone: "ochre" };
  const submitterName = submission.payload?.source === "guest"
    ? "Guest (no account)"
    : `${submission.first_name || ""} ${submission.last_name || ""}`.trim() || "Unknown member";
  const when = formatSubmittedAt(submission.created_at);

  useEffect(() => {
    if (audioUrl && audioElRef.current) audioElRef.current.play().catch(() => {});
    return () => { if (audioUrl) URL.revokeObjectURL(audioUrl); };
  }, [audioUrl]);

  useEffect(() => {
    const photoId = submission.payload?.photoId;
    if (!photoId) return;
    let active = true;
    let objUrl = null;
    const token = localStorage.getItem("auth_token");
    fetch(`/api/photo/${photoId}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then(r => (r.ok ? r.blob() : null))
      .then(blob => {
        if (!active || !blob) return;
        objUrl = URL.createObjectURL(blob);
        setPhotoUrl(objUrl);
      })
      .catch(() => {});
    return () => {
      active = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [submission.payload?.photoId]);

  async function handlePlayPending() {
    if (audioUrl) {
      audioElRef.current?.paused ? audioElRef.current.play() : audioElRef.current?.pause();
      return;
    }
    setAudioLoading(true);
    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch(`/api/audio/${submission.payload?.audioClipId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load audio");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    } catch (e) {
      console.error("Failed to load pending audio clip:", e);
    } finally {
      setAudioLoading(false);
    }
  }

  async function handle(action) {
    setBusy(true);
    await onReview(submission.id, action, action === "reject" ? note.trim() || null : null);
    setBusy(false);
  }

  return (
    <article
      className="sub-card"
      style={{ "--sub-color": dialect?.color || "var(--vermilion)", "--sub-bg": dialect?.bg || "#F5F0EA" }}
    >
      <div className="sub-card-head">
        <div className="sub-card-badges">
          <span className="sub-dialect-pill">
            {dialect?.seal && <span className="sub-dialect-seal" lang="zh-Hans" aria-hidden>{dialect.seal}</span>}
            {dialect?.name || submission.dialect}
          </span>
          <span className={`sub-type-pill sub-type-pill--${typeInfo.tone}`}>
            {typeInfo.label}
          </span>
        </div>
        <div className="sub-card-meta">
          <span>{submitterName}</span>
          {when && <span className="sub-card-time">· {when}</span>}
        </div>
      </div>

      {currentWord ? (
        <div className="sub-word-ref">
          {currentWord.chinese && <span className="sub-word-zh" lang="zh-Hant">{currentWord.chinese}</span>}
          <span className="romanized sub-word-rom">{currentWord.phrase}</span>
          {currentWord.meaning && <span className="sub-word-en">· {currentWord.meaning}</span>}
        </div>
      ) : submission.payload?.snapshot ? (
        <div className="sub-word-ref">
          {submission.payload.snapshot.chinese && <span className="sub-word-zh" lang="zh-Hant">{submission.payload.snapshot.chinese}</span>}
          {submission.payload.snapshot.phrase && <span className="romanized sub-word-rom">{submission.payload.snapshot.phrase}</span>}
          {submission.payload.snapshot.meaning && <span className="sub-word-en">· {submission.payload.snapshot.meaning}</span>}
          {submission.payload?.source?.gameMode && (
            <span className="sub-source-tag">
              {[submission.payload.source.gameMode, submission.payload.source.category].filter(Boolean).join(" · ")}
            </span>
          )}
        </div>
      ) : null}

      {submission.type === "correction" && (
        <div className="sub-diff-grid">
          <div className="sub-diff-box sub-diff-box--old">
            <div className="sub-diff-label">Current ({submission.payload?.field})</div>
            <div className="sub-diff-val">{submission.payload?.currentValue || "—"}</div>
          </div>
          <div className="sub-diff-box sub-diff-box--new">
            <div className="sub-diff-label">Proposed</div>
            <div className="sub-diff-val">{submission.payload?.proposedValue}</div>
          </div>
        </div>
      )}

      {submission.type === "new_word" && (
        <div className="sub-panel sub-newword">
          <div className="sub-newword-text">
            <div className="sub-newword-head">
              {submission.payload?.traditional && (
                <span className="sub-newword-zh" lang="zh-Hant">{submission.payload.traditional}</span>
              )}
              {submission.payload?.romanized && (
                <span className="romanized sub-newword-rom">{submission.payload.romanized}</span>
              )}
            </div>
            {submission.payload?.english && (
              <div className="sub-newword-en">{submission.payload.english}</div>
            )}
            {submission.payload?.partOfSpeech && (
              <div className="sub-newword-pos">{submission.payload.partOfSpeech}</div>
            )}
          </div>
          {photoUrl && (
            <img src={photoUrl} alt="Submitted word photo" className="sub-newword-photo" />
          )}
        </div>
      )}

      {submission.type === "usage_example" && (
        <div className="sub-panel">
          <div className="sub-quote">&ldquo;{submission.payload?.exampleText}&rdquo;</div>
          {submission.payload?.translation && (
            <div className="sub-quote-tr">{submission.payload.translation}</div>
          )}
        </div>
      )}

      {submission.payload?.source === "guest" && (
        <div className="sub-notice">
          Recorded by a guest without an account (confirmed 18+). Reject if you hear a child, background voices, or anything other than this word.
        </div>
      )}
      {submission.payload?.source === "family_link" && (
        <div className="sub-notice">
          Recorded by an older family member through a family link (confirmed 18+). Reject if you hear a child, background voices, or anything other than this word.
        </div>
      )}

      {(submission.type === "pronunciation_audio" || (submission.type === "new_word" && submission.payload?.audioClipId)) && (
        <div className="sub-audio">
          <audio
            ref={audioElRef}
            src={audioUrl || undefined}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
          />
          <button type="button" onClick={handlePlayPending} disabled={audioLoading} className="sub-play-btn">
            {isPlaying ? <Pause size={14} aria-hidden /> : <Play size={14} fill="currentColor" aria-hidden />}
            {audioLoading ? "Loading…" : isPlaying ? "Pause clip" : "Play recording"}
          </button>
          {submission.duration_ms && (
            <span className="sub-audio-dur">{(submission.duration_ms / 1000).toFixed(1)}s</span>
          )}
        </div>
      )}

      {submission.type === "interpretation" && (
        <div className="sub-panel">{submission.payload?.meaning}</div>
      )}

      {submission.type === "error_flag" && (
        <div className="sub-flag-box">
          <p className="sub-flag-desc">{submission.payload?.description}</p>
          {submission.word_id && (
            <div className="sub-flag-link-row">
              <a
                href={`/dictionary?word=${encodeURIComponent(submission.word_id)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="sub-flag-link"
              >
                Inspect entry in Dictionary <ExternalLink size={14} aria-hidden />
              </a>
              <span className="sub-flag-hint">Fix the entry or remove any contribution directly there</span>
            </div>
          )}
        </div>
      )}

      {submission.payload?.contextNote && (
        <p className="sub-note"><em>Context:</em> {submission.payload.contextNote}</p>
      )}
      {submission.reason && (
        <p className="sub-note"><strong>Reason:</strong> {submission.reason}</p>
      )}

      {rejecting && (
        <textarea
          value={note}
          onChange={e => setNote(e.target.value)}
          rows={2}
          placeholder="Optional note for the submitter (e.g., why it wasn't accepted)..."
          className="sub-reject-input"
        />
      )}

      <div className="sub-actions">
        {rejecting ? (
          <>
            <button type="button" onClick={() => setRejecting(false)} disabled={busy} className="sub-btn sub-btn--ghost">
              Cancel
            </button>
            <button type="button" onClick={() => handle("reject")} disabled={busy} className="sub-btn sub-btn--danger-solid">
              <X size={16} aria-hidden /> Confirm Reject
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => setRejecting(true)} disabled={busy} className="sub-btn sub-btn--danger">
              <X size={16} aria-hidden /> Reject
            </button>
            <button type="button" onClick={() => handle("accept")} disabled={busy} className="sub-btn sub-btn--accept">
              <Check size={16} aria-hidden /> Accept
            </button>
          </>
        )}
      </div>
    </article>
  );
}
