'use client';

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import BigRecorder, { bigButton } from "@/components/check/BigRecorder";
import NicknameField from "@/components/record/NicknameField";
import SprintRecordings, { JumpToRecordings } from "@/components/sprint/SprintRecordings";
import DialectSeal from "@/components/DialectSeal";
import BackToSite from "@/components/BackToSite";
import TextSizeButtons from "@/components/record/TextSizeButtons";
import MeaningZh from "@/components/record/MeaningZh";
import UncheckedNote from "@/components/record/UncheckedNote";
import PrivateVoiceNote from "@/components/PrivateVoiceNote";
import { ensureGuidelines } from "@/lib/guidelines";
import { guestRecordingOn } from "@/lib/guestRecording";
import { useTextScale } from "@/lib/useTextScale";
import ContactLink from "@/components/ContactLink";
import { readVisit, saveVisit, updateVisit, endVisit, visitOver } from "@/lib/guestVisit";
import { Ask, WhoHears, SomeoneElse } from "@/components/record/GuestVisit";
import { countRecording } from "@/lib/referralClient";
import { listWordIds } from "@/lib/sprintVoices";

// One word to record, for /record/<word id> (elder-first plan item 3).
// - Signed in: record and send as a normal recording (POST /api/contributions).
// - Guest: hello and 18+ consent → "Can everyone hear your voice?" →
//   (only if lib/guestRecording.js is on; otherwise "Sign in to record")
//   record → thank you, with a delete code and Delete buttons
//   (POST /api/record/[id]; held for review, never public until approved).
//   They agree once per visit (lib/guestVisit.js): the next word opens at
//   the recorder, showing their answer with a way to change it.

const CREAM = "var(--color-bg)";
const INK = "#1B1511";
const zh = { fontFamily: "var(--font-chinese)" };
const outline = {
  ...bigButton,
  background: "var(--folio)",
  color: INK,
  border: "1.5px solid var(--rule)",
  borderRadius: "var(--radius-word-inner)",
};
const surfaceCard = {
  background: "var(--folio)",
  border: "1px solid var(--rule-subtle)",
  borderRadius: "var(--radius-word)",
  padding: "24px 22px",
  boxShadow: "0 2px 10px rgba(27, 21, 17, 0.05)",
};
const primaryCta = {
  ...bigButton,
  background: "var(--vermilion)",
  color: "var(--folio)",
  borderRadius: "var(--radius-word-inner)",
  textDecoration: "none",
  boxShadow: "0 4px 12px rgba(163, 39, 31, 0.22)",
};

