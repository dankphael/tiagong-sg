'use client';

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import BigRecorder, { bigButton } from "@/components/check/BigRecorder";
import NicknameField from "@/components/record/NicknameField";
import { countRecording } from "@/lib/referralClient";

// Family Recording Link: the older speaker's screens, no sign-in
// (ops/tech/family-link.md). Hello and consent (18+), "Can learners hear
// your voice?", then one word per screen with a big recorder, then thank
// you. Every clip is held for review; nothing is public until a checker
// approves it. Consent is asked each time the link is opened.
// 中文 lines here are CTO drafts for the CLO to check.

const CREAM = "#FFF8EE";
const INK = "#1B1511";
const SCALES = [1, 1.2, 1.45];
const SCALE_KEY = "tg_text_scale";

function Shell({ children, scale, setScale, progress, title }) {
  const t = { fontSize: 20 * scale, color: INK, lineHeight: 1.45 };
  const sizeBtn = { minWidth: 56, minHeight: 48, borderRadius: 12, border: "2px solid #CDBFA8", background: "white", color: INK, fontSize: 20, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" };
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 160, background: CREAM, overflowY: "auto" }}>
      <main style={{ maxWidth: 520, margin: "0 auto", padding: "16px 18px 40px", minHeight: "100%", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, minHeight: 48, marginBottom: 10 }}>
          <div style={{ ...t, fontSize: 20, fontWeight: 700 }}>{title || "录音 Record words"}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {progress && <div style={{ fontSize: 20, color: "#5E4F3E", marginRight: 4 }}>{progress}</div>}
            {setScale && (
              <>
                <button type="button" aria-label="Smaller text" style={sizeBtn} disabled={scale === SCALES[0]}
                  onClick={() => setScale(SCALES[Math.max(0, SCALES.indexOf(scale) - 1)])}>A−</button>
                <button type="button" aria-label="Bigger text" style={sizeBtn} disabled={scale === SCALES[SCALES.length - 1]}
                  onClick={() => setScale(SCALES[Math.min(SCALES.length - 1, SCALES.indexOf(scale) + 1)])}>A+</button>
              </>
            )}
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}

async function fetchLink(token) {
  try {
    const res = await fetch(`/api/r/${encodeURIComponent(token)}`, { cache: "no-store" });
    const d = await res.json();
    return res.ok ? d : { state: "error" };
  } catch {
    return { state: "error" };
  }
}

