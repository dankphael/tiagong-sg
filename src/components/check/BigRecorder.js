'use client';

import { useEffect, useRef, useState } from "react";
import { Mic, Square, RotateCcw, Send, Play, AlertCircle, Scissors } from "lucide-react";
import { RecordMicIcon } from "@/components/icons";
import { analyzeAndTrimAudio, formatTimer, startLevelMeter } from "@/lib/audioProcess";

// Shared studio recorder for /record/[id], /r/[token], /check, and MicTestCard.
// - Live recording timer (m:ss.d / max) + pulsing REC indicator + live waveform bars.
// - Automatically checks for distinct spoken articulation (rejects silent or flat
//   white-noise recordings with a clear bilingual prompt).
// - Automatically trims leading & trailing silence / white noise before preview & upload.
// - Calls onSend({ base64, mimeType, durationMs, trimmedMs, url }).

const MAX_MS = 10_000;
const BAR_COUNT = 22;
const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

function pickMimeType() {
  if (typeof MediaRecorder === "undefined") return null;
  return MIME_CANDIDATES.find(c => MediaRecorder.isTypeSupported?.(c)) ?? "";
}

export const bigButton = {
  width: "100%", minHeight: 68, borderRadius: "var(--radius-word-inner)", border: "none", fontFamily: "inherit",
  fontSize: "1.25rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
  gap: 12, cursor: "pointer", lineHeight: 1.25, padding: "12px 18px", textAlign: "center",
};

