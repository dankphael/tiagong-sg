'use client';

import { useState, useEffect, useRef } from "react";
import { Mic, Square, Play, Pause, RotateCcw, Upload, Scissors } from "lucide-react";
import ConsentNote from "@/components/ConsentNote";
import { useApp } from "@/components/AppProvider";
import { analyzeAndTrimAudio, formatTimer, startLevelMeter } from "@/lib/audioProcess";

const MAX_DURATION_MS = 10_000;
const BAR_COUNT = 18;
const CONSENT_KEY = "tg_record_consent_v1";
const MAX_BASE64_CHARS = 1_400_000; // keep in sync with server's MAX_AUDIO_BASE64_CHARS
const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

function pickMimeType() {
  if (typeof MediaRecorder === "undefined") return null;
  for (const candidate of MIME_CANDIDATES) {
    if (MediaRecorder.isTypeSupported?.(candidate)) return candidate;
  }
  return "";
}

function detectRecordSupport() {
  return !!(navigator.mediaDevices?.getUserMedia && typeof window.MediaRecorder !== "undefined");
}

function readAudioDuration(url) {
  return new Promise(resolve => {
    const probe = document.createElement("audio");
    probe.preload = "metadata";
    probe.onloadedmetadata = () => resolve(Number.isFinite(probe.duration) ? probe.duration * 1000 : null);
    probe.onerror = () => resolve(null);
    probe.src = url;
  });
}

