'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import BigRecorder, { bigButton } from "@/components/check/BigRecorder";
import NicknameField from "@/components/record/NicknameField";
import SprintRecordings, { JumpToRecordings } from "@/components/sprint/SprintRecordings";
import TextSizeButtons from "@/components/record/TextSizeButtons";
import MeaningZh from "@/components/record/MeaningZh";
import UncheckedNote from "@/components/record/UncheckedNote";
import PrivateVoiceNote from "@/components/PrivateVoiceNote";
import { useTextScale } from "@/lib/useTextScale";
import { CONTACT_EMAIL } from "@/lib/contact";
import { countRecording } from "@/lib/referralClient";

// One word to record, for /record/<word id> (elder-first plan item 3).
// - Signed in: record and send as a normal recording (POST /api/contributions).
// - Guest: hello and 18+ consent → "Can everyone hear your voice?" →
//   record → thank you, with a one-time delete code and a Delete button
//   (POST /api/record/[id]; held for review, never public until approved).

const CREAM = "#FFF8EE";
const INK = "#1B1511";
const GUEST_KEY = "tg_guest_recordings"; // { [contributionId]: deleteToken }
const zh = { fontFamily: "var(--font-chinese)" };
const outline = { ...bigButton, background: "white", color: INK, border: "2px solid #CDBFA8" };

function readGuest() { try { return JSON.parse(localStorage.getItem(GUEST_KEY) || "{}") || {}; } catch { return {}; } }
function writeGuest(m) { try { localStorage.setItem(GUEST_KEY, JSON.stringify(m)); } catch {} }

