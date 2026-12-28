'use client';

import { useEffect, useRef, useState } from "react";
import { Mic, Square, RotateCcw, Send, Play } from "lucide-react";
import { RecordMicIcon } from "@/components/icons";

// The word-check screen's recorder (spec: ops/linguistics/review-screen.md).
// One big button: tap to start, tap to stop, stops by itself at 10 seconds.
// It plays back automatically, then "发送 Send" or "再录 Again".
// onSend({ base64, mimeType, durationMs }).
// `local`: a microphone test. The sound stays in this page's memory: there's
// no Send button and nothing is prepared for upload. `afterTest` shows once
// a test has sound in it.
// `startLabel`, `playLabel`: a test's own words for the first button and for
// playing it back. A test's buttons are outlined, so the page's own main button
// stays the only red one; a real Record is red, and Stop is dark.
// `checkSound`: before Send, say if the recording is silent. Sending still
// works, because a soft voice can be misjudged.
// `micHelp(kind)`: what to show instead of the short error when the
// microphone is "blocked" or recording is "unsupported".
// `note`: shown under the record button, and above Send once recorded.
// `onChange(state, clip)`: the page can follow along (clip once recorded).

const MAX_MS = 10_000;
const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

function pickMimeType() {
  if (typeof MediaRecorder === "undefined") return null;
  return MIME_CANDIDATES.find(c => MediaRecorder.isTypeSupported?.(c)) ?? "";
}

export const bigButton = {
  width: "100%", minHeight: 72, borderRadius: "var(--radius-sharp)", border: "none", fontFamily: "inherit",
  fontSize: "1.375rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
  gap: 12, cursor: "pointer", lineHeight: 1.25, padding: "10px 16px", textAlign: "center",
};

// Was anything heard? Checked on the phone. Unsure counts as yes.
async function hasSound(blob) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return true;
  const ctx = new Ctx();
  try {
    const data = (await ctx.decodeAudioData(await blob.arrayBuffer())).getChannelData(0);
    return data.some(v => Math.abs(v) > 0.01);
  } catch {
    return true;
  } finally {
    ctx.close().catch(() => {});
  }
}

