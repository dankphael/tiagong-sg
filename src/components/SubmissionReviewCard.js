'use client';

import { useState, useEffect, useRef } from "react";
import { Play, Pause } from "lucide-react";

const TYPE_LABELS = {
  correction: "Correction",
  new_word: "New Word",
  usage_example: "Usage Example",
  error_flag: "Error Flag",
  pronunciation_audio: "Pronunciation Recording",
  interpretation: "Community Interpretation",
};

// Renders one pending contribution in the custodian review queue, with
// Accept / Reject actions. Only 'new_word' and 'error_flag' still reach
// this queue — every other contribution type now publishes instantly and
// is decided by community votes (see api/contributions/route.js) — but the
// per-type render branches below are kept for the rare pre-existing
// pending row from before that change. `currentWord` is the existing
// dictionary entry (from apiWords), resolved by word_id, used to show
// current-vs-proposed for corrections.
export default function SubmissionReviewCard({ submission, currentWord, onReview }) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioElRef = useRef(null);

  const submitterName = submission.payload?.source === "guest"
    ? "a guest (no account)"
    : `${submission.first_name || ''} ${submission.last_name || ''}`.trim() || 'Unknown';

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
      const res = await fetch(`/api/audio/${submission.payload?.audioClipId}`, { headers: { Authorization: `Bearer ${token}` } });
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
    await onReview(submission.id, action, action === 'reject' ? note.trim() || null : null);
    setBusy(false);
  }

  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
        <div>
          <span style={{ fontSize: "0.875rem", background: "#FEF3E2", color: "#7A5718", padding: "3px 10px", borderRadius: "var(--radius-sharp)", fontWeight: 700, marginRight: 6 }}>
            {TYPE_LABELS[submission.type] || submission.type}
          </span>
          <span style={{ fontSize: "0.875rem", background: "#F5F0EA", color: "#5E4F3E", padding: "3px 10px", borderRadius: "var(--radius-sharp)", fontWeight: 700, textTransform: "capitalize" }}>
            {submission.dialect}
          </span>
        </div>
        <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>Submitted by {submitterName}</div>
      </div>

      {currentWord ? (
        <div style={{ fontSize: "0.875rem", color: "#1B1511", fontWeight: 600, marginBottom: 8 }}>
          {currentWord.phrase} · {currentWord.chinese} · {currentWord.meaning}
        </div>
      ) : submission.payload?.snapshot ? (
        <div style={{ fontSize: "0.875rem", color: "#1B1511", fontWeight: 600, marginBottom: 8 }}>
          {[submission.payload.snapshot.phrase, submission.payload.snapshot.chinese, submission.payload.snapshot.meaning].filter(Boolean).join(" · ")}
          {submission.payload?.source && (
            <span style={{ display: "inline-block", marginLeft: 8, fontSize: "0.875rem", background: "#F5F0EA", color: "#5E4F3E", padding: "2px 8px", borderRadius: "var(--radius-sharp)", fontWeight: 700 }}>
              {[submission.payload.source.gameMode, submission.payload.source.category].filter(Boolean).join(" · ")}
            </span>
          )}
        </div>
      ) : null}

      {submission.type === "correction" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
          <div style={{ padding: "8px 12px", borderRadius: "var(--radius-sharp)", background: "#F4EDE1" }}>
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: 2 }}>Current ({submission.payload?.field})</div>
            <div style={{ fontSize: "0.875rem", color: "#1B1511" }}>{submission.payload?.currentValue || "—"}</div>
          </div>
          <div style={{ padding: "8px 12px", borderRadius: "var(--radius-sharp)", background: "#EAFAF1" }}>
            <div style={{ fontSize: "0.875rem", color: "#2F6B5A", marginBottom: 2 }}>Proposed</div>
            <div style={{ fontSize: "0.875rem", color: "#1B1511", fontWeight: 600 }}>{submission.payload?.proposedValue}</div>
          </div>
        </div>
      )}

      {submission.type === "new_word" && (
        <div style={{ padding: "10px 14px", borderRadius: "var(--radius-sharp)", background: "#F4EDE1", marginBottom: 10, fontSize: "0.875rem", color: "#1B1511", display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}>
            <div><strong>{submission.payload?.romanized}</strong> {submission.payload?.traditional}</div>
            <div style={{ color: "#5E4F3E" }}>{submission.payload?.english}</div>
            {submission.payload?.partOfSpeech && <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>{submission.payload.partOfSpeech}</div>}
          </div>
          {photoUrl && (
            <img src={photoUrl} alt="Submitted word photo" style={{ width: 88, height: 88, objectFit: "cover", borderRadius: 8, border: "1px solid var(--rule)", flexShrink: 0 }} />
          )}
        </div>
      )}

      {submission.type === "usage_example" && (
        <div style={{ padding: "10px 14px", borderRadius: "var(--radius-sharp)", background: "#F4EDE1", marginBottom: 10, fontSize: "0.875rem", color: "#1B1511" }}>
          &quot;{submission.payload?.exampleText}&quot;
          {submission.payload?.translation && <div style={{ color: "#5E4F3E", fontSize: "0.875rem" }}>{submission.payload.translation}</div>}
        </div>
      )}

      {submission.payload?.source === "guest" && (
        <div style={{ padding: "8px 12px", borderRadius: "var(--radius-sharp)", background: "#FEF9E7", border: "1px solid #D4860B30", color: "#5E4F3E", fontSize: "0.875rem", marginBottom: 10, lineHeight: 1.5 }}>
          Recorded by a guest without an account (they said they are 18 or older).
          Reject it if you hear a child, someone else in the background, or anything that isn&apos;t this word.
          Approving makes it public only if they said everyone can hear their voice; otherwise it&apos;s kept for checking only.
        </div>
      )}
      {submission.payload?.source === "family_link" && (
        <div style={{ padding: "8px 12px", borderRadius: "var(--radius-sharp)", background: "#FEF9E7", border: "1px solid #D4860B30", color: "#5E4F3E", fontSize: "0.875rem", marginBottom: 10, lineHeight: 1.5 }}>
          Recorded by an older family member through a family link (they said they are 18 or older).
          Reject it if you hear a child, someone else in the background, or anything that isn&apos;t this word.
          Approving makes it public only if the speaker said everyone can hear their voice; otherwise it&apos;s kept for checking only.
        </div>
      )}

      {/* A recording on its own, or one that came with a new word */}
      {(submission.type === "pronunciation_audio" || (submission.type === "new_word" && submission.payload?.audioClipId)) && (
        <div style={{ padding: "10px 14px", borderRadius: "var(--radius-sharp)", background: "#F4EDE1", marginBottom: 10, display: "flex", alignItems: "center", gap: 10 }}>
          <audio ref={audioElRef} src={audioUrl || undefined} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} onEnded={() => setIsPlaying(false)} />
          <button onClick={handlePlayPending} disabled={audioLoading}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: "var(--radius-sharp)", background: "#2F6B5A", color: "white", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
            {isPlaying ? <Pause size={13} /> : <Play size={13} />} {audioLoading ? "Loading…" : isPlaying ? "Pause" : "Play"}
          </button>
          {submission.duration_ms && (
            <span style={{ fontSize: "0.875rem", color: "#5E4F3E" }}>{(submission.duration_ms / 1000).toFixed(1)}s</span>
          )}
        </div>
      )}

      {submission.type === "interpretation" && (
        <div style={{ padding: "10px 14px", borderRadius: "var(--radius-sharp)", background: "#F4EDE1", marginBottom: 10, fontSize: "0.875rem", color: "#1B1511" }}>
          {submission.payload?.meaning}
        </div>
      )}

      {submission.type === "error_flag" && (
        <div style={{ padding: "10px 14px", borderRadius: "var(--radius-sharp)", background: "#FDEDEC", marginBottom: 10, fontSize: "0.875rem", color: "#1B1511" }}>
          {submission.payload?.description}
          {submission.word_id && (
            <div style={{ marginTop: 8 }}>
              <a href={`/dictionary?word=${encodeURIComponent(submission.word_id)}`} target="_blank" rel="noopener noreferrer"
                style={{ fontSize: "0.875rem", fontWeight: 600, color: "#A3271F" }}>
                View reported entry →
              </a>
              <span style={{ fontSize: "0.875rem", color: "#6E5B46" }}> — remove any contribution directly from there if it needs to come down</span>
            </div>
          )}
        </div>
      )}

      {submission.payload?.contextNote && (
        <div style={{ fontSize: "0.875rem", color: "#6E5B46", fontStyle: "italic", marginBottom: 10 }}>Context: {submission.payload.contextNote}</div>
      )}
      {submission.reason && (
        <div style={{ fontSize: "0.875rem", color: "#6E5B46", marginBottom: 10 }}>Reason: {submission.reason}</div>
      )}

      {rejecting && (
        <textarea value={note} onChange={e => setNote(e.target.value)} rows={2}
          placeholder="Optional note for the submitter..."
          className="input" style={{ marginBottom: 10, resize: "vertical", padding: 10, fontSize: "0.875rem" }} />
      )}

      <div style={{ display: "flex", gap: 8 }}>
        {rejecting ? (
          <>
            <button onClick={() => setRejecting(false)} disabled={busy}
              style={{ flex: 1, padding: "9px", borderRadius: "var(--radius-sharp)", background: "#F5F0EA", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", color: "#5E4F3E" }}>
              Cancel
            </button>
            <button onClick={() => handle('reject')} disabled={busy}
              style={{ flex: 1, padding: "9px", borderRadius: "var(--radius-sharp)", background: "#A3271F", color: "white", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
              Confirm Reject
            </button>
          </>
        ) : (
          <>
            <button onClick={() => setRejecting(true)} disabled={busy}
              style={{ flex: 1, padding: "9px", borderRadius: "var(--radius-sharp)", background: "#FDEDEC", color: "#A3271F", border: "1px solid #A3271F40", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
              Reject
            </button>
            <button onClick={() => handle('accept')} disabled={busy}
              style={{ flex: 1, padding: "9px", borderRadius: "var(--radius-sharp)", background: "#2F6B5A", color: "white", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
              Accept
            </button>
          </>
        )}
      </div>
    </div>
  );
}