export default function RecordWord({ word, dialect }) {
  const { currentUser, ready, refreshOverlay } = useApp();
  const [screen, setScreen] = useState(null); // null → chosen from sign-in state
  const [voicePublic, setVoicePublic] = useState(null);
  const [nickname, setNickname] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(null); // { id, deleteToken } for guests; { member: true } otherwise
  const [deleted, setDeleted] = useState(false);
  const [scale, setScale] = useTextScale();
  const [copied, setCopied] = useState(null); // true | false (couldn't copy)
  const [nextHref, setNextHref] = useState(undefined); // undefined: still looking; null: none left
  const t20 = { fontSize: 20 * scale, color: INK, lineHeight: 1.5, margin: "0 0 12px" };

  const current = screen || (currentUser ? "word" : "hello");

  // The next word for the thank-you screen. A guest who has used today's
  // recordings isn't sent on to a word they can't record.
  const lookForNext = screen === "thanks" && !(saved?.left <= 0);
  useEffect(() => {
    if (!lookForNext) return;
    let live = true;
    fetch(`/api/record/next?dialect=${encodeURIComponent(dialect.id)}&after=${encodeURIComponent(word.id)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (live) setNextHref(d?.href || null); })
      .catch(() => { if (live) setNextHref(null); });
    return () => { live = false; };
  }, [lookForNext, dialect.id, word.id]);

  async function sendMember(clip) {
    setSending(true); setError(null);
    try {
      const res = await fetch("/api/contributions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
        body: JSON.stringify({ type: "pronunciation_audio", wordId: word.id, dialect: dialect.id, payload: {}, audioData: clip.base64, audioMimeType: clip.mimeType, durationMs: clip.durationMs }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) { setError(d.error || "没有保存。Not saved. Please try again."); return; }
      countRecording();
      setSaved({ member: true, isPublic: d.status === "published" });
      refreshOverlay();
      setScreen("thanks");
    } catch {
      setError("没有保存。Not saved. Please try again.");
    } finally {
      setSending(false);
    }
  }

  async function sendGuest(clip) {
    setSending(true); setError(null);
    try {
      const res = await fetch(`/api/record/${encodeURIComponent(word.id)}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adult: true, voicePublic, dialect: dialect.id, nickname: nickname.trim() || null, audioData: clip.base64, audioMimeType: clip.mimeType, durationMs: clip.durationMs }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.status === 503) { setScreen("full"); return; }
      if (res.status === 429) { setScreen("limit"); return; }
      if (res.status === 409) { setScreen("enough"); return; }
      if (!res.ok) throw new Error();
      countRecording();
      writeGuest({ ...readGuest(), [d.id]: d.deleteToken });
      setSaved({ id: d.id, deleteToken: d.deleteToken, left: d.left });
      setScreen("thanks");
    } catch {
      setError("没有保存。Not saved. Please try again.");
    } finally {
      setSending(false);
    }
  }

  async function copyCode() {
    const code = `${saved.id}-${saved.deleteToken}`;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // Some in-app browsers block the clipboard API: select and copy.
      const box = document.createElement("textarea");
      box.value = code; box.readOnly = true;
      box.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
      document.body.appendChild(box);
      box.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch {}
      box.remove();
      setCopied(ok);
    }
  }

  async function deleteGuest() {
    setSending(true); setError(null);
    try {
      const res = await fetch(`/api/record/guest/${saved.id}`, {
        method: "DELETE", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: saved.deleteToken }),
      });
      if (!res.ok) throw new Error();
      const m = readGuest(); delete m[saved.id]; writeGuest(m);
      setDeleted(true);
    } catch {
      setError("没有删除。Not deleted. Please try again.");
    } finally {
      setSending(false);
    }
  }

  let body;
  if (!ready) {
    body = <p style={t20}>请稍等… Loading…</p>;
  } else if (current === "hello") {
    body = (
      <>
        <h1 style={{ ...t20, fontSize: 28 * scale, fontWeight: 700 }}><span style={zh}>请您说一遍</span> Say this word for us</h1>
        <div style={{ textAlign: "center", background: "white", border: "2px solid #EBE1CF", borderRadius: 16, padding: "12px 14px", marginBottom: 14 }}>
          <div lang="zh-Hant" style={{ ...zh, fontSize: 48 * scale, fontWeight: 700, color: INK, lineHeight: 1.2, wordBreak: "break-all" }}>{word.characters}</div>
          <MeaningZh word={word} scale={scale} />
          <div style={{ fontSize: 20 * scale, color: "#2F6B5A", fontWeight: 600, marginTop: 4 }}>{word.english}</div>
        </div>
        {word.conceptId && <JumpToRecordings wordId={word.id} dialect={dialect.id} style={{ fontSize: 18 * scale, marginBottom: 14 }} />}
        <p style={t20}>
          <span style={{ ...zh, display: "block" }}>请用{dialect.chinese}说这个词，帮大家学方言。</span>
          Say this word in {dialect.chinese} {dialect.name} to help people learn the dialect.
        </p>
        <ul style={{ ...t20, paddingLeft: 24, display: "flex", flexDirection: "column", gap: 10 }}>
          <li>
            <span style={{ ...zh, display: "block" }}>检查的人会先听。检查的人通过后，而且您同意，大家才能听到。</span>
            A checker listens first. Everyone can hear it only after a checker approves it, and only if you say yes.
          </li>
          <li>
            <span style={{ ...zh, display: "block" }}>不会显示您的名字，只写「A tiagongSG visitor」。您也可以在下面加一个名字。</span>
            Your name isn&apos;t shown. It says &quot;A tiagongSG visitor&quot;. You can add a name below if you like.
          </li>
          <li>
            <span style={{ ...zh, display: "block" }}>录完以后，您可以马上删除，也会拿到一个删除码。</span>
            You can delete it straight after, and you get a delete code.
          </li>
        </ul>
        <NicknameField value={nickname} onChange={setNickname} scale={scale} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
          <button type="button" onClick={() => setScreen("voice")} style={{ ...bigButton, background: "#2F6B5A", color: "white", fontSize: 22 * scale }}>
            <span><span style={zh}>我已满18岁，同意</span><br />I&apos;m 18 or older and I agree</span>
          </button>
          <button type="button" onClick={() => setScreen("child")} style={{ ...outline, fontSize: 22 * scale }}>
            <span><span style={zh}>我未满18岁</span><br />I&apos;m under 18</span>
          </button>
          <Link href={`/signin?next=${encodeURIComponent(word.conceptId ? `/record/${dialect.id}/${word.conceptId}` : `/record/${word.id}`)}`} style={{ ...outline, minHeight: 56, fontSize: "1.125rem", textDecoration: "none" }}>
            登入 Sign in instead
          </Link>
        </div>
      </>
    );
  } else if (current === "child") {
    body = (
      <>
        <h1 style={{ ...t20, ...zh, fontSize: 26 * scale, fontWeight: 700 }}>请让家里的大人来录音。谢谢！</h1>
        <p style={t20}>Please ask an adult in your family to record. Thank you!</p>
        <button type="button" onClick={() => setScreen("hello")} style={outline}>返回 Back</button>
      </>
    );
  } else if (current === "voice") {
    body = (
      <>
        <h1 style={{ ...t20, ...zh, fontSize: 26 * scale, fontWeight: 700 }}>可以让大家听到您的声音吗？</h1>
        <p style={t20}>Can everyone hear your voice?</p>
        <p style={{ ...t20, color: "#5E4F3E" }}>
          <span style={{ ...zh, display: "block" }}>按“可以”，检查的人通过后，大家就能听到。按“不可以”，只有检查的人能听到。</span>
          If you say Yes, anyone on tiagongSG can hear your recording once a checker approves it. If you say No, only the people checking words can hear it.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <button type="button" onClick={() => { setVoicePublic(true); setScreen("word"); }} style={{ ...bigButton, background: "#2F6B5A", color: "white", fontSize: 22 * scale }}>可以 Yes</button>
          <button type="button" onClick={() => { setVoicePublic(false); setScreen("word"); }} style={{ ...outline, fontSize: 22 * scale }}>不可以 No</button>
        </div>
      </>
    );
  } else if (current === "word") {
    body = (
      <>
        <div style={{ textAlign: "center", margin: "8px 0 18px" }}>
          <h1 lang="zh-Hant" style={{ ...zh, fontSize: Math.round(64 * scale), fontWeight: 700, color: INK, lineHeight: 1.2, wordBreak: "break-all", margin: 0 }}>{word.characters || word.english}</h1>
          <MeaningZh word={word} scale={scale} />
          <div style={{ fontSize: 24 * scale, color: "#2F6B5A", fontWeight: 600, marginTop: 10 }}>{word.english}</div>
          {word.romanisation && <div style={{ fontSize: "1.125rem", color: "#6E5B46", marginTop: 6 }}>{word.romanisation}</div>}
        </div>
        {word.unconfirmed && <UncheckedNote scale={scale} />}
        <BigRecorder onSend={currentUser ? sendMember : sendGuest} sending={sending} />
        {currentUser?.voicePrivate && <PrivateVoiceNote reason={currentUser.voicePrivate} style={{ marginTop: 14, fontSize: "1.125rem" }} />}
        {currentUser && !currentUser.voicePrivate && (
          <p style={{ fontSize: "1rem", color: "#5E4F3E", lineHeight: 1.5, marginTop: 14 }}>
            Your recording is public. It shows your first name, unless you choose another name or no name in your profile. You can delete it any time.
          </p>
        )}
        {error && <p role="alert" style={{ ...t20, color: "#A3271F", textAlign: "center", marginTop: 12 }}>{error}</p>}
      </>
    );
  } else if (current === "thanks") {
    body = (
      <>
        <h1 style={{ ...t20, fontSize: 30 * scale, fontWeight: 700 }}><span style={zh}>谢谢您！</span> Thank you!</h1>
        {saved?.member && !saved.isPublic ? (
          <p style={t20}><span style={{ ...zh, display: "block" }}>我们收到了。只有检查的人能听到。</span>We have your recording of {word.characters}. Only the people checking words can hear it.</p>
        ) : saved?.member ? (
          <p style={t20}>Your recording of {word.characters} is on tiagongSG now. You can delete it from the word any time.</p>
        ) : deleted ? (
          <p style={t20}><span style={{ ...zh, display: "block" }}>已经删除了。</span>It&apos;s deleted.</p>
        ) : (
          <>
            <p style={t20}>
              <span style={{ ...zh, display: "block" }}>别人听到之前，检查的人会先听。</span>
              A checker listens before anyone else hears it.
            </p>
            <div style={{ background: "#FEF9E7", border: "1px solid #D4860B30", borderRadius: 12, padding: 14, marginBottom: 14 }}>
              <p style={{ ...t20, margin: "0 0 6px" }}><span style={zh}>删除码</span> Your delete code:</p>
              <p style={{ fontSize: "1.25rem", fontWeight: 700, fontFamily: "monospace", wordBreak: "break-all", margin: "0 0 8px", color: INK }}>{saved.id}-{saved.deleteToken}</p>
              <button type="button" onClick={copyCode} style={{ ...outline, minHeight: 56, fontSize: "1.25rem", marginBottom: 10 }}>
                {copied ? "✓ 已复制 Copied" : "复制 Copy code"}
              </button>
              {copied === false && <p role="alert" style={{ ...t20, color: "#A3271F" }}>没有复制成功，请把删除码抄下来。Couldn&apos;t copy. Please write it down.</p>}
              <p style={{ ...t20, color: "#5E4F3E", margin: 0 }}>
                <span style={{ ...zh, display: "block" }}>请留着这个删除码，它只会显示一次。以后想删除录音，请把删除码用电邮发到 {CONTACT_EMAIL}，我们会帮您删除。</span>
                Keep this code. If you want the recording removed later, email it to {CONTACT_EMAIL}{" "}and we&apos;ll delete it. It&apos;s shown only once.
              </p>
            </div>
            <button type="button" onClick={deleteGuest} disabled={sending} style={{ ...outline, color: "#A3271F" }}>
              <span><span style={zh}>删除</span> Delete it now</span>
            </button>
          </>
        )}
        {error && <p role="alert" style={{ ...t20, color: "#A3271F" }}>{error}</p>}
        {lookForNext && nextHref !== null && (
          // Holds its place while the next word is looked up, so nothing jumps.
          <Link href={nextHref || "#"} prefetch={false} aria-hidden={!nextHref} tabIndex={nextHref ? undefined : -1}
            style={{ ...bigButton, marginTop: 14, background: INK, color: CREAM, textDecoration: "none", visibility: nextHref ? "visible" : "hidden" }}>
            <span style={{ textAlign: "center", lineHeight: 1.3 }}><span lang="zh-Hans" style={{ ...zh, display: "block" }}>再录一个词</span>Record another word</span>
          </Link>
        )}
        <Link href="/dictionary" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 48, marginTop: 6, fontSize: "1.125rem", color: "#2F6B5A", fontWeight: 600 }}>
          <span><span lang="zh-Hans" style={zh}>看更多词</span> See more words</span>
        </Link>
      </>
    );
  } else {
    const msg = {
      full: ["我们正在听大家的录音，请过几天再试。谢谢！", "We're catching up on recordings. Please try again in a few days. Thank you!"],
      limit: ["今天录够了，谢谢！请明天再来。", "That's all for today, thank you! Please come back tomorrow."],
      enough: ["这个词已经有人录了，正在等检查。谢谢！", "Someone has already recorded this word and it's waiting for a check. Thank you!"],
    }[current] || ["", ""];
    body = (
      <>
        <h1 style={{ ...t20, ...zh, fontSize: 26 * scale, fontWeight: 700 }}>{msg[0]}</h1>
        <p style={t20}>{msg[1]}</p>
        <Link href="/dictionary" style={{ ...outline, textDecoration: "none" }}>看更多词 See more words</Link>
      </>
    );
  }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 160, background: CREAM, overflowY: "auto" }}>
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "16px 18px 40px", minHeight: "100%", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, minHeight: 48, marginBottom: 10 }}>
          <div style={{ fontSize: "1.25rem", fontWeight: 700, color: INK }}><span style={zh}>{dialect.chinese}</span> {dialect.name}</div>
          <div style={{ display: "flex", gap: 8 }}>
            <TextSizeButtons scale={scale} setScale={setScale} />
          </div>
        </div>
        {body}
        {word.conceptId && ["hello", "word", "thanks"].includes(current) && <SprintRecordings wordId={word.id} dialect={dialect.id} wordLabel={[word.characters, word.english].filter(Boolean).join(" ")} />}
      </div>
    </div>
  );
}