export default function BigRecorder({ prompt, onSend, sending, local = false, maxMs = MAX_MS, afterTest = null, checkSound = false, micHelp = null, onChange = null, note = null, startLabel = null, playLabel = null }) {
  const [state, setState] = useState("idle"); // idle | recording | review | error
  const [clip, setClip] = useState(null);
  const [error, setError] = useState(null);
  const [problem, setProblem] = useState(null); // "blocked" | "unsupported"
  const [silent, setSilent] = useState(false); // checkSound: nothing was heard
  const [heard, setHeard] = useState(false); // local test: sound came through
  const recRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const startRef = useRef(0);
  const timerRef = useRef(null);
  const audioRef = useRef(null);
  const blobRef = useRef(null); // the recording on screen now

  useEffect(() => () => {
    clearTimeout(timerRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (clip?.url) URL.revokeObjectURL(clip.url);
  }, [clip]);

  useEffect(() => {
    onChange?.(state, state === "review" ? clip : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, clip]);

  async function start() {
    setError(null);
    setProblem(null);
    const mimeType = pickMimeType();
    if (mimeType === null || !navigator.mediaDevices?.getUserMedia) {
      setState("error");
      setProblem("unsupported");
      setError("这部手机不能录音。/ This phone can't record here.");
      return;
    }
    try {
      setState("asking");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      rec.ondataavailable = e => { if (e.data.size) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const durationMs = Math.min(Date.now() - startRef.current, maxMs);
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob);
        blobRef.current = blob;
        const review = base64 => {
          setClip({ base64, mimeType: blob.type, durationMs, url });
          setState("review");
          setTimeout(() => audioRef.current?.play().catch(() => {}), 50);
        };
        if (local) {
          review(null);
          hasSound(blob).then(ok => {
            setHeard(ok);
            if (!ok) setError("我们听不到声音。请把手机拿近一点，再试一次。/ We couldn't hear anything. Hold the phone closer and try again.");
          });
          return;
        }
        if (checkSound) {
          hasSound(blob).then(ok => {
            if (!ok && blobRef.current === blob) setSilent(true);
          });
        }
        const reader = new FileReader();
        reader.onloadend = () => review(String(reader.result).split(",")[1] || "");
        reader.readAsDataURL(blob);
      };
      recRef.current = rec;
      startRef.current = Date.now();
      rec.start();
      setState("recording");
      timerRef.current = setTimeout(stop, maxMs);
    } catch (err) {
      setState("error");
      if (err?.name === "NotAllowedError" || err?.name === "SecurityError") setProblem("blocked");
      setError(local
        ? "手机没有让我们使用麦克风。请在浏览器的设置里允许使用麦克风，再试一次。/ Your phone didn't let us use the microphone. Allow it in your browser's settings, then try again."
        : "请允许使用麦克风。/ Please allow the microphone.");
    }
  }

  function stop() {
    clearTimeout(timerRef.current);
    if (recRef.current?.state === "recording") recRef.current.stop();
  }

  function again() {
    if (clip?.url) URL.revokeObjectURL(clip.url);
    blobRef.current = null;
    setClip(null);
    setHeard(false);
    setSilent(false);
    setError(null);
    setState("idle");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {prompt && <div style={{ fontSize: "1.375rem", fontWeight: 700, color: "#1B1511", textAlign: "center" }}>{prompt}</div>}

      {state !== "review" && (
        <button type="button" onClick={state === "recording" ? stop : start} disabled={state === "asking"}
          style={{ ...bigButton, minHeight: startLabel ? 56 : 96, ...(startLabel ? { fontSize: "1.125rem" } : {}), ...(state === "recording" ? { background: "#1B1511", color: "#FFF8EE" } : startLabel ? { background: "transparent", color: "#1B1511", border: "1px solid var(--ink)" } : { background: "var(--vermilion)", color: "var(--folio)" }) }}>
          {state === "recording"
            ? <><Square size={28} fill="currentColor" aria-hidden="true" /> 停 Stop</>
            : startLabel ? <><RecordMicIcon size={24} /> {startLabel}</>
            : <>
                <Mic size={30} aria-hidden="true" style={{ flexShrink: 0 }} />
                <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.2 }}>
                  <span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)" }}>{local ? "试一试" : "按一下开始说"}</span>
                  <span style={{ whiteSpace: "nowrap" }}>{local ? "Try it" : "Tap and speak"}</span>
                </span>
              </>}
        </button>
      )}
      {state === "asking" && (
        <div role="status" style={{ fontSize: "1.25rem", color: "#1B1511", textAlign: "center", lineHeight: 1.5 }}>
          <span lang="zh-Hans" style={{ display: "block", fontFamily: "var(--font-chinese)" }}>手机问您的时候，请按“允许”。</span>
          Allow the microphone when your phone asks.
        </div>
      )}
      {state === "recording" && (
        <div role="status" style={{ fontSize: "1.25rem", color: "#A3271F", textAlign: "center" }}>正在录音… Recording…</div>
      )}

      {state !== "review" && note}

      {state === "review" && clip && (
        <>
          <audio ref={audioRef} src={clip.url} controls style={{ width: "100%", height: 48 }} />
          {playLabel && (
            <button type="button" onClick={() => { const a = audioRef.current; if (a) { a.currentTime = 0; a.play().catch(() => {}); } }}
              style={{ ...bigButton, minHeight: 56, fontSize: "1.125rem", background: "var(--folio)", color: "#1B1511", border: "1px solid var(--ink)" }}>
              <Play size={20} fill="currentColor" aria-hidden="true" /> {playLabel}
            </button>
          )}
          {silent && (
            <div role="alert" style={{ fontSize: "1.25rem", color: "#A3271F", lineHeight: 1.45 }}>
              <span lang="zh-Hans" style={{ display: "block", fontFamily: "var(--font-chinese)" }}>我们听不到声音。请把手机拿近一点，再录一次。如果您自己听得到，也可以发送。</span>
              We couldn&apos;t hear anything. Hold the phone closer and record again. If you can hear yourself, you can still send it.
            </div>
          )}
          {note}
          {!local && (
            <button type="button" onClick={() => onSend(clip)} disabled={sending}
              style={{ ...bigButton, background: "var(--vermilion)", color: "var(--folio)", opacity: sending ? 0.6 : 1 }}>
              <Send size={24} aria-hidden="true" /> 发送 Send
            </button>
          )}
          <button type="button" onClick={again} disabled={sending}
            style={{ ...bigButton, background: "var(--folio)", color: "#1B1511", border: "1px solid var(--ink)" }}>
            <RotateCcw size={24} aria-hidden="true" /> {local ? "再试一次 Try again" : "再录 Again"}
          </button>
          {local && heard && afterTest}
        </>
      )}

      {problem && micHelp ? micHelp(problem) : error && <div role="alert" style={{ fontSize: "1.25rem", color: "#A3271F", textAlign: "center" }}>{error}</div>}
    </div>
  );
}
