'use client';

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { Check, X, HelpCircle, Play } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import BackToSite from "@/components/BackToSite";
import BigRecorder, { bigButton } from "@/components/check/BigRecorder";
import { countRecording } from "@/lib/referralClient";

// 帮忙看字 / Check words: one word per screen for native speakers, many of
// them older (spec: ops/linguistics/review-screen.md; plan: PR #40).
// Big text, three answers, record instead of type, real recordings only
// (no computer voice). Every answer is saved as it's given, so leaving
// loses nothing. Server: api/review/*.

const CREAM = "var(--color-bg)";
const INK = "#1B1511";
const text20 = { fontSize: "1.25rem", color: INK, lineHeight: 1.45 };
const smallLink = { background: "none", border: "none", fontFamily: "inherit", fontSize: "1.25rem", color: "#5E4F3E", textDecoration: "underline", cursor: "pointer", minHeight: 48, padding: "0 8px" };

const MAIN = { background: "var(--vermilion)", color: "var(--folio)" };
// The three answers keep a colour each, so they can be told apart at a glance.
const ANSWER_STYLE = {
  correct: { background: "#2F6B5A", color: "white" },
  not_quite: { background: "#B7791F", color: "white" },
  dont_know: { background: "#6B6259", color: "white" },
};

function authHeaders(json) {
  const h = { Authorization: `Bearer ${localStorage.getItem("auth_token")}` };
  if (json) h["Content-Type"] = "application/json";
  return h;
}

// Every step has one page heading: its own question (ownHeading), or this one.
function Shell({ children, dialect, progress, ownHeading }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, background: CREAM, overflowY: "auto" }}>
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "8px 18px 40px", minHeight: "100%", display: "flex", flexDirection: "column" }}>
        <BackToSite />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 48, marginBottom: 8 }}>
          <div style={{ ...text20, fontWeight: 700 }}>{dialect ? `${dialect.chinese} ${dialect.name}` : "帮忙看字 Check words"}</div>
          {progress && <div style={{ ...text20, color: "#5E4F3E" }}>{progress}</div>}
        </div>
        {!ownHeading && <h1 className="sr-only">帮忙看字 Check words</h1>}
        {children}
      </div>
    </div>
  );
}

