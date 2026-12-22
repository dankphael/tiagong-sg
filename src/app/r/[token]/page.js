'use client';

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import BigRecorder, { bigButton } from "@/components/check/BigRecorder";
import NicknameField from "@/components/record/NicknameField";
import TextSizeButtons from "@/components/record/TextSizeButtons";
import MeaningZh from "@/components/record/MeaningZh";
import UncheckedNote from "@/components/record/UncheckedNote";
import MicHelp from "@/components/record/MicHelp";
import { useTextScale } from "@/lib/useTextScale";
import { countRecording } from "@/lib/referralClient";

// Family Recording Link: the older speaker's screens, no sign-in
// (ops/tech/family-link.md). Hello and consent (18+), "Can everyone hear
// your voice?", then one word per screen with a big recorder, then thank
// you. Yes: each clip is public as soon as it's sent. No: only the family
// member and our checkers ever hear it. Consent is asked each time the link is opened.

const CREAM = "#FFF8EE";
const INK = "#1B1511";

function Shell({ children, scale, setScale, progress, title }) {
  const t = { fontSize: 20 * scale, color: INK, lineHeight: 1.45 };
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 160, background: CREAM, overflowY: "auto" }}>
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "16px 18px 40px", minHeight: "100%", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, minHeight: 48, marginBottom: 10 }}>
          <div style={{ ...t, fontSize: "1.25rem", fontWeight: 700 }}>{title || "录音 Record words"}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {progress && <div style={{ fontSize: "1.25rem", color: "#5E4F3E", marginRight: 4, whiteSpace: "nowrap" }}>{progress}</div>}
            {setScale && <TextSizeButtons scale={scale} setScale={setScale} />}
          </div>
        </div>
        {children}
      </div>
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
  const [heard, setHeard] = useState(0); // how many of those went public, as the server said
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState(null); // "got" | error text
  const [nickname, setNickname] = useState("");
  const [voicePublic, setVoicePublic] = useState(null); // the speaker's answer
  const [rec, setRec] = useState({ state: "idle", clip: null }); // what the recorder is doing
  const [leaving, setLeaving] = useState(null); // "skip" | "stop": asked "Send this one first?"
  const [scale, setScale] = useTextScale();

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
        <p style={t20}><span style={{ ...zh, display: "block" }}>请找给您链接的人，要一个新的链接。</span>
          This link has ended. Please ask the person who sent it for a new one.</p>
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

  // Links made at a centre or event name "the helper at {place}" instead.
  // In Chinese, only a name that starts or ends in Latin letters gets a space.
  const latin = c => /[\x21-\x7E]/.test(c || "");
  const placeZh = data.place && `${latin(data.place[0]) ? " " : ""}${data.place}${latin(data.place.at(-1)) ? " " : ""}`;
  const maker = data.place
    ? { zh: `在${placeZh}帮您的人`, en: `the helper at ${data.place}` }
    : { zh: "您的家人", en: "your family member" };
  const Maker = maker.en[0].toUpperCase() + maker.en.slice(1);

  if (screen === "hello") {
    return (
      <Shell scale={scale} setScale={setScale}>
        <h1 style={{ ...t20, fontSize: 30 * scale, fontWeight: 700 }}><span style={zh}>您好！</span> Hello!</h1>
        <p style={t20}>
          <span style={{ ...zh, display: "block" }}>{maker.zh}做了这个链接，请您用{data.dialect.chinese}录几个词。</span>
          {Maker} made this link so you can record words in {dialectLabel}.
        </p>
        <ul style={{ ...t20, paddingLeft: 24, display: "flex", flexDirection: "column", gap: 10 }}>
          <li>
            <span style={{ ...zh, display: "block" }}>谁可以听到您的录音，由您决定。下一页会问您。如果您说“可以”，录音一发送，大家就能听到。如果您说“不可以”，只有{maker.zh}和检查的人能听到。</span>
            You decide who can hear your recordings. We ask on the next screen. If you say Yes, anyone can hear them as soon as you send them. If you say No, only {maker.en} and our checkers can.
          </li>
          <li>
            <span style={{ ...zh, display: "block" }}>{`不会显示您的名字，只写「${data.credit}」。您也可以在下面加一个名字。`}</span>
            Your name isn&apos;t shown. It says &quot;{data.credit}&quot;. You can add a name below if you like.
          </li>
          <li>
            <span style={{ ...zh, display: "block" }}>{maker.zh}随时可以帮您删除这些录音。</span>
            {Maker} can delete these recordings for you, any time.
          </li>
        </ul>
        <NicknameField value={nickname} onChange={setNickname} scale={scale} instant />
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
        <h1 style={{ ...t20, ...zh, fontSize: 26 * scale, fontWeight: 700 }}>{data.place ? "请让大人来录音。谢谢！" : "请让家里的大人来录音。谢谢！"}</h1>
        <p style={t20}>{data.place ? "Please ask an adult to record. Thank you!" : "Please ask an adult in your family to record. Thank you!"}</p>
        <button type="button" onClick={() => setScreen("hello")} style={{ ...bigButton, background: "white", color: INK, border: "2px solid #CDBFA8" }}>返回 Back</button>
      </Shell>
    );
  }

  if (screen === "voice") {
    async function answer(yes) {
      setSending(true); setNote(null);
      try {
        const res = await fetch(`/api/r/${encodeURIComponent(token)}/consent`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ adult: true, voicePublic: yes }),
        });
        if (res.status === 410) { setData({ state: "ended" }); return; }
        if (res.status === 503) { setData({ state: "full" }); return; }
        if (!res.ok) throw new Error();
        setVoicePublic(yes);
        setScreen(words.length ? "word" : "thanks");
      } catch {
        setNote("没有保存。Not saved. Please try again.");
      } finally {
        setSending(false);
      }
    }
    return (
      <Shell scale={scale} setScale={setScale}>
        <h1 style={{ ...t20, ...zh, fontSize: 26 * scale, fontWeight: 700 }}>可以让大家听到您的声音吗？</h1>
        <p style={t20}>Can everyone hear your voice?</p>
        <p style={{ ...t20, color: "#5E4F3E" }}>
          <span style={{ ...zh, display: "block" }}>按“可以”，录音一发送，大家就能听到。按“不可以”，只有{maker.zh}和检查的人能听到。</span>
          If you say Yes, anyone on tiagongSG can hear your recording straight away. If you say No, only {data.place ? maker.en : "the family member who sent you this link"} and the people checking words can hear it.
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
    // `then`: "stop" goes to the thank-you screen once it's sent.
    async function send(clip, then) {
      setLeaving(null);
      setSending(true); setNote(null);
      try {
        const res = await fetch(`/api/r/${encodeURIComponent(token)}/clips`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wordId: w.id, voicePublic: voicePublic === true, nickname: nickname.trim() || null, audioData: clip.base64, audioMimeType: clip.mimeType, durationMs: clip.durationMs }),
        });
        if (res.status === 410) { setData({ state: "ended" }); return; }
        if (res.status === 503) { setData({ state: "full" }); return; }
        if (res.status === 429) { setNote("请等一下再按发送。Please wait a moment, then tap Send again."); return; }
        if (!res.ok && res.status !== 409) throw new Error();
        if (res.ok) {
          setRecorded(n => n + 1); countRecording();
          const d = await res.json().catch(() => ({}));
          if (d.public) setHeard(n => n + 1);
        }
        setNote("got");
        setTimeout(() => {
          setNote(null);
          setWords(list => {
            const rest = list.slice(1);
            if (!rest.length || then === "stop") setScreen("thanks");
            return rest;
          });
        }, 1800);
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
    function leave(how) {
      setLeaving(null);
      if (how === "stop") setScreen("thanks"); else skip();
    }
    // A recorded word that hasn't been sent: ask before leaving it.
    const unsent = rec.state === "review" && rec.clip && note !== "got";
    const tryLeave = how => (unsent ? setLeaving(how) : leave(how));
    const recording = rec.state === "recording" || rec.state === "asking";
    return (
      <Shell scale={scale} setScale={setScale} progress={`${Math.min(done + 1, data.max)} / ${data.max}`} title={dialectLabel}>
        <div style={{ textAlign: "center", margin: "8px 0 18px" }}>
          <div lang="zh-Hant" style={{ ...zh, fontSize: Math.round(64 * scale), fontWeight: 700, color: INK, lineHeight: 1.2, wordBreak: "break-all" }}>{w.characters}</div>
          <MeaningZh word={w} scale={scale} />
          <div style={{ fontSize: 24 * scale, color: "#2F6B5A", fontWeight: 600, marginTop: 10 }}>{w.english}</div>
          {w.romanisation && <div style={{ fontSize: "1.125rem", color: "#6E5B46", marginTop: 6 }}>{w.romanisation}</div>}
        </div>
        {w.unconfirmed && <UncheckedNote scale={scale} />}
        {note === "got" ? (
          <div role="status" style={{ ...bigButton, minHeight: 96, background: "#EAFAF1", color: "#2F6B5A", cursor: "default" }}>
            <span style={{ fontSize: 24 * scale }}>✓ <span style={zh}>已发送，谢谢！</span> Sent, thank you!</span>
          </div>
        ) : (
          <BigRecorder key={w.id} onSend={clip => send(clip)} sending={sending} checkSound
            onChange={(state, clip) => { setRec({ state, clip }); if (state !== "review") setLeaving(null); }}
            micHelp={kind => <MicHelp kind={kind} scale={scale} place={data.place} placeZh={placeZh} />} />
        )}
        {note && note !== "got" && <p role="alert" style={{ ...t20, color: "#A3271F", textAlign: "center", marginTop: 12 }}>{note}</p>}
        {leaving && unsent && (
          <div role="alertdialog" aria-labelledby="leave-title" style={{ marginTop: 16, padding: 16, borderRadius: 16, background: "white", border: "2px solid #2F6B5A" }}>
            <p id="leave-title" style={{ ...t20, fontWeight: 700 }}><span style={{ ...zh, display: "block" }}>先发送这个录音，好吗？</span>Send this one first?</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <button type="button" autoFocus disabled={sending} onClick={() => send(rec.clip, leaving)} style={{ ...bigButton, background: "#2F6B5A", color: "white" }}>发送 Send it</button>
              <button type="button" disabled={sending} onClick={() => leave(leaving)} style={{ ...bigButton, background: "white", color: INK, border: "2px solid #CDBFA8" }}>不发送 Don&apos;t send it</button>
            </div>
          </div>
        )}
        {/* While recording there's one button on screen: Stop. */}
        {!recording && !leaving && <div style={{ display: "flex", justifyContent: "space-between", marginTop: "auto", paddingTop: 24, gap: 12 }}>
          <button type="button" onClick={() => tryLeave("skip")} disabled={sending || note === "got" || words.length < 2}
            style={{ ...bigButton, minHeight: 56, fontSize: "1.25rem", background: "white", color: INK, border: "2px solid #CDBFA8" }}>跳过 Skip</button>
          <button type="button" onClick={() => tryLeave("stop")} disabled={sending || note === "got"}
            style={{ ...bigButton, minHeight: 56, fontSize: "1.25rem", background: "white", color: INK, border: "2px solid #CDBFA8" }}>停一下 Stop for now</button>
        </div>}
      </Shell>
    );
  }

  // thanks: public and private counted apart, as another phone on the same
  // link can say No between two recordings
  const hidden = recorded - heard;
  return (
    <Shell scale={scale} setScale={setScale}>
      <h1 style={{ ...t20, fontSize: 30 * scale, fontWeight: 700 }}><span style={zh}>谢谢您！</span> Thank you!</h1>
      {recorded > 0 ? (
        <p style={t20}>
          <span style={{ ...zh, display: "block" }}>
            您录了 {recorded} 个词。{hidden === 0 ? "大家现在就可以听到。" : heard === 0 ? `${recorded === 1 ? "这个" : "这些"}录音不会公开。` : `其中 ${heard} 个大家现在就可以听到，另外 ${hidden} 个不会公开。`}
          </span>
          You recorded {recorded} {recorded === 1 ? "word" : "words"}.{" "}
          {hidden === 0 ? `Everyone can hear ${recorded === 1 ? "it" : "them"} now.`
            : heard === 0 ? `${recorded === 1 ? "It" : "They"} won't be public.`
              : `Everyone can hear ${heard} of them now. The other ${hidden} won't be public.`}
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