export default function RecordWord({ word, dialect }) {
  const { currentUser, ready, refreshOverlay } = useApp();
  const [screen, setScreen] = useState(null); // null → chosen from sign-in state
  const router = useRouter();
  const [visit, setVisit] = useState(() => (typeof window === "undefined" ? null : readVisit())); // guests: agreed already
  const [thisWord, setThisWord] = useState(null); // guests: another answer for this word only
  const [nickname, setNickname] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(null); // { id, deleteToken } for guests; { member: true } otherwise
  const [deleting, setDeleting] = useState(null); // asking first: "one" | "all"
  const [deleted, setDeleted] = useState(null); // { which, count }
  const [scale, setScale] = useTextScale();
  const [copied, setCopied] = useState(null); // true | false (couldn't copy)
  const [nextHref, setNextHref] = useState(undefined); // undefined: still looking; null: none left
  const [existing, setExisting] = useState(undefined); // undefined: checking | null: none | { id, audioClipId, status }
  const [removingExisting, setRemovingExisting] = useState(false);
  const t20 = { fontSize: 20 * scale, color: INK, lineHeight: 1.5, margin: "0 0 12px" };

  const signInHref = `/signin?next=${encodeURIComponent(word.conceptId ? `/record/${dialect.id}/${word.conceptId}` : `/record/${word.id}`)}`;
  const dictWordId = word.conceptId ? listWordIds(dialect.id, word.id)[1] : word.id;
  const wordEntryHref = dictWordId
    ? `/dictionary?word=${encodeURIComponent(dictWordId)}`
    : `/dictionary?q=${encodeURIComponent(word.characters || word.english || "")}`;

  // A guest never gets the recorder without a visit, even after signing in and out.
  const allowed = currentUser || visit;
  const current = !currentUser && !guestRecordingOn() ? "signin" : screen === "word" && !allowed ? "hello" : screen || (allowed ? "word" : "hello");

  function clearVisit() {
    endVisit();
    setVisit(null); setThisWord(null); setNickname(""); setSaved(null); setDeleted(null); setDeleting(null);
    setCopied(null); setError(null); setNextHref(undefined);
    setScreen(null);
  }

  // A visit doesn't outlive signing in, or a page left open too long on a
  // shared phone, where the thank-you screen shows the code.
  useEffect(() => {
    if (currentUser) { endVisit(); if (visit) setVisit(null); return; }
    if (!visit) return;
    const check = () => {
      if (visitOver(visit)) clearVisit();
    };
    // Timers stop while a phone sleeps, so check again when it wakes.
    const onShow = () => { if (!document.hidden) check(); };
    const t = setInterval(check, 30_000);
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("pageshow", onShow);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("pageshow", onShow);
    };
  }, [currentUser, visit]);

  // Check whether this member already has an active recording for this word listing.
  useEffect(() => {
    if (!ready) return;
    if (!currentUser) { setExisting(null); return; }
    let live = true;
    const token = localStorage.getItem("auth_token");
    if (!token) { setExisting(null); return; }
    fetch(`/api/contributions?wordId=${encodeURIComponent(word.id)}&dialect=${encodeURIComponent(dialect.id)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => (r.ok ? r.json() : { existing: null }))
      .then(d => { if (live) setExisting(d.existing || null); })
      .catch(() => { if (live) setExisting(null); });
    return () => { live = false; };
  }, [ready, currentUser, word.id, dialect.id]);

  async function deleteExisting() {
    if (!existing || removingExisting) return;
    setRemovingExisting(true);
    setError(null);
    try {
      const res = await fetch(`/api/contributions/${existing.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      if (!res.ok) throw new Error();
      setExisting(null);
      refreshOverlay();
    } catch {
      setError("没有删除。请稍后再试。Couldn't delete your previous recording. Please try again.");
    } finally {
      setRemovingExisting(false);
    }
  }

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
    if (sending) return;
    setSending(true); setError(null);
    // A new member agrees to the terms before their first recording. If they
    // close the panel, the recording is still here to send.
    if (!(await ensureGuidelines(currentUser?.id))) { setSending(false); return; }
    try {
      const res = await fetch("/api/contributions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
        body: JSON.stringify({ type: "pronunciation_audio", wordId: word.id, dialect: dialect.id, payload: {}, audioData: clip.base64, audioMimeType: clip.mimeType, durationMs: clip.durationMs }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.status === 409 && d.code === "ALREADY_RECORDED") {
        setExisting(d.existing || { id: null });
        return;
      }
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

  function answer(voicePublic) {
    setVisit(saveVisit({ voicePublic, nickname: nickname.trim(), code: null, sent: [] }));
    setScreen("word");
  }

  // Someone else takes the phone. Clear first, then go on: the next page can
  // be slow or fail, and they must never see the last speaker's code.
  function someoneElse() {
    const href = screen === "thanks" && nextHref;
    clearVisit();
    if (href) router.push(href);
  }

  async function sendGuest(clip) {
    if (visitOver(visit)) { someoneElse(); return; } // never under answers that have run out
    setSending(true); setError(null);
    try {
      const res = await fetch(`/api/record/${encodeURIComponent(word.id)}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adult: true, voicePublic: thisWord ?? visit.voicePublic, visitCode: visit.code || null, dialect: dialect.id, nickname: visit.nickname || null, audioData: clip.base64, audioMimeType: clip.mimeType, durationMs: clip.durationMs }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.status === 503) { setScreen("full"); return; }
      if (res.status === 429) { setScreen("limit"); return; }
      if (res.status === 409) { setScreen("enough"); return; }
      if (!res.ok) throw new Error();
      countRecording();
      setVisit(saveVisit({ ...visit, code: d.deleteToken, sent: [...(d.deleteToken === visit.code ? visit.sent : []), d.id] }));
      setSaved({ id: d.id, code: d.deleteToken, left: d.left });
      setScreen("thanks");
    } catch {
      setError("没有保存。Not saved. Please try again.");
    } finally {
      setSending(false);
    }
  }

  async function copyCode() {
    const { code } = saved;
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

  // This recording, or every one from the visit.
  async function deleteGuest(which) {
    setSending(true); setError(null);
    try {
      const all = which === "all";
      const res = await fetch(all ? "/api/record/guest" : `/api/record/guest/${saved.id}`, {
        method: "DELETE", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(all ? { code: saved.code } : { token: saved.code }),
      });
      if (!res.ok) throw new Error();
      const sent = all ? [] : visit.sent.filter(id => id !== saved.id);
      setVisit(updateVisit({ ...visit, sent, code: sent.length ? visit.code : null }));
      setDeleted({ which, count: visit.sent.length });
      setDeleting(null);
    } catch {
      setError("没有删除。请检查网络，再试一次。Not deleted. Please check your internet and try again.");
    } finally {
      setSending(false);
    }
  }

  const sentCount = visit?.sent.length || 0;
  const someoneElseButton = <SomeoneElse code={visit?.code} onYes={someoneElse} disabled={sending} scale={scale} />;

  let body;
  if (!ready) {
    body = <p style={t20}>请稍等… Loading…</p>;
  } else if (current === "signin") {
    body = (
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {/* Dialect-coloured word showcase matching the Contribute say-panel */}
        <Link
          href={wordEntryHref}
          prefetch={false}
          className="record-showcase record-showcase--link"
          aria-label={`Open full dictionary entry for ${word.english || word.characters}`}
          style={{ background: dialect.color || "var(--ink)" }}
        >
          {word.picture && (
            <div className="record-showcase-photo">
              <Image src={word.picture} alt="" fill priority sizes="(max-width: 600px) 100vw, 560px" style={{ objectFit: "cover" }} />
            </div>
          )}
          <div className="record-showcase-body">
            <div className="record-showcase-dialect" style={{ fontSize: 15 * scale }}>
              <span lang="zh-Hans" style={zh}>{dialect.chinese}</span> · {dialect.name}
            </div>
            <div lang="zh-Hant" className="record-showcase-word" style={{ ...zh, fontSize: Math.round(58 * scale) }}>
              {word.characters}
            </div>
            <MeaningZh word={word} scale={scale} color="var(--folio)" />
            <div className="record-showcase-en" style={{ fontSize: 22 * scale }}>
              {word.english}
            </div>
            {word.romanisation && (
              <div className="romanized record-showcase-rom" style={{ fontSize: 18 * scale }}>
                {word.romanisation}
              </div>
            )}
            <div className="record-showcase-cta" style={{ fontSize: 15 * scale }}>
              <span lang="zh-Hans" style={zh}>查看完整词条</span> · See full word card →
            </div>
          </div>
        </Link>

        {word.conceptId && <JumpToRecordings wordId={word.id} dialect={dialect.id} style={{ fontSize: 18 * scale }} />}

        {/* Main sign-in card */}
        <section style={surfaceCard} aria-labelledby="signin-record-title">
          <h1 id="signin-record-title" style={{ ...t20, fontFamily: "var(--font-serif)", fontSize: 26 * scale, fontWeight: 600, lineHeight: 1.25, margin: "0 0 10px" }}>
            <span lang="zh-Hans" style={{ ...zh, display: "block", fontSize: 24 * scale, marginBottom: 2 }}>登入后，就可以录这个词</span>
            Sign in to record this word
          </h1>
          <p style={{ ...t20, fontSize: 17 * scale, color: "#5E4F3E", margin: "0 0 20px" }}>
            <span lang="zh-Hans" style={{ ...zh, display: "block", marginBottom: 4 }}>免费的。登入后会回到这个词。录音会保存在您的账户里，您随时可以删除。</span>
            It&apos;s free, and you&apos;ll come straight back to this word. Your recordings stay in your account, so you can delete them any time.
          </p>
          <Link href={signInHref} style={{ ...primaryCta, fontSize: 20 * scale }}>
            <span><span lang="zh-Hans" style={zh}>登入，开始录音</span><br />Sign in to record →</span>
          </Link>
        </section>

        {/* Separate warm card for family recording */}
        <section aria-labelledby="family-link-title" style={{ ...surfaceCard, background: "var(--paper-warm)" }}>
          <h2 id="family-link-title" style={{ ...t20, fontFamily: "var(--font-serif)", fontSize: 21 * scale, fontWeight: 600, lineHeight: 1.3, margin: "0 0 8px" }}>
            <span lang="zh-Hans" style={{ ...zh, display: "block" }}>是家里的长辈要录音吗？</span>
            Is an older relative recording?
          </h2>
          <p style={{ ...t20, fontSize: 17 * scale, color: "#5E4F3E", margin: "0 0 16px" }}>
            <span lang="zh-Hans" style={{ ...zh, display: "block", marginBottom: 4 }}>他们不用登入。您做一个家人录音链接，发给他们。他们按一下链接，就可以录音。</span>
            They don&apos;t need to sign in. Make a family link and send it to them — they tap it and record.
          </p>
          <Link href={`/signin?next=${encodeURIComponent("/profile#family-link")}`} style={{ ...outline, fontSize: 19 * scale, textDecoration: "none" }}>
            <span><span lang="zh-Hans" style={zh}>做一个家人录音链接</span><br />Make a family link</span>
          </Link>
          <p style={{ fontSize: 15 * scale, color: "#6E5B46", margin: "10px 0 0", textAlign: "center" }}>
            <span lang="zh-Hans" style={zh}>您要先登入，他们不用。</span> You&apos;ll sign in first. They won&apos;t need to.
          </p>
        </section>
      </div>
    );
  } else if (current === "hello") {
    body = (
      <>
        <h1 style={{ ...t20, fontSize: 28 * scale, fontWeight: 700 }}><span style={zh}>请您说一遍</span> Say this word for us</h1>
        <div className="word-plate">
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
            <span style={{ ...zh, display: "block" }}>不会显示您的名字，只写“A tiagongSG visitor”。您也可以在下面加一个名字。</span>
            Your name isn&apos;t shown. It says &quot;A tiagongSG visitor&quot;. You can add a name below if you like.
          </li>
          <li>
            <span style={{ ...zh, display: "block" }}><strong>这些问题只问一次。</strong>在您关掉这个网页之前，您录的每个词都用同样的回答。发送每个词之前，您都可以改由谁来听。</span>
            <strong>We ask you this once.</strong>{" "}Your answers cover every word you record this visit. You can change who hears any word before you send it.
          </li>
          <li>
            <span style={{ ...zh, display: "block" }}><strong>您会拿到一个删除码。</strong>在您关掉这个网页之前录的词，都可以用它来删除。录完以后，您也可以马上删除。</span>
            <strong>You get one delete code.</strong>{" "}It deletes every recording you make this visit. You can also delete a recording straight after you make it.
          </li>
          <li>
            <span style={{ ...zh, display: "block" }}>如果超过30分钟没有录音，我们会再问一次，也会给您一个新的删除码。</span>
            If you don&apos;t record for 30 minutes, we&apos;ll ask again and give you a new delete code.
          </li>
        </ul>
        <NicknameField value={nickname} onChange={setNickname} scale={scale} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
          <button type="button" onClick={() => setScreen("voice")} style={{ ...bigButton, background: "var(--vermilion)", color: "var(--folio)", fontSize: 22 * scale }}>
            <span><span style={zh}>我已满18岁，同意</span><br />I&apos;m 18 or older and I agree</span>
          </button>
          <button type="button" onClick={() => setScreen("child")} style={{ ...outline, fontSize: 22 * scale }}>
            <span><span style={zh}>我未满18岁</span><br />I&apos;m under 18</span>
          </button>
          <Link href={signInHref} style={{ ...outline, minHeight: 56, fontSize: "1.125rem", textDecoration: "none" }}>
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
          If you say Yes, anyone on tiagongSG can hear your recordings once a checker approves them. If you say No, only the people checking words can hear them.
        </p>
        <p style={{ ...t20, fontWeight: 700 }}>
          <span style={{ ...zh, display: "block" }}>在您关掉这个网页之前，每个词都用这个回答。发送每个词之前，您都可以改。</span>
          This is your answer for every word this visit. You can change it for any word before you send it.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <button type="button" onClick={() => answer(true)} style={{ ...bigButton, background: "var(--vermilion)", color: "var(--folio)", fontSize: 22 * scale }}>可以 Yes</button>
          <button type="button" onClick={() => answer(false)} style={{ ...outline, fontSize: 22 * scale }}>不可以 No</button>
        </div>
      </>
    );
  } else if (current === "word") {
    body = (
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {/* Dialect-coloured word showcase matching the Contribute say-panel */}
        <Link
          href={wordEntryHref}
          prefetch={false}
          className="record-showcase record-showcase--link"
          aria-label={`Open full dictionary entry for ${word.english || word.characters}`}
          style={{ background: dialect.color || "var(--ink)" }}
        >
          {word.picture && (
            <div className="record-showcase-photo">
              <Image src={word.picture} alt="" fill priority sizes="(max-width: 600px) 100vw, 560px" style={{ objectFit: "cover" }} />
            </div>
          )}
          <div className="record-showcase-body">
            <div className="record-showcase-dialect" style={{ fontSize: 15 * scale }}>
              <span lang="zh-Hans" style={zh}>{dialect.chinese}</span> · {dialect.name}
            </div>
            <h1 lang="zh-Hant" className="record-showcase-word" style={{ ...zh, fontSize: Math.round(58 * scale) }}>
              {word.characters || word.english}
            </h1>
            <MeaningZh word={word} scale={scale} color="var(--folio)" />
            <div className="record-showcase-en" style={{ fontSize: 22 * scale }}>
              {word.english}
            </div>
            {word.romanisation && (
              <div className="romanized record-showcase-rom" style={{ fontSize: 18 * scale }}>
                {word.romanisation}
              </div>
            )}
            <div className="record-showcase-cta" style={{ fontSize: 15 * scale }}>
              <span lang="zh-Hans" style={zh}>查看完整词条</span> · See full word card →
            </div>
          </div>
        </Link>

        {word.unconfirmed && <UncheckedNote scale={scale} />}

        {/* Studio recorder card OR already-recorded notice */}
        {currentUser && existing ? (
          <section className="record-studio-card" aria-labelledby="already-recorded-title">
            <div className="record-existing-head">
              <CheckCircle2 size={22} color="#2F6B5A" aria-hidden="true" style={{ flexShrink: 0 }} />
              <h2 id="already-recorded-title" style={{ margin: 0, fontFamily: "var(--font-serif)", fontSize: 20 * scale, color: INK }}>
                <span lang="zh-Hans" style={{ ...zh, display: "block", fontSize: 19 * scale }}>您已经录过这个词了</span>
                You&apos;ve already recorded this word
              </h2>
            </div>
            <p style={{ fontSize: 15 * scale, color: "#5E4F3E", lineHeight: 1.55, margin: "8px 0 14px" }}>
              <span lang="zh-Hans" style={{ ...zh, display: "block", marginBottom: 2 }}>每个词每人只能保存一个录音。如果想重新录，可以先删除原来的录音。</span>
              Each person can submit one recording per word listing. To record a new take, delete your current one first.
            </p>
            {existing.audioClipId && (
              <audio controls src={`/api/audio/${existing.audioClipId}`} style={{ width: "100%", height: 46, marginBottom: 14 }} />
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {existing.id && (
                <button
                  type="button"
                  onClick={deleteExisting}
                  disabled={removingExisting}
                  style={{ ...outline, minHeight: 54, fontSize: 17 * scale, color: "#A3271F", borderColor: "rgba(163, 39, 31, 0.35)" }}
                >
                  <Trash2 size={18} aria-hidden="true" />
                  <span>{removingExisting ? "删除中… Deleting…" : "删除并重新录制 · Delete & record again"}</span>
                </button>
              )}
              <Link href="/contribute" style={{ ...primaryCta, minHeight: 54, fontSize: 17 * scale }}>
                <span><span lang="zh-Hans" style={zh}>录别的词</span> · Record another word →</span>
              </Link>
            </div>
            {error && <p role="alert" style={{ ...t20, color: "#A3271F", textAlign: "center", marginTop: 12 }}>{error}</p>}
          </section>
        ) : (
          <section className="record-studio-card" aria-label="Voice recorder">
            <BigRecorder onSend={currentUser ? sendMember : sendGuest} sending={sending}
              note={!currentUser && (
                <div>
                  <WhoHears yes={thisWord ?? visit.voicePublic} onChange={setThisWord} disabled={sending} scale={scale} />
                  {visit.nickname && (
                    <p style={{ fontSize: 16 * scale, color: INK, lineHeight: 1.35, margin: "8px 4px 0" }}><span lang="zh-Hans" style={zh}>显示的名字：</span>Name shown: <strong>{visit.nickname}</strong></p>
                  )}
                </div>
              )} />
            {currentUser?.voicePrivate && <PrivateVoiceNote reason={currentUser.voicePrivate} style={{ marginTop: 14, fontSize: "1.0625rem" }} />}
            {currentUser && !currentUser.voicePrivate && (
              <p style={{ fontSize: "0.9375rem", color: "#5E4F3E", lineHeight: 1.5, marginTop: 14, textAlign: "center" }}>
                Your recording is public and shows your first name (change or hide it any time in your profile). You can delete it any time.
              </p>
            )}
            {error && <p role="alert" style={{ ...t20, color: "#A3271F", textAlign: "center", marginTop: 12 }}>{error}</p>}
            {!currentUser && someoneElseButton}
          </section>
        )}
      </div>
    );
  } else if (current === "thanks") {
    body = (
      <>
        <h1 style={{ ...t20, fontSize: 30 * scale, fontWeight: 700 }}><span style={zh}>谢谢您！</span> Thank you!</h1>
        {saved?.member && !saved.isPublic ? (
          <p style={t20}><span style={{ ...zh, display: "block" }}>我们收到您的录音了。只有检查的人能听到。</span>We have your recording of {word.characters}. Only the people checking words can hear it.</p>
        ) : saved?.member ? (
          <p style={t20}>Your recording of {word.characters} is on tiagongSG now. You can delete it from the word any time.</p>
        ) : (
          <>
            {deleted && (
              <p role="status" style={{ ...t20, fontWeight: 700 }}>
                <span style={{ ...zh, display: "block" }}>{deleted.which === "all" ? `${deleted.count} 个录音都已经删除了。` : "已经删除了。"}</span>
                {deleted.which === "all" ? `All ${deleted.count} are deleted.` : "It's deleted."}
              </p>
            )}
            {sentCount > 0 && (
              <>
                <p style={t20}>
                  <span style={{ ...zh, display: "block" }}>您录了 {sentCount} 个词。别人听到之前，检查的人会先听。</span>
                  You&apos;ve recorded {sentCount} {sentCount === 1 ? "word" : "words"} this visit. A checker listens before anyone else hears {sentCount === 1 ? "it" : "them"}.
                </p>
                <div style={{ borderBlock: "1px solid var(--rule)", padding: "14px 0", marginBottom: 14 }}>
                  <p style={{ ...t20, margin: "0 0 6px" }}><span style={zh}>您的删除码：</span> Your delete code:</p>
                  <p style={{ fontSize: "1.25rem", fontWeight: 700, fontFamily: "monospace", wordBreak: "break-all", margin: "0 0 8px", color: INK }}>{saved.code}</p>
                  <button type="button" onClick={copyCode} style={{ ...outline, minHeight: 56, fontSize: "1.25rem", marginBottom: 10 }}>
                    {copied ? "✓ 已复制 Copied" : "复制 Copy code"}
                  </button>
                  {copied === false && <p role="alert" style={{ ...t20, color: "#A3271F" }}>没有复制成功，请把删除码抄下来。Couldn&apos;t copy. Please write it down.</p>}
                  <p style={{ ...t20, color: "#5E4F3E" }}>
                    <span style={{ ...zh, display: "block" }}><strong>{sentCount === 1 ? "这个删除码，可以删除这个录音。" : `这一个删除码，可以删除这 ${sentCount} 个录音。`}</strong>如果您在30分钟内再录别的词，删除码不会变。超过30分钟，您会拿到一个新的删除码，但这个还是可以删除{sentCount === 1 ? "这个" : "这些"}录音。请在关掉或刷新网页之前抄下来或复制，因为我们不能再给您看一次。</span>
                    <strong>{sentCount === 1 ? "This code deletes this recording." : `This one code deletes these ${sentCount} recordings.`}</strong>{" "}It stays the same if you record more within 30 minutes. After that you get a new code, and this one still deletes {sentCount === 1 ? "this recording" : "these recordings"}. Write it down or copy it before you close or refresh this page: we can&apos;t show it to you again.
                  </p>
                  <p style={{ ...t20, color: "#5E4F3E", margin: 0 }}>
                    <span style={{ ...zh, display: "block" }}>以后想删除录音，请把删除码用电邮发到 <ContactLink />。如果只想删除一个词，请告诉我们是哪个词。</span>
                    To delete your recordings later, email the code to <ContactLink />. If you want only one word deleted, tell us which.
                  </p>
                </div>
              </>
            )}
          </>
        )}
        {error && <p role="alert" style={{ ...t20, color: "#A3271F" }}>{error}</p>}
        {lookForNext && nextHref !== null && (
          // Holds its place while the next word is looked up, so nothing jumps.
          <Link href={nextHref || "#"} prefetch={false} aria-hidden={!nextHref} tabIndex={nextHref ? undefined : -1}
            style={{ ...bigButton, marginTop: 14, background: "var(--vermilion)", color: "var(--folio)", textDecoration: "none", visibility: nextHref ? "visible" : "hidden" }}>
            <span style={{ textAlign: "center", lineHeight: 1.3 }}><span lang="zh-Hans" style={{ ...zh, display: "block" }}>再录一个词</span>Record another word</span>
          </Link>
        )}
        {!saved?.member && sentCount > 0 && (deleting ? (
          <Ask key={deleting} scale={scale} busy={sending} onYes={() => deleteGuest(deleting)} onNo={() => setDeleting(null)}
            title={deleting === "all"
              ? [`确定要把这 ${sentCount} 个录音全部删除吗？`, `Delete all ${sentCount} recordings from this visit?`]
              : [`确定要删除“${word.characters || word.english}”的录音吗？`, `Delete your recording of ${word.characters || word.english}?`]}
            yes={deleting === "all" ? ["全部删除", "Delete them"] : ["删除", "Delete it"]} no={["不删除", deleting === "all" ? "Keep them" : "Keep it"]}>
            <span lang="zh-Hans" style={{ ...zh, display: "block" }}>删除以后不能恢复。</span>This can&apos;t be undone.
          </Ask>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 14 }}>
            {!deleted && (
              <button type="button" onClick={() => setDeleting("one")} style={{ ...outline, minHeight: 60, fontSize: 20 * scale, color: "#A3271F" }}>
                <span><span lang="zh-Hans" style={{ ...zh, display: "block" }}>删除这个录音</span>Delete this recording</span>
              </button>
            )}
            {sentCount > 1 && (
              <button type="button" onClick={() => setDeleting("all")} style={{ ...outline, minHeight: 60, fontSize: 20 * scale, color: "#A3271F" }}>
                <span><span lang="zh-Hans" style={{ ...zh, display: "block" }}>全部删除（{sentCount} 个录音）</span>Delete all {sentCount} recordings</span>
              </button>
            )}
          </div>
        ))}
        {!saved?.member && someoneElseButton}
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
    <div style={{ position: "fixed", inset: 0, zIndex: 100, background: CREAM, overflowY: "auto" }}>
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "16px 20px 48px", minHeight: "100%", display: "flex", flexDirection: "column" }}>
        <BackToSite />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, minHeight: 48, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "1.1875rem", fontWeight: 700, color: INK }}>
            <DialectSeal dialect={dialect} size={32} />
            <span><span style={zh}>{dialect.chinese}</span> {dialect.name}</span>
          </div>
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