// In-browser pronunciation contributor: record (max 10s) or upload an audio
// file, validate distinct speech articulation, auto-trim front & end silence,
// then preview → re-record/choose another. Calls
// onAudioReady({ base64, mimeType, durationMs }) once a clip is ready.
export default function AudioRecorder({ onAudioReady, onClear }) {
  const { currentUser } = useApp();
  const voicePrivate = currentUser?.voicePrivate || null;
  const [recordSupported, setRecordSupported] = useState(false);
  const [consentOk, setConsentOk] = useState(() => {
    try { return typeof window === "undefined" || localStorage.getItem(CONSENT_KEY) === "1"; } catch { return true; }
  });
  const [permissionError, setPermissionError] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [levels, setLevels] = useState(() => new Array(BAR_COUNT).fill(0.1));
  const [previewUrl, setPreviewUrl] = useState(null);
  const [clipMeta, setClipMeta] = useState(null); // { durationMs, trimmedMs }
  const [audioSource, setAudioSource] = useState(null); // 'record' | 'upload'
  const [isPlaying, setIsPlaying] = useState(false);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const stopMeterRef = useRef(null);
  const startTimeRef = useRef(0);
  const audioElRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setRecordSupported(detectRecordSupport());
    return () => {
      stopStream();
      if (timerRef.current) clearInterval(timerRef.current);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopStream() {
    stopMeterRef.current?.();
    stopMeterRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }

  async function finalizeBlob(rawBlob, fallbackDurationMs, source) {
    setProcessing(true);
    const processed = await analyzeAndTrimAudio(rawBlob, fallbackDurationMs);
    setProcessing(false);

    if (!processed.ok) {
      setUploadError(processed.errorEn);
      onClear?.();
      return;
    }
    if (processed.base64.length > MAX_BASE64_CHARS) {
      setUploadError("This clip is too large — please keep it under 10 seconds.");
      onClear?.();
      return;
    }

    const url = URL.createObjectURL(processed.blob);
    setPreviewUrl(url);
    setClipMeta({ durationMs: processed.durationMs, trimmedMs: processed.trimmedMs });
    setAudioSource(source);
    onAudioReady({ base64: processed.base64, mimeType: processed.mimeType, durationMs: processed.durationMs });
  }

  async function startRecording() {
    setPermissionError(null);
    setUploadError(null);
    setLevels(new Array(BAR_COUNT).fill(0.1));
    const mimeType = pickMimeType();
    if (mimeType === null) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = () => {
        const rawDurationMs = Math.min(Date.now() - startTimeRef.current, MAX_DURATION_MS);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || "audio/webm" });
        stopStream();
        finalizeBlob(blob, rawDurationMs, "record");
      };

      startTimeRef.current = Date.now();
      recorder.start();
      setRecording(true);
      setElapsedMs(0);
      stopMeterRef.current = startLevelMeter(stream, setLevels, BAR_COUNT);
      timerRef.current = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        setElapsedMs(Math.min(elapsed, MAX_DURATION_MS));
        if (elapsed >= MAX_DURATION_MS) stopRecording();
      }, 100);
    } catch (e) {
      console.error("Microphone access failed:", e);
      stopStream();
      setPermissionError("Microphone access was denied. Check your browser's site permissions and try again.");
    }
  }

  function stopRecording() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  }

  function reRecord() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setClipMeta(null);
    setAudioSource(null);
    setIsPlaying(false);
    onClear?.();
    startRecording();
  }

  function chooseAnotherFile() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setClipMeta(null);
    setAudioSource(null);
    setIsPlaying(false);
    onClear?.();
    fileInputRef.current?.click();
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setPermissionError(null);
    setUploadError(null);

    const probeUrl = URL.createObjectURL(file);
    const durationMs = await readAudioDuration(probeUrl);
    URL.revokeObjectURL(probeUrl);
    if (durationMs == null) {
      setUploadError("Couldn't read this file's length — please try a different format.");
      return;
    }
    if (durationMs > MAX_DURATION_MS + 1000) {
      setUploadError(`This clip is ${(durationMs / 1000).toFixed(1)}s — please choose one under ${MAX_DURATION_MS / 1000}s.`);
      return;
    }

    await finalizeBlob(file, durationMs, "upload");
  }

  function togglePlay() {
    if (!audioElRef.current) return;
    if (isPlaying) {
      audioElRef.current.pause();
    } else {
      audioElRef.current.play().catch(() => {});
    }
  }

  if (!consentOk) {
    return (
      <div style={{ marginBottom: 16 }}>
        <ConsentNote kind="full" voicePrivate={voicePrivate} onAccept={() => {
          try { localStorage.setItem(CONSENT_KEY, "1"); } catch {}
          setConsentOk(true);
        }} />
      </div>
    );
  }

  return (
    <div style={{ marginBottom: 16 }}>
      <input ref={fileInputRef} type="file" accept="audio/*" onChange={handleFileChange} style={{ display: "none" }} />
      <ConsentNote kind="short" voicePrivate={voicePrivate} style={{ marginBottom: 10 }} />

      {permissionError && (
        <div role="alert" style={{ padding: "10px 14px", borderRadius: "var(--radius-word-inner)", background: "#FDEDEC", color: "#A3271F", fontSize: "0.875rem", marginBottom: 10 }}>
          {permissionError}
        </div>
      )}
      {uploadError && (
        <div role="alert" style={{ padding: "10px 14px", borderRadius: "var(--radius-word-inner)", background: "#FDEDEC", color: "#A3271F", fontSize: "0.875rem", marginBottom: 10 }}>
          {uploadError}
        </div>
      )}

      {!previewUrl && !recording && !processing && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {recordSupported && (
            <button type="button" onClick={startRecording}
              style={{ width: "100%", padding: "14px", borderRadius: "var(--radius-word-inner)", background: "#A3271F", color: "white", border: "none", fontSize: "0.9375rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Mic size={16} /> Start Recording
            </button>
          )}
          {!recordSupported && (
            <div style={{ fontSize: "0.875rem", color: "#6E5B46" }}>
              Recording isn&apos;t available in this browser — you can still upload a clip.
            </div>
          )}
          <button type="button" onClick={() => fileInputRef.current?.click()}
            style={{
              width: "100%", padding: "12px", borderRadius: "var(--radius-word-inner)",
              background: recordSupported ? "#F5F0EA" : "#A3271F",
              color: recordSupported ? "#5E4F3E" : "white",
              border: recordSupported ? "1px solid var(--rule-subtle)" : "none",
              fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}>
            <Upload size={16} /> Upload an audio file
          </button>
        </div>
      )}

      {processing && (
        <div role="status" style={{ padding: "14px", borderRadius: "var(--radius-word-inner)", background: "var(--paper)", textAlign: "center", fontSize: "0.875rem", color: "var(--ink-2)" }}>
          Checking speech &amp; trimming silence…
        </div>
      )}

      {recording && (
        <div className="big-rec-live" style={{ marginBottom: 0 }}>
          <div className="big-rec-live-head">
            <span className="big-rec-badge">
              <span className="big-rec-dot" aria-hidden="true" /> REC
            </span>
            <span className="big-rec-timer" aria-hidden="true">
              {formatTimer(elapsedMs)} <span className="big-rec-timer-max">/ {formatTimer(MAX_DURATION_MS)}</span>
            </span>
          </div>
          <div className="big-rec-wave" style={{ height: 34 }} aria-hidden="true">
            {levels.map((lv, i) => (
              <span key={i} style={{ transform: `scaleY(${lv.toFixed(3)})` }} />
            ))}
          </div>
          <button type="button" onClick={stopRecording}
            style={{ width: "100%", minHeight: 48, marginTop: 10, padding: "10px 14px", borderRadius: "var(--radius-word-inner)", background: "#1B1511", color: "#F4EDE1", border: "none", fontSize: "1rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Square size={16} fill="currentColor" aria-hidden="true" /> <span lang="zh-Hans">停</span> Stop
          </button>
        </div>
      )}

      {previewUrl && !recording && !processing && (
        <div>
          <audio ref={audioElRef} src={previewUrl} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} onEnded={() => setIsPlaying(false)} />
          {clipMeta && (
            <div className="big-rec-review-meta" style={{ marginBottom: 8 }}>
              <span className="big-rec-dur">{(clipMeta.durationMs / 1000).toFixed(1)}s</span>
              {clipMeta.trimmedMs >= 200 && (
                <span className="big-rec-trimmed">
                  <Scissors size={13} aria-hidden="true" /> Trimmed {(clipMeta.trimmedMs / 1000).toFixed(1)}s of silence
                </span>
              )}
            </div>
          )}
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" onClick={togglePlay}
              style={{ flex: 1, padding: "12px", borderRadius: "var(--radius-word-inner)", background: "#EAFAF1", color: "#2F6B5A", border: "1px solid #2F6B5A40", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              {isPlaying ? <Pause size={14} /> : <Play size={14} />} {isPlaying ? "Playing" : "Preview"}
            </button>
            {audioSource === "upload" ? (
              <button type="button" onClick={chooseAnotherFile}
                style={{ flex: 1, padding: "12px", borderRadius: "var(--radius-word-inner)", background: "#F5F0EA", color: "#5E4F3E", border: "1px solid var(--rule-subtle)", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <Upload size={14} /> Choose a different file
              </button>
            ) : (
              <button type="button" onClick={reRecord}
                style={{ flex: 1, padding: "12px", borderRadius: "var(--radius-word-inner)", background: "#F5F0EA", color: "#5E4F3E", border: "1px solid var(--rule-subtle)", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <RotateCcw size={14} /> Re-record
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
