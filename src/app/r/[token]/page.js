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
    <div style={{ position: "fixed", inset: 0, zIndex: 100, background: CREAM, overflowY: "auto" }}>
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
  // What this phone sent on this visit: { id, secret, isPublic, word }. The
  // secret lets the speaker delete that clip. It stays in this page's memory
  // only: on a shared phone, the next person to open the link must not have
  // it. After the visit, the link's maker deletes.
  const [sent, setSent] = useState([]);
  const recorded = sent.length;
  const heard = sent.filter(c => c.isPublic).length; // went public, as the server said
  const [asking, setAsking] = useState(null); // id of the clip being asked "Delete it?"
  const [deleting, setDeleting] = useState(false);
  const [deleteNote, setDeleteNote] = useState(null); // "deleted" | "failed"
  const [changing, setChanging] = useState(false); // asked "Is someone else recording now?"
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

  // Delete one of this visit's recordings for good. Its word goes to the end
  // of the list, so it can be recorded again.
  async function remove(clip) {
    setDeleting(true); setDeleteNote(null);
    try {
      const res = await fetch(`/api/r/${encodeURIComponent(token)}/clips/${clip.id}`, {
        method: "DELETE", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deleteToken: clip.secret }),
      });
      if (!res.ok && res.status !== 404) throw new Error(); // 404: already deleted
      setSent(list => list.filter(c => c.id !== clip.id));
      setWords(list => [...list, clip.word]);
      setAsking(null); setDeleteNote("deleted");
    } catch {
      setDeleteNote("failed");
    } finally {
      setDeleting(false);
    }
  }
  const askDelete = clip => (
    <div role="alertdialog" aria-labelledby="delete-title" style={{ marginTop: 12, padding: 16, borderRadius: "var(--radius-sharp)", background: "var(--folio)", border: "2px solid #A3271F" }}>
      <p id="delete-title" style={{ ...t20, fontWeight: 700 }}>
        <span style={{ ...zh, display: "block" }}>确定要删除“{clip.word.characters}”的录音吗？删除以后不能恢复。</span>
        Delete your recording of {clip.word.characters}? You can&apos;t get it back.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <button type="button" disabled={deleting} onClick={() => remove(clip)} style={{ ...bigButton, background: "#A3271F", color: "white" }}>删除 Delete</button>
        <button type="button" autoFocus disabled={deleting} onClick={() => { setAsking(null); setDeleteNote(null); }} style={{ ...bigButton, background: "var(--folio)", color: INK, border: "2px solid #CDBFA8" }}>不删除 Keep it</button>
      </div>
    </div>
  );
  // Someone else takes the phone: this phone forgets the last speaker's
  // recordings, name and answers first, then asks everything again.
  function startAgain() {
    setSent([]); setNickname(""); setVoicePublic(null); setNote(null);
    setAsking(null); setDeleteNote(null); setLeaving(null); setChanging(false);
    setRec({ state: "idle", clip: null });
    setScreen("hello"); setWords([]);
    setData(null); setAttempt(a => a + 1);
  }
  const someoneElse = changing ? (
    <div role="alertdialog" aria-labelledby="change-title" style={{ marginTop: 16, padding: 16, borderRadius: "var(--radius-sharp)", background: "var(--folio)", border: "2px solid #2F6B5A" }}>
      <p id="change-title" style={{ ...t20, fontWeight: 700 }}><span style={{ ...zh, display: "block" }}>现在换别人录音了吗？</span>Is someone else recording now?</p>
      <p style={t20}>
        <span style={{ ...zh, display: "block" }}>新来的人要自己同意，所以我们会再问一次这些问题。这部手机不会再显示之前的录音。{maker.zh}还是可以删除那些录音。</span>
        They need to agree for themselves, so we&apos;ll ask them the questions again. This phone will stop showing the recordings made so far. {Maker} can still delete them.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <button type="button" onClick={startAgain} style={{ ...bigButton, background: "#2F6B5A", color: "white" }}>是，重新开始 Yes, start again</button>
        <button type="button" autoFocus onClick={() => setChanging(false)} style={{ ...bigButton, background: "var(--folio)", color: INK, border: "2px solid #CDBFA8" }}>不是，还是我 No, it&apos;s still me</button>
      </div>
    </div>
  ) : (
    <button type="button" disabled={deleting} onClick={() => { setChanging(true); setAsking(null); setDeleteNote(null); }}
      style={{ background: "none", border: "none", width: "100%", minHeight: 48, marginTop: 12, padding: "8px 4px", fontSize: 18 * scale, lineHeight: 1.4, color: "#5E4F3E", textDecoration: "underline", textUnderlineOffset: 3, cursor: "pointer", fontFamily: "inherit" }}>
      <span style={{ ...zh, display: "block" }}>换别人录音？请重新开始</span>Someone else recording? Start again
    </button>
  );
  const deleteResult = deleteNote && (
    <p role={deleteNote === "failed" ? "alert" : "status"} style={{ ...t20, textAlign: "center", marginTop: 12, color: deleteNote === "failed" ? "#A3271F" : "#2F6B5A", fontWeight: 600 }}>
      {deleteNote === "failed" ? "没有删除。请检查网络，再试一次。Not deleted. Please check your internet and try again." : "✓ 已经删除了。It's deleted."}
    </p>
  );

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
            <span style={{ ...zh, display: "block" }}>{`不会显示您的名字，只写“${data.credit}”。您也可以在下面加一个名字。`}</span>
            Your name isn&apos;t shown. It says &quot;{data.credit}&quot;. You can add a name below if you like.
          </li>
          <li>
            <span style={{ ...zh, display: "block" }}>关掉或刷新这个网页之前，您可以自己删除录音。之后，{maker.zh}随时可以帮您删除。</span>
            You can delete your recordings yourself before you close or refresh this page. After that, {maker.en} can delete them for you, any time.
          </li>
        </ul>
        <NicknameField value={nickname} onChange={setNickname} scale={scale} instant />
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
          <button type="button" onClick={() => setScreen("voice")} style={{ ...bigButton, background: "#2F6B5A", color: "white", fontSize: 22 * scale }}>
            <span><span style={zh}>我已满18岁，同意</span><br />I&apos;m 18 or older and I agree</span>
          </button>
          <button type="button" onClick={() => setScreen("child")} style={{ ...bigButton, background: "var(--folio)", color: INK, border: "2px solid #CDBFA8", fontSize: 22 * scale }}>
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
        <button type="button" onClick={() => setScreen("hello")} style={{ ...bigButton, background: "var(--folio)", color: INK, border: "2px solid #CDBFA8" }}>返回 Back</button>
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
          <button type="button" disabled={sending} onClick={() => answer(false)} style={{ ...bigButton, background: "var(--folio)", color: INK, border: "2px solid #CDBFA8", fontSize: 22 * scale }}>不可以 No</button>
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
          countRecording();
          const d = await res.json().catch(() => ({}));
          setSent(list => [...list, { id: d.id, secret: d.deleteToken, isPublic: !!d.public, word: w }]);
          setDeleteNote(null); setAsking(null);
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
      setAsking(null); setDeleteNote(null);
      if (how === "stop") setScreen("thanks"); else skip();
    }
    // A recorded word that hasn't been sent: ask before leaving it.
    const unsent = rec.state === "review" && rec.clip && note !== "got";
    const tryLeave = how => (unsent ? setLeaving(how) : leave(how));
    const recording = rec.state === "recording" || rec.state === "asking";
    // "Delete that one": only before the next recording starts.
    const last = sent.at(-1);
    const quiet = !recording && rec.state !== "review" && !leaving && !sending && note !== "got";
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
            onChange={(state, clip) => { setRec({ state, clip }); if (state !== "review") setLeaving(null); if (state === "asking") setChanging(false); }}
            micHelp={kind => <MicHelp kind={kind} scale={scale} place={data.place} placeZh={placeZh} />} />
        )}
        {note && note !== "got" && <p role="alert" style={{ ...t20, color: "#A3271F", textAlign: "center", marginTop: 12 }}>{note}</p>}
        {leaving && unsent && (
          <div role="alertdialog" aria-labelledby="leave-title" style={{ marginTop: 16, padding: 16, borderRadius: "var(--radius-sharp)", background: "var(--folio)", border: "2px solid #2F6B5A" }}>
            <p id="leave-title" style={{ ...t20, fontWeight: 700 }}><span style={{ ...zh, display: "block" }}>先发送这个录音，好吗？</span>Send this one first?</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <button type="button" autoFocus disabled={sending} onClick={() => send(rec.clip, leaving)} style={{ ...bigButton, background: "#2F6B5A", color: "white" }}>发送 Send it</button>
              <button type="button" disabled={sending} onClick={() => leave(leaving)} style={{ ...bigButton, background: "var(--folio)", color: INK, border: "2px solid #CDBFA8" }}>不发送 Don&apos;t send it</button>
            </div>
          </div>
        )}
        {quiet && deleteResult}
        {quiet && !changing && last && (asking === last.id ? askDelete(last) : (
          <button type="button" onClick={() => { setAsking(last.id); setDeleteNote(null); }}
            style={{ ...bigButton, minHeight: 56, fontSize: "1.25rem", marginTop: 16, background: "var(--folio)", color: "#A3271F", border: "2px solid #A3271F55" }}>
            <span><span style={zh}>删除刚才“{last.word.characters}”的录音</span><br />Delete the last one ({last.word.characters})</span>
          </button>
        ))}
        {quiet && !asking && someoneElse}
        {/* While recording there's one button on screen: Stop. */}
        {!recording && !leaving && !asking && !changing && <div style={{ display: "flex", justifyContent: "space-between", marginTop: "auto", paddingTop: 24, gap: 12 }}>
          <button type="button" onClick={() => tryLeave("skip")} disabled={sending || note === "got" || words.length < 2}
            style={{ ...bigButton, minHeight: 56, fontSize: "1.25rem", background: "var(--folio)", color: INK, border: "2px solid #CDBFA8" }}>下一个词 Next word →</button>
          <button type="button" onClick={() => tryLeave("stop")} disabled={sending || note === "got"}
            style={{ ...bigButton, minHeight: 56, fontSize: "1.25rem", background: "var(--folio)", color: INK, border: "2px solid #CDBFA8" }}>停一下 Stop for now</button>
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
      {recorded > 0 && (
        <section aria-labelledby="mine-title" style={{ margin: "4px 0 20px" }}>
          <h2 id="mine-title" style={{ ...t20, fontWeight: 700, margin: "0 0 4px" }}><span style={zh}>您的录音</span> Your recordings</h2>
          <p style={{ ...t20, fontSize: 18 * scale, color: "#5E4F3E" }}>
            <span style={{ ...zh, display: "block" }}>如果不想要，现在就可以删除。关掉或刷新这个网页之后，请找{maker.zh}删除。</span>
            You can delete any of them now. After you close or refresh this page, ask {maker.en} to delete them.
          </p>
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {sent.map(c => (
              <li key={c.id} style={{ borderTop: "1px solid #CDBFA8", padding: "10px 0" }}>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 12px" }}>
                  <span style={{ ...t20, margin: 0, minWidth: 0 }}><strong lang="zh-Hant" style={{ ...zh, fontSize: 26 * scale }}>{c.word.characters}</strong> {c.word.english}</span>
                  {asking !== c.id && (
                    <button type="button" disabled={deleting} onClick={() => { setAsking(c.id); setDeleteNote(null); }}
                      aria-label={`删除 Delete ${c.word.characters}`}
                      style={{ minHeight: 56, padding: "0 16px", borderRadius: "var(--radius-sharp)", flexShrink: 0, marginLeft: "auto", background: "var(--folio)", color: "#A3271F", border: "2px solid #A3271F55", fontSize: "1.125rem", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>删除 Delete</button>
                  )}
                </div>
                {asking === c.id && askDelete(c)}
              </li>
            ))}
          </ul>
        </section>
      )}
      {deleteResult}
      {words.length > 0 && data.done + recorded < data.max && (
        <button type="button" onClick={() => { setAsking(null); setDeleteNote(null); setChanging(false); setScreen("word"); }} style={{ ...bigButton, background: INK, color: CREAM, fontSize: 22 * scale }}>
          <span><span style={zh}>再录几个</span> Record more</span>
        </button>
      )}
      {!asking && someoneElse}
    </Shell>
  );
}
