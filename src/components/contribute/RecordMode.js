'use client';

import Link from "next/link";
import { useState, useMemo, useEffect } from "react";
import { ArrowLeft, SkipForward, Send } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import { CONTRIB_XP } from "@/data/contribRules";
import { postContribution, useContribXpFeedback } from "@/lib/contribute";
import AudioRecorder from "@/components/AudioRecorder";
import DialectSeal from "@/components/DialectSeal";

const DIALECT_KEY = "tiagong_contrib_dialect";
const XP = CONTRIB_XP.pronunciation_audio;
const hasRecording = (overlay, id) => (overlay?.variants?.[id] || []).some(v => v.variant_type === "pronunciation");

// Record mode: one word at a time from the words that have no recording
// yet. Record, send, and the next word appears, so a fluent speaker can
// give voice to several words in a couple of minutes.
export default function RecordMode({ onExit }) {
  const { apiWords, overlay, loadDictionary, refreshOverlay, currentUser } = useApp();
  useEffect(() => { loadDictionary(); }, [loadDictionary]);
  const giveXp = useContribXpFeedback();

  const preferred = dialects.find(d => d.name === currentUser?.languageInterest)?.id;
  const [dialect, setDialect] = useState(() =>
    (typeof window !== "undefined" && localStorage.getItem(DIALECT_KEY)) || preferred || "hokkien");
  const [done, setDone] = useState([]);     // word ids recorded this session
  const [skipped, setSkipped] = useState([]);
  const [clip, setClip] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [sessionXp, setSessionXp] = useState(0);

  const queue = useMemo(() => apiWords.filter(w =>
    w.dialect === dialect && w.headword?.romanized && !hasRecording(overlay, w.id) && !done.includes(w.id) && !skipped.includes(w.id)
  ), [apiWords, overlay, dialect, done, skipped]);
  const word = queue[0];

  function chooseDialect(id) {
    setDialect(id); localStorage.setItem(DIALECT_KEY, id);
    setClip(null); setError(null);
  }

  function skip() {
    setSkipped(s => [...s, word.id]);
    setClip(null); setError(null);
  }

  async function send() {
    if (!clip || !word) return;
    setSending(true); setError(null);
    const res = await postContribution({
      type: "pronunciation_audio", wordId: word.id, dialect: word.dialect,
      payload: { contextNote: "" },
      audioData: clip.base64, audioMimeType: clip.mimeType, durationMs: clip.durationMs,
    });
    setSending(false);
    if (!res.ok) { setError(res.error); return; }
    giveXp(res.data, currentUser?.voicePrivate ? "recording sent" : "recording published");
    setSessionXp(x => x + (res.data.xpAwarded || 0));
    setDone(d => [...d, word.id]);
    setClip(null);
    refreshOverlay();
  }

  return (
    <section className="card flow-card" aria-labelledby="record-title">
      <div className="flow-head">
        <button type="button" className="flow-back" onClick={onExit}><ArrowLeft size={16} aria-hidden /> All tasks</button>
        <div className="record-tally" aria-live="polite">
          {done.length > 0 ? <>{done.length} recorded{sessionXp > 0 ? ` · +${sessionXp} points` : ""}</> : "Record mode"}
        </div>
      </div>

      <h2 id="record-title" tabIndex={-1} className="flow-title">Give these words a voice</h2>
      <div className="chip-row" role="group" aria-label="Dialect" style={{ justifyContent: "flex-start", marginBottom: 18 }}>
        {dialects.map(d => (
          <button key={d.id} type="button" className="filter-chip" aria-pressed={dialect === d.id} onClick={() => chooseDialect(d.id)}>{d.name}</button>
        ))}
      </div>

      {apiWords.length === 0 ? (
        <div className="shimmer" style={{ height: 160, borderRadius: "var(--radius-sharp)", background: "#EBE1CF" }} />
      ) : !word ? (
        <div className="record-word" style={{ textAlign: "center" }}>
          <p style={{ margin: 0 }}>
            {done.length > 0 ? "That's every word we had in this dialect. Thank you!" : "Every word in this dialect already has a recording."} Try another dialect above.
          </p>
        </div>
      ) : (
        <div key={word.id}>
          <div className="record-word">
            <DialectSeal dialect={dialect} size={36} />
            <div>
              <div className="record-word-roman romanized">{word.headword.romanized}</div>
              {word.headword?.traditional && <div className="record-word-cn" lang="zh">{word.headword.traditional}</div>}
              <div className="record-word-meaning">{word.definitions?.[0]?.english}</div>
            </div>
          </div>
          <AudioRecorder onAudioReady={setClip} onClear={() => setClip(null)} />
          {error && <div role="alert" className="flow-error">{error}</div>}
          <div className="flow-actions">
            <button type="button" className="btn-primary" onClick={send} disabled={!clip || sending}>
              <Send size={16} aria-hidden /> {sending ? "Sending…" : "Send and next word"}
            </button>
            <button type="button" className="btn-secondary" onClick={skip} disabled={sending}>
              <SkipForward size={16} aria-hidden />{" "}I don&apos;t know this one
            </button>
          </div>
          <p className="flow-hint">{queue.length} word{queue.length === 1 ? "" : "s"} in {dialects.find(d => d.id === dialect)?.name} still need a voice.</p>
        </div>
      )}

      <p className="flow-hint">
        Not sure how it&apos;s spelled? That&apos;s fine: your voice matters most. <Link href="/how-we-write">How we write dialects</Link>
      </p>
      <p className="flow-xp">
        Each recording earns <strong>+{XP.now} points</strong> now{currentUser?.voicePrivate ? "" : <> and <strong>+{XP.confirmed}</strong> when someone upvotes it</>}. Your first contribution each day keeps your streak going.
      </p>
    </section>
  );
}