export default function FamilyRecordPage() {
  const { token } = useParams();
  const [data, setData] = useState(null); // response of GET /api/r/[token]
  const [screen, setScreen] = useState("hello"); // hello | child | voice | word | thanks
  const [words, setWords] = useState([]);
  const [recorded, setRecorded] = useState(0);
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState(null); // "got" | error text
  const [nickname, setNickname] = useState("");
  const [scale, setScaleState] = useState(() => {
    try { const v = Number(localStorage.getItem(SCALE_KEY)); return SCALES.includes(v) ? v : 1; } catch { return 1; }
  });
  const setScale = v => { setScaleState(v); try { localStorage.setItem(SCALE_KEY, String(v)); } catch {} };

  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    fetchLink(token).then(d => {
      if (!live) return;
      setData(d);
      if (d.state === "open") setWords(d.words);
    });
    return () => { live = false; };
  }, [token, attempt]);

  const t20 = { fontSize: 20 * scale, color: INK, lineHeight: 1.5, margin: "0 0 12px" };
  const zh = { fontFamily: "var(--font-chinese)" };

  if (!data) return <Shell scale={scale}><p style={t20}>请稍等… Loading…</p></Shell>;

  if (data.state === "ended") {
    return (
      <Shell scale={scale} setScale={setScale}>
        <h1 style={{ ...t20, ...zh, fontSize: 26 * scale, fontWeight: 700 }}>这个链接已经结束了。</h1>
        <p style={t20}>This link has ended. Please ask your family member for a new one.</p>
      </Shell>
    );
  }
  if (data.state === "full") {
    return (
      <Shell scale={scale} setScale={setScale}>
        <h1 style={{ ...t20, ...zh, fontSize: 26 * scale, fontWeight: 700 }}>我们正在听大家的录音，请过几天再试。谢谢！</h1>
        <p style={t20}>We&apos;re catching up on recordings. Please try again in a few days. Thank you!</p>
      </Shell>
    );
  }
  if (data.state !== "open") {
    return (
      <Shell scale={scale}>
        <p style={t20}>没有连上。Something went wrong. Please check your internet and try again.</p>
        <button type="button" onClick={() => { setData(null); setAttempt(a => a + 1); }} style={{ ...bigButton, background: INK, color: CREAM }}>再试一次 Try again</button>
      </Shell>
    );
  }

  const dialectLabel = `${data.dialect.chinese} ${data.dialect.name}`;

  if (screen === "hello") {

    return (
      <Shell scale={scale} setScale={setScale}>
        <h1 style={{ ...t20, fontSize: 30 * scale, fontWeight: 700 }}><span style={zh}>你好！</span> Hello!</h1>
        <p style={t20}>
          <span style={{ ...zh, display: "block" }}>您的家人做了这个链接，请您用{data.dialect.chinese}录几个词。</span>
          Your family member made this link so you can record words in {dialectLabel}.
        </p>
        <ul style={{ ...t20, paddingLeft: 24, display: "flex", flexDirection: "column", gap: 10 }}>
          <li>
            <span style={{ ...zh, display: "block" }}>先由您的家人和我们的审核员听。审核员通过后，而且您同意，学习的人才能听到。</span>
            Your family member and our checkers hear it first. Learners hear it only after a checker approves it, and only if you say yes.
          </li>
          <li>
            <span style={{ ...zh, display: "block" }}>{`不会显示您的名字，只写「${data.credit}」。您也可以在下面加一个名字。`}</span>
            Your name isn&apos;t shown. It says &quot;{data.credit}&quot;. You can add a name below if you like.
          </li>
          <li>
            <span style={{ ...zh, display: "block" }}>您的家人随时可以帮您删除这些录音。</span>
            Your family member can delete these recordings for you, any time.
          </li>
        </ul>
        <NicknameField value={nickname} onChange={setNickname} scale={scale} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
          <button type="button" onClick={() => setScreen("voice")} style={{ ...bigButton, background: "#2F6B5A", color: "white", fontSize: 22 * scale }}>
            <span><span style={zh}>我已满18岁，同意</span><br />I&apos;m 18 or older and I agree</span>
          </button>
          <button type="button" onClick={() => setScreen("child")} style={{ ...bigButton, background: "white", color: INK, border: "2px solid #CDBFA8", fontSize: 22 * scale }}>
            <span><span style={zh}>我未满18岁</span><br />I&apos;m under 18</span>
          </button>
        </div>
      </Shell>
    );
  }

  if (screen === "child") {
    return (
      <Shell scale={scale} setScale={setScale}>
        <h1 style={{ ...t20, ...zh, fontSize: 26 * scale, fontWeight: 700 }}>请让家里的大人来录音。谢谢！</h1>
        <p style={t20}>Please ask an adult in your family to record. Thank you!</p>
        <button type="button" onClick={() => setScreen("hello")} style={{ ...bigButton, background: "white", color: INK, border: "2px solid #CDBFA8" }}>返回 Back</button>
      </Shell>
    );
  }

  if (screen === "voice") {
    async function answer(voicePublic) {
      setSending(true); setNote(null);
      try {
        const res = await fetch(`/api/r/${encodeURIComponent(token)}/consent`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ adult: true, voicePublic }),
        });
        if (res.status === 410) { setData({ state: "ended" }); return; }
        if (!res.ok) throw new Error();
        setScreen(words.length ? "word" : "thanks");
      } catch {
        setNote("没有保存。Not saved. Please try again.");
      } finally {
        setSending(false);
      }
    }
    return (
      <Shell scale={scale} setScale={setScale}>
        <h1 style={{ ...t20, ...zh, fontSize: 26 * scale, fontWeight: 700 }}>可以让其他学习的人听到您的声音吗？</h1>
        <p style={t20}>Can learners hear your voice?</p>
        <p style={{ ...t20, color: "#5E4F3E" }}>
          <span style={{ ...zh, display: "block" }}>如果不可以，您的录音只给检查的人听。</span>
          If not, only the people checking words hear your recordings.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <button type="button" disabled={sending} onClick={() => answer(true)} style={{ ...bigButton, background: "#2F6B5A", color: "white", fontSize: 22 * scale }}>可以 Yes</button>
          <button type="button" disabled={sending} onClick={() => answer(false)} style={{ ...bigButton, background: "white", color: INK, border: "2px solid #CDBFA8", fontSize: 22 * scale }}>不可以 No</button>
        </div>
        {note && <p role="alert" style={{ ...t20, color: "#A3271F", marginTop: 12 }}>{note}</p>}
      </Shell>
    );
  }

  if (screen === "word" && words.length) {
    const w = words[0];
    const done = data.done + recorded;
    async function send(clip) {
      setSending(true); setNote(null);
      try {
        const res = await fetch(`/api/r/${encodeURIComponent(token)}/clips`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wordId: w.id, nickname: nickname.trim() || null, audioData: clip.base64, audioMimeType: clip.mimeType, durationMs: clip.durationMs }),
        });
        if (res.status === 410) { setData({ state: "ended" }); return; }
        if (res.status === 503) { setData({ state: "full" }); return; }
        if (res.status === 429) { setNote("请等一下再按发送。Please wait a moment, then tap Send again."); return; }
        if (!res.ok && res.status !== 409) throw new Error();
        if (res.ok) { setRecorded(n => n + 1); countRecording(); }
        setNote("got");
        setTimeout(() => {
          setNote(null);
          setWords(list => {
            const rest = list.slice(1);
            if (!rest.length) setScreen("thanks");
            return rest;
          });
        }, 900);
      } catch {
        setNote("没有保存。Not saved. Please try again.");
      } finally {
        setSending(false);
      }
    }
    function skip() {
      setNote(null);
      setWords(list => (list.length > 1 ? [...list.slice(1), list[0]] : list));
    }
    return (
      <Shell scale={scale} setScale={setScale} progress={`${Math.min(done + 1, data.max)} / ${data.max}`} title={dialectLabel}>
        <div style={{ textAlign: "center", margin: "8px 0 18px" }}>
          <div lang="zh-Hant" style={{ ...zh, fontSize: Math.round(64 * scale), fontWeight: 700, color: INK, lineHeight: 1.2, wordBreak: "break-all" }}>{w.characters}</div>
          <div style={{ fontSize: 24 * scale, color: "#2F6B5A", fontWeight: 600, marginTop: 10 }}>{w.english}</div>
          {w.romanisation && <div style={{ fontSize: 18, color: "#6E5B46", marginTop: 6 }}>{w.romanisation}</div>}
        </div>
        {w.unconfirmed && (
          <p style={{ fontSize: 18 * scale, color: "#5E4F3E", textAlign: "center", lineHeight: 1.5, margin: "0 0 14px" }}>
            <span style={{ ...zh, display: "block" }}>这个写法我们还不确定。请照您平时的说法说。</span>
            We&apos;re not sure of this one yet. Please say it the way you usually do.
          </p>
        )}
        {note === "got" ? (
          <div role="status" style={{ ...bigButton, minHeight: 96, background: "#EAFAF1", color: "#2F6B5A", cursor: "default" }}>
            <span><span style={zh}>收到了</span> Got it</span>
          </div>
        ) : (
          <BigRecorder key={w.id} onSend={send} sending={sending} />
        )}
        {note && note !== "got" && <p role="alert" style={{ ...t20, color: "#A3271F", textAlign: "center", marginTop: 12 }}>{note}</p>}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "auto", paddingTop: 24, gap: 12 }}>
          <button type="button" onClick={skip} disabled={sending || words.length < 2}
            style={{ ...bigButton, minHeight: 56, fontSize: 20, background: "white", color: INK, border: "2px solid #CDBFA8" }}>跳过 Skip</button>
          <button type="button" onClick={() => setScreen("thanks")} disabled={sending}
            style={{ ...bigButton, minHeight: 56, fontSize: 20, background: "white", color: INK, border: "2px solid #CDBFA8" }}>停一下 Stop for now</button>
        </div>
      </Shell>
    );
  }

  // thanks
  return (
    <Shell scale={scale} setScale={setScale}>
      <h1 style={{ ...t20, fontSize: 30 * scale, fontWeight: 700 }}><span style={zh}>谢谢您！</span> Thank you!</h1>
      {recorded > 0 ? (
        <p style={t20}>
          <span style={{ ...zh, display: "block" }}>您录了 {recorded} 个词。别人听到之前，审核员会先听。</span>
          You recorded {recorded} {recorded === 1 ? "word" : "words"}. A checker listens before anyone else hears them.
        </p>
      ) : (
        <p style={t20}>
          <span style={{ ...zh, display: "block" }}>没关系，随时可以回来录。</span>
          That&apos;s fine. Come back any time while the link is open.
        </p>
      )}
      {words.length > 0 && data.done + recorded < data.max && (
        <button type="button" onClick={() => setScreen("word")} style={{ ...bigButton, background: INK, color: CREAM, fontSize: 22 * scale }}>
          <span><span style={zh}>再录几个</span> Record more</span>
        </button>
      )}
    </Shell>
  );
}