export default function CheckPage() {
  const { currentUser, setCurrentUser, ready } = useApp();
  const [dialectId, setDialectId] = useState(null);
  const [queue, setQueue] = useState(null); // { words, voicePublic, counted }
  const [loadError, setLoadError] = useState(null);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState("ask"); // ask | problem | fix | others | say
  const [draft, setDraft] = useState({});
  const [heard, setHeard] = useState(false);
  const [showSpelling, setShowSpelling] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [history, setHistory] = useState([]); // answer ids, newest last
  const [checkedCount, setCheckedCount] = useState(0);
  const audioRef = useRef(null);

  const dialect = dialects.find(d => d.id === dialectId);

  const load = useCallback(async (id) => {
    setLoadError(null);
    setQueue(null);
    try {
      const res = await fetch(`/api/review/queue?dialect=${id}`, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setQueue(data);
      setI(0); setPhase("ask"); setDraft({}); setHeard(false); setShowSpelling(false); setHistory([]);
    } catch {
      setLoadError("没有连上网络。/ Couldn't connect. Please try again.");
    }
  }, []);

  if (!ready) return <Shell><div style={text20}>…</div></Shell>;

  if (!currentUser) {
    return (
      <Shell>
        <p style={{ ...text20, fontSize: "1.375rem" }}>请先登入。<br />Please sign in first.</p>
        <Link href="/signin?next=/check" style={{ ...bigButton, ...MAIN, textDecoration: "none", marginTop: 16 }}>登入 Sign in</Link>
      </Shell>
    );
  }

  // 1. Which dialect: the member's own first.
  if (!dialectId) {
    const mine = new Set([...(currentUser.custodianDialects || []), ...(currentUser.dialectsKnown || []).map(d => String(d).toLowerCase())]);
    const ordered = [...dialects].sort((a, b) => (mine.has(b.id) || mine.has(b.name.toLowerCase())) - (mine.has(a.id) || mine.has(a.name.toLowerCase())));
    return (
      <Shell ownHeading>
        <h1 style={{ fontSize: "1.75rem", color: INK, margin: "8px 0 6px" }}>您讲哪一种方言？</h1>
        <p style={{ ...text20, margin: "0 0 20px" }}>Which dialect do you speak?</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {ordered.map(d => (
            <button key={d.id} type="button" onClick={() => { setDialectId(d.id); load(d.id); }}
              style={{ ...bigButton, background: "var(--folio)", color: INK, border: `1px solid ${d.color}` }}>
              {d.chinese} {d.name}
            </button>
          ))}
        </div>
        <div style={{ marginTop: "auto", paddingTop: 24, textAlign: "center" }}>
          <Link href="/" style={{ ...smallLink, display: "inline-flex", alignItems: "center" }}>停一下 Stop for now</Link>
        </div>
      </Shell>
    );
  }

  if (loadError) {
    return (
      <Shell dialect={dialect}>
        <p role="alert" style={{ ...text20, color: "#A3271F" }}>{loadError}</p>
        <button type="button" onClick={() => load(dialectId)} style={{ ...bigButton, ...MAIN, marginTop: 16 }}>再试 Try again</button>
      </Shell>
    );
  }
  if (!queue) return <Shell dialect={dialect}><div style={text20}>…</div></Shell>;

  // 2. First time: may everyone hear your voice?
  if (queue.voicePublic === null) {
    async function answerVoice(v) {
      setSaving(true);
      try {
        const res = await fetch("/api/users/voice-consent", { method: "POST", headers: authHeaders(true), body: JSON.stringify({ voicePublic: v }) });
        if (!res.ok) throw new Error();
        const saved = await res.json();
        setCurrentUser(u => (u ? { ...u, voicePrivate: saved.voicePrivate } : u));
        setQueue(q => ({ ...q, voicePublic: v }));
      } catch {
        setSaveError("没有保存。/ Not saved. Please try again.");
      } finally {
        setSaving(false);
      }
    }
    return (
      <Shell ownHeading dialect={dialect}>
        <h1 style={{ fontSize: "1.625rem", color: INK, margin: "12px 0 8px", lineHeight: 1.35 }}>可以让大家听到您的声音吗？</h1>
        <p style={{ ...text20, margin: "0 0 10px" }}>Can everyone hear your voice?</p>
        {/* The last sentence for non-adults is a promise: api/review/answer saves
            these as 'review_only', and nothing may make them public later. */}
        <p style={{ ...text20, color: "#5E4F3E", margin: "0 0 20px" }}>
          {queue.adult ? (
            <>
              按“可以”，录音一发送，大家就能听到。按“不可以”，只有检查的人能听到。如果您以前录过音，那些录音也不会再公开。<br />
              If you say Yes, anyone on tiagongSG can hear your recordings straight away. If you say No, only the people checking words can hear them. Recordings you&apos;ve already made stop being public too.
            </>
          ) : (
            <>
              您的账户没有写明您已满18岁，所以不管您按“可以”还是“不可以”，您现在录的音都只有检查的人能听到，以后也不会公开。<br />
              Your account doesn&apos;t show that you&apos;re 18 or over, so only the people checking words can hear the recordings you make now, whether you say Yes or No. They won&apos;t become public later.
            </>
          )}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <button type="button" disabled={saving} onClick={() => answerVoice(true)} style={{ ...bigButton, ...MAIN }}>可以 Yes</button>
          <button type="button" disabled={saving} onClick={() => answerVoice(false)} style={{ ...bigButton, background: "var(--folio)", color: INK, border: "1px solid var(--ink)" }}>不可以 No</button>
        </div>
        {saveError && <p role="alert" style={{ ...text20, color: "#A3271F" }}>{saveError}</p>}
      </Shell>
    );
  }

  const words = queue.words || [];

  // 4. After the set (or nothing left).
  if (i >= words.length) {
    return (
      <Shell ownHeading dialect={dialect}>
        <h1 style={{ fontSize: "2.125rem", color: INK, margin: "24px 0 8px", textAlign: "center" }}>谢谢您！</h1>
        <p style={{ ...text20, textAlign: "center", fontSize: "1.375rem" }}>
          {words.length === 0
            ? <>现在没有要看的字了。<br />There are no words to check right now.</>
            : <>您看了 {checkedCount} 个字。<br />Thank you! You checked {checkedCount} {checkedCount === 1 ? "word" : "words"}.</>}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 24 }}>
          {words.length > 0 && (
            <button type="button" onClick={() => { setCheckedCount(0); load(dialectId); }} style={{ ...bigButton, ...MAIN }}>再来十个 10 more</button>
          )}
          <Link href="/" style={{ ...bigButton, background: "var(--folio)", color: INK, border: "1px solid var(--ink)", textDecoration: "none" }}>今天到这里 Done for today</Link>
        </div>
      </Shell>
    );
  }

  const w = words[i];

  function next() {
    setI(n => n + 1); setPhase("ask"); setDraft({}); setHeard(false); setShowSpelling(false); setSaveError(null);
  }

  async function submit(answer, extra = {}) {
    setSaving(true);
    setSaveError(null);
    const clip = extra.clip;
    const body = {
      entryId: w.id, answer,
      problem: extra.problem, othersSayItToo: extra.othersSayItToo,
      heardContributionId: heard && w.listen ? w.listen.contributionId : undefined,
      ...(clip ? { audioData: clip.base64, audioMimeType: clip.mimeType, durationMs: clip.durationMs } : {}),
    };
    try {
      const res = await fetch("/api/review/answer", { method: "POST", headers: authHeaders(true), body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      if (clip) countRecording();
      setHistory(h => [...h, data.id]);
      setCheckedCount(c => c + 1);
      next();
    } catch (e) {
      setSaveError(e?.message || "没有保存。/ Not saved. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function back() {
    const last = history[history.length - 1];
    if (!last) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/review/answer/${last}`, { method: "DELETE", headers: authHeaders() });
      if (!res.ok) throw new Error();
      setHistory(h => h.slice(0, -1));
      setCheckedCount(c => Math.max(0, c - 1));
      setI(n => Math.max(0, n - 1)); setPhase("ask"); setDraft({}); setHeard(false);
    } catch {
      setSaveError("不能回去了。/ Can't go back to that one.");
    } finally {
      setSaving(false);
    }
  }

  async function listen() {
    if (!w.listen) return;
    try {
      const res = await fetch(`/api/audio/${w.listen.clipId}`, { headers: authHeaders() });
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      if (audioRef.current) { audioRef.current.src = url; await audioRef.current.play(); }
      setHeard(true);
    } catch {
      setSaveError("听不到。/ Couldn't play the recording.");
    }
  }

  const progress = `${i + 1} / ${words.length}`;
  const meaningZh = w.mandarin;

  return (
    <Shell dialect={dialect} progress={progress}>
      <audio ref={audioRef} hidden />
      <div style={{ textAlign: "center", margin: "12px 0 16px" }}>
        <div lang="zh-Hant" style={{ fontFamily: "var(--font-chinese)", fontSize: "clamp(3.5rem, 18vw, 5rem)", color: INK, lineHeight: 1.15 }}>{w.characters}</div>
        {showSpelling && <div className="romanized" style={{ fontSize: "1.5rem", color: "#5E4F3E", marginTop: 6 }}>{w.romanisation}</div>}
        {meaningZh && <div lang="zh-Hans" style={{ fontSize: "1.375rem", color: INK, marginTop: 12 }}>意思：{meaningZh}</div>}
        {w.english && <div style={{ fontSize: "1.375rem", color: "#2F6B5A", marginTop: 4 }}>“{w.english}”</div>}
      </div>

      {phase === "ask" && (
        <>
          {w.listen && (
            <button type="button" onClick={listen} style={{ ...bigButton, background: "var(--folio)", color: INK, border: "1px solid var(--ink)", marginBottom: 18 }}>
              <Play size={26} fill="currentColor" aria-hidden="true" /> 听一听 Listen
            </button>
          )}
          <p style={{ ...text20, textAlign: "center", fontSize: "1.375rem", margin: "0 0 14px" }}>
            {w.listen
              ? <>您是这样说的吗？<br />Is this how you say it?</>
              : <>{dialect.chinese}里是这样说吗？<br />Do you say this in {dialect.name}?</>}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <button type="button" disabled={saving} onClick={() => (w.listen ? submit("correct") : setPhase("say"))} style={{ ...bigButton, ...ANSWER_STYLE.correct }}>
              <Check size={28} aria-hidden="true" /> 对 Correct
            </button>
            <button type="button" disabled={saving} onClick={() => setPhase("problem")} style={{ ...bigButton, ...ANSWER_STYLE.not_quite }}>
              <X size={28} aria-hidden="true" /> 不太对 Not quite
            </button>
            <button type="button" disabled={saving} onClick={() => submit("dont_know")} style={{ ...bigButton, ...ANSWER_STYLE.dont_know }}>
              <HelpCircle size={28} aria-hidden="true" /> 不知道 Don&apos;t know
            </button>
          </div>
        </>
      )}

      {phase === "say" && (
        <>
          <BigRecorder prompt={<>请您说一遍<br />Please say it for us</>} sending={saving}
            onSend={clip => submit("correct", { clip })} />
          <button type="button" disabled={saving} onClick={() => submit("correct")} style={{ ...smallLink, marginTop: 10 }}>跳过 Skip</button>
        </>
      )}

      {phase === "problem" && (
        <>
          <p style={{ ...text20, textAlign: "center", fontSize: "1.375rem", margin: "0 0 14px" }}>哪里不对？<br />What&apos;s wrong?</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[["word", "字不对", "It's a different word"], ["sound", "读音不一样", "We say it differently"], ["meaning", "意思不对", "The meaning is wrong"]].map(([id, zh, en]) => (
              <button key={id} type="button" onClick={() => { setDraft({ problem: id }); setPhase("fix"); }}
                style={{ ...bigButton, background: "var(--folio)", color: INK, border: "1px solid #B7791F", flexDirection: "column", gap: 2 }}>
                <span>{zh}</span><span style={{ fontSize: "1.25rem", fontWeight: 600 }}>{en}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setPhase("ask")} style={{ ...smallLink, marginTop: 10 }}>返回 Back</button>
        </>
      )}

      {phase === "fix" && (
        <>
          <BigRecorder prompt={<>请说出对的说法<br />Say the right way</>} sending={saving}
            onSend={clip => { setDraft(d => ({ ...d, clip })); setPhase("others"); }} />
          <button type="button" onClick={() => setPhase("others")} style={{ ...smallLink, marginTop: 10 }}>跳过 Skip</button>
        </>
      )}

      {phase === "others" && (
        <>
          <p style={{ ...text20, textAlign: "center", fontSize: "1.375rem", margin: "0 0 14px" }}>别人也这样说吗？<br />Do other people say it the first way too?</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[[true, "会 Yes"], [false, "不会 No"], [null, "不知道 Not sure"]].map(([v, label]) => (
              <button key={label} type="button" disabled={saving}
                onClick={() => submit("not_quite", { problem: draft.problem, clip: draft.clip, othersSayItToo: v ?? undefined })}
                style={{ ...bigButton, ...(v === true ? ANSWER_STYLE.correct : v === false ? ANSWER_STYLE.not_quite : ANSWER_STYLE.dont_know) }}>
                {label}
              </button>
            ))}
          </div>
        </>
      )}

      {saveError && <p role="alert" style={{ ...text20, color: "#A3271F", textAlign: "center" }}>{saveError}</p>}

      <div style={{ marginTop: "auto", paddingTop: 24, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 4 }}>
        {history.length > 0 && phase === "ask"
          ? <button type="button" onClick={back} disabled={saving} style={smallLink}>上一个 Back</button>
          : <span />}
        <button type="button" onClick={() => setShowSpelling(s => !s)} style={smallLink}>拼音 spelling</button>
        <Link href="/" style={{ ...smallLink, display: "inline-flex", alignItems: "center" }}>停一下 Stop for now</Link>
      </div>
    </Shell>
  );
}