export default function BigRecorder({ prompt, onSend, sending, local = false, maxMs = MAX_MS, afterTest = null, checkSound = false, micHelp = null, onChange = null, note = null, startLabel = null, playLabel = null }) {
  const [state, setState] = useState("idle"); // idle | asking | recording | processing | review | error
  const [clip, setClip] = useState(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [levels, setLevels] = useState(() => new Array(BAR_COUNT).fill(0.1));
  const [error, setError] = useState(null);
  const [errorDetail, setErrorDetail] = useState(null); // { zh, en } for speech-detection failures
  const [problem, setProblem] = useState(null); // "blocked" | "unsupported"
  const [heard, setHeard] = useState(false); // local test: sound came through

  const recRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const startRef = useRef(0);
  const stopTimeoutRef = useRef(null);
  const tickIntervalRef = useRef(null);
  const stopMeterRef = useRef(null);
  const audioRef = useRef(null);
  const activeRunRef = useRef(0);

  function cleanupRecording() {
    clearTimeout(stopTimeoutRef.current);
    clearInterval(tickIntervalRef.current);
    stopMeterRef.current?.();
    stopMeterRef.current = null;
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
  }

  useEffect(() => () => {
    cleanupRecording();
    if (clip?.url) URL.revokeObjectURL(clip.url);
  }, [clip]);

  useEffect(() => {
    onChange?.(state, state === "review" ? clip : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, clip]);

  async function start() {
    setError(null);
    setErrorDetail(null);
    setProblem(null);
    setHeard(false);
    setElapsedMs(0);
    setLevels(new Array(BAR_COUNT).fill(0.1));

    const mimeType = pickMimeType();
    if (mimeType === null || !navigator.mediaDevices?.getUserMedia) {
      setState("error");
      setProblem("unsupported");
      setError("这部手机不能录音。/ This phone can't record here.");
      return;
    }

    const runId = ++activeRunRef.current;

    try {
      setState("asking");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (runId !== activeRunRef.current) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      streamRef.current = stream;
      const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      rec.ondataavailable = e => { if (e.data.size) chunksRef.current.push(e.data); };
      rec.onstop = async () => {
        const rawDurationMs = Math.min(Date.now() - startRef.current, maxMs);
        cleanupRecording();
        const rawBlob = new Blob(chunksRef.current, { type: rec.mimeType || mimeType || "audio/webm" });
        setState("processing");

        const processed = await analyzeAndTrimAudio(rawBlob, rawDurationMs);
        if (runId !== activeRunRef.current) return;

        if (!processed.ok) {
          setClip(null);
          setHeard(false);
          setErrorDetail({ zh: processed.errorZh, en: processed.errorEn });
          setState("idle");
          return;
        }

        const url = URL.createObjectURL(processed.blob);
        setClip({
          base64: local ? null : processed.base64,
          mimeType: processed.mimeType,
          durationMs: processed.durationMs,
          originalDurationMs: processed.originalDurationMs,
          trimmedMs: processed.trimmedMs,
          url,
        });
        if (local) setHeard(true);
        setState("review");
        setTimeout(() => audioRef.current?.play().catch(() => {}), 60);
      };

      recRef.current = rec;
      startRef.current = Date.now();
      rec.start();
      setState("recording");
      stopMeterRef.current = startLevelMeter(stream, setLevels, BAR_COUNT);
      tickIntervalRef.current = setInterval(() => {
        setElapsedMs(Math.min(Date.now() - startRef.current, maxMs));
      }, 100);
      stopTimeoutRef.current = setTimeout(stop, maxMs);
    } catch (err) {
      cleanupRecording();
      setState("error");
      if (err?.name === "NotAllowedError" || err?.name === "SecurityError") setProblem("blocked");
      setError(local
        ? "手机没有让我们使用麦克风。请在浏览器的设置里允许使用麦克风，再试一次。/ Your phone didn't let us use the microphone. Allow it in your browser's settings, then try again."
        : "请允许使用麦克风。/ Please allow the microphone.");
    }
  }

  function stop() {
    clearTimeout(stopTimeoutRef.current);
    clearInterval(tickIntervalRef.current);
    if (recRef.current?.state === "recording") recRef.current.stop();
  }

  function again() {
    if (clip?.url) URL.revokeObjectURL(clip.url);
    setClip(null);
    setHeard(false);
    setError(null);
    setErrorDetail(null);
    setElapsedMs(0);
    setLevels(new Array(BAR_COUNT).fill(0.1));
    setState("idle");
  }

  const progressPct = Math.min(100, (elapsedMs / maxMs) * 100);
  const maxSecLabel = formatTimer(maxMs);

  return (
    <div className="big-rec">
      {prompt && <div className="big-rec-prompt">{prompt}</div>}

      {state === "recording" && (
        <div className="big-rec-live" role="status" aria-live="off">
          <div className="big-rec-live-head">
            <span className="big-rec-badge">
              <span className="big-rec-dot" aria-hidden="true" />
              <span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)" }}>正在录音</span> · REC
            </span>
            <span className="big-rec-timer">
              {formatTimer(elapsedMs)} <span className="big-rec-timer-max">/ {maxSecLabel}</span>
            </span>
          </div>
          <div className="big-rec-wave" aria-hidden="true">
            {levels.map((lv, i) => (
              <span key={i} style={{ transform: `scaleY(${lv.toFixed(3)})` }} />
            ))}
          </div>
          <div className="big-rec-progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${(progressPct / 100).toFixed(4)})` }} />
          </div>
        </div>
      )}

      {state === "processing" && (
        <div role="status" className="big-rec-status">
          <span lang="zh-Hans" style={{ display: "block", fontFamily: "var(--font-chinese)" }}>正在检查和整理录音…</span>
          Checking speech &amp; trimming silence…
        </div>
      )}

      {state !== "review" && state !== "processing" && (
        <button
          type="button"
          onClick={state === "recording" ? stop : start}
          disabled={state === "asking"}
          className={`big-rec-btn${state === "recording" ? " big-rec-btn--stop" : startLabel ? " big-rec-btn--outline" : " big-rec-btn--start"}`}
        >
          {state === "recording" ? (
            <>
              <Square size={24} fill="currentColor" aria-hidden="true" />
              <span>
                <span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)" }}>停止录音</span> · Stop
              </span>
            </>
          ) : startLabel ? (
            <><RecordMicIcon size={24} /> {startLabel}</>
          ) : (
            <>
              <span className="big-rec-mic-circle" aria-hidden="true"><Mic size={26} /></span>
              <span className="big-rec-btn-copy">
                <span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)" }}>{local ? "试一试" : "按一下开始说"}</span>
                <span>{local ? "Try it" : "Tap and speak"}</span>
              </span>
            </>
          )}
        </button>
      )}

      {state === "idle" && !startLabel && (
        <p className="big-rec-hint">
          Up to {Math.round(maxMs / 1000)}s · Leading &amp; trailing silence is trimmed automatically
        </p>
      )}

      {state === "asking" && (
        <div role="status" className="big-rec-status">
          <span lang="zh-Hans" style={{ display: "block", fontFamily: "var(--font-chinese)" }}>手机问您的时候，请按“允许”。</span>
          Allow the microphone when your phone asks.
        </div>
      )}

      {state !== "review" && note}

      {state === "review" && clip && (
        <div className="big-rec-review">
          <div className="big-rec-review-meta">
            <span className="big-rec-dur">{(clip.durationMs / 1000).toFixed(1)}s</span>
            {clip.trimmedMs >= 200 && (
              <span className="big-rec-trimmed">
                <Scissors size={13} aria-hidden="true" /> Trimmed {(clip.trimmedMs / 1000).toFixed(1)}s of silence
              </span>
            )}
          </div>
          <audio ref={audioRef} src={clip.url} controls className="big-rec-audio" />
          {playLabel && (
            <button type="button" onClick={() => { const a = audioRef.current; if (a) { a.currentTime = 0; a.play().catch(() => {}); } }}
              style={{ ...bigButton, minHeight: 54, fontSize: "1.0625rem", background: "var(--folio)", color: "#1B1511", border: "1.5px solid var(--rule)" }}>
              <Play size={18} fill="currentColor" aria-hidden="true" /> {playLabel}
            </button>
          )}
          {note}
          <div className="big-rec-actions">
            {!local && (
              <button type="button" onClick={() => onSend(clip)} disabled={sending}
                className="big-rec-btn big-rec-btn--send" style={{ opacity: sending ? 0.65 : 1 }}>
                <Send size={20} aria-hidden="true" />
                <span>{sending ? "保存中… Saving…" : "发送保存 · Save"}</span>
              </button>
            )}
            <button type="button" onClick={again} disabled={sending}
              className="big-rec-btn big-rec-btn--outline">
              <RotateCcw size={20} aria-hidden="true" />
              <span>{local ? "再试一次 · Try again" : "再录 · Record again"}</span>
            </button>
          </div>
          {local && heard && afterTest}
        </div>
      )}

      {errorDetail && (
        <div role="alert" className="big-rec-alert">
          <AlertCircle size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <span lang="zh-Hans" style={{ display: "block", fontFamily: "var(--font-chinese)", fontWeight: 700, marginBottom: 4 }}>{errorDetail.zh}</span>
            <span>{errorDetail.en}</span>
          </div>
        </div>
      )}

      {problem && micHelp ? micHelp(problem) : error && (
        <div role="alert" className="big-rec-alert">
          <AlertCircle size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
