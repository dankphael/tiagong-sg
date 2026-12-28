'use client';

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";

// Fast review of held recordings (family links and guests) for one person
// on a phone (elder-first plan; Community's rules: ops/community/
// review-queue-rules.md). One clip per screen, big Approve / Checking only
// / Reject, the next clip plays by itself, and every decision can be
// undone for 5 seconds before it's sent (Reject deletes for good).
// Desktop keys: A approve, C checking only, R reject, N keep/drop nickname,
// Space replay, U undo.
// Server: GET api/review/held, PATCH api/contributions/[id]/review.

const UNDO_MS = 5000;
const INK = "#1B1511";
const big = { width: "100%", minHeight: 72, borderRadius: "var(--radius-sharp)", border: "none", fontSize: "1.375rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 };
const LABEL = { approve: "Approved", checking: "Checking only", reject: "Rejected" };

function auth(json) {
  const h = { Authorization: `Bearer ${localStorage.getItem("auth_token")}` };
  if (json) h["Content-Type"] = "application/json";
  return h;
}

function bodyFor(kind, dropNickname) {
  if (kind === "reject") return { action: "reject" };
  return { action: "accept", checkingOnly: kind === "checking", dropNickname };
}

export default function ListenPage() {
  const { currentUser, ready, showToast } = useApp();
  const [data, setData] = useState(null); // { items, held, cap }
  const [queue, setQueue] = useState([]);
  const [urls, setUrls] = useState({}); // clip id → blob url
  const [started, setStarted] = useState(false);
  const [dropNick, setDropNick] = useState(false);
  const [pending, setPending] = useState(null); // { item, kind, body }
  const [done, setDone] = useState(0);
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const pendingRef = useRef(null);
  const loading = useRef(new Set());
  const allowed = currentUser && (currentUser.accountType === "admin" || currentUser.custodianDialects?.length > 0);

  useEffect(() => {
    if (!allowed) return;
    let live = true;
    fetch("/api/review/held", { headers: auth() })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => { if (live) { setData(d); setQueue(d.items); } })
      .catch(() => { if (live) setData({ items: [], held: 0, cap: 0, failed: true }); });
    return () => { live = false; };
  }, [allowed]);

  // Preload the current clip and the next two, so the next one can start
  // the moment a decision is made.
  useEffect(() => {
    for (const it of queue.slice(0, 3)) {
      if (!it.clipId || urls[it.clipId] || loading.current.has(it.clipId)) continue;
      loading.current.add(it.clipId);
      fetch(`/api/audio/${it.clipId}`, { headers: auth() })
        .then(r => (r.ok ? r.blob() : Promise.reject()))
        .then(b => setUrls(u => ({ ...u, [it.clipId]: URL.createObjectURL(b) })))
        .catch(() => {})
        .finally(() => loading.current.delete(it.clipId));
    }
  }, [queue, urls]);

  const current = queue[0] || null;
  const currentUrl = current ? urls[current.clipId] : null;

  const commit = useCallback(async (p) => {
    try {
      const res = await fetch(`/api/contributions/${p.item.id}/review`, {
        method: "PATCH", headers: auth(true), body: JSON.stringify(p.body), keepalive: true,
      });
      if (!res.ok && res.status !== 409) throw new Error();
      setDone(n => n + 1);
    } catch {
      showToast(`Couldn't save "${p.item.word.characters}". It's back at the end of the list.`, "error");
      setQueue(q => [...q, p.item]);
    }
  }, [showToast]);

  const flush = useCallback(() => {
    clearTimeout(timerRef.current);
    const p = pendingRef.current;
    pendingRef.current = null;
    setPending(null);
    if (p) commit(p);
  }, [commit]);

  // Send a waiting decision if the page is left.
  useEffect(() => {
    const onLeave = () => { if (pendingRef.current) flush(); };
    window.addEventListener("pagehide", onLeave);
    return () => { window.removeEventListener("pagehide", onLeave); onLeave(); };
  }, [flush]);

  const playNow = useCallback(() => {
    const a = audioRef.current;
    if (!a || !a.src) return;
    a.currentTime = 0;
    a.play().catch(() => {});
  }, []);

  // Play an earlier approved clip from another of the maker's links, then
  // put the current clip back so Play again still plays it.
  const playOther = useCallback(async (clipId) => {
    const a = audioRef.current;
    if (!a) return;
    try {
      const r = await fetch(`/api/audio/${clipId}`, { headers: auth() });
      if (!r.ok) throw new Error();
      const url = URL.createObjectURL(await r.blob());
      a.src = url;
      a.onended = () => { a.onended = null; URL.revokeObjectURL(url); if (currentUrl) a.src = currentUrl; };
      a.play().catch(() => {});
    } catch {
      showToast("Couldn't play that one.", "error");
    }
  }, [currentUrl, showToast]);

  const decide = useCallback((kind) => {
    if (!current) return;
    if (pendingRef.current) flush();
    const p = { item: current, kind, body: bodyFor(kind, dropNick && !!current.nickname) };
    pendingRef.current = p;
    setPending(p);
    timerRef.current = setTimeout(flush, UNDO_MS);
    const next = queue[1];
    setQueue(q => q.slice(1));
    setDropNick(false);
    // Start the next clip inside this tap, so the browser allows it.
    const a = audioRef.current;
    if (a) a.onended = null;
    if (a && next && urls[next.clipId]) {
      a.src = urls[next.clipId];
      a.play().catch(() => {});
    }
  }, [current, dropNick, flush, queue, urls]);

  const undo = useCallback(() => {
    const p = pendingRef.current;
    if (!p) return;
    clearTimeout(timerRef.current);
    pendingRef.current = null;
    setPending(null);
    setQueue(q => [p.item, ...q]);
    setDropNick(p.body.dropNickname === true);
    const a = audioRef.current;
    if (a) a.onended = null;
    if (a && urls[p.item.clipId]) { a.src = urls[p.item.clipId]; a.play().catch(() => {}); }
  }, [urls]);

  useEffect(() => {
    function onKey(e) {
      if (e.target.closest?.("input, textarea, select") || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "a") decide("approve");
      else if (k === "c") decide("checking");
      else if (k === "r") decide("reject");
      else if (k === "u") undo();
      else if (k === "n") setDropNick(v => !v);
      else if (k === " ") { e.preventDefault(); playNow(); }
      else return;
      if (!started) setStarted(true);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [decide, undo, playNow, started]);

  if (!ready) return null;
  if (!allowed) {
    return (
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "80px 24px", textAlign: "center" }}>
        <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "1.625rem", color: INK }}>For custodians and admins</h1>
      </div>
    );
  }

  const left = queue.length;
  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "16px 16px 160px", minHeight: "100vh", boxSizing: "border-box" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, minHeight: 44 }}>
        <Link href="/custodian" style={{ color: "#A3271F", fontWeight: 600, display: "inline-flex", alignItems: "center", minHeight: 44 }}>← Queue</Link>
        {data && !data.failed && <span style={{ fontSize: "0.9375rem", color: "#5E4F3E" }}>{left} left · {done} done · {Math.max(0, data.held - done)} of {data.cap} held</span>}
      </div>
      <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "1.5rem", color: INK, margin: "4px 0 12px" }}>Listen to new recordings</h1>

      {/* One element, reused, so the next clip can start inside a tap. */}
      <audio ref={audioRef} src={currentUrl || undefined} autoPlay={started} preload="auto" />

      {!data ? (
        <p style={{ fontSize: "1.0625rem" }}>Loading…</p>
      ) : data.failed ? (
        <p style={{ fontSize: "1.0625rem", color: "#A3271F" }}>Couldn&apos;t load the recordings. Please try again.</p>
      ) : !current ? (
        <div className="card" style={{ padding: 24, textAlign: "center", fontSize: "1.125rem", color: "#5E4F3E" }}>
          All done. Nothing is waiting. {done > 0 && `You checked ${done}.`}
        </div>
      ) : !started ? (
        <button type="button" onClick={() => { setStarted(true); playNow(); }} style={{ ...big, minHeight: 96, background: INK, color: "#FFF8EE" }}>
          ▶ Start listening ({left})
        </button>
      ) : (
        <div className="card" style={{ padding: 18 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "var(--font-chinese)", fontSize: "3.25rem", fontWeight: 700, color: INK, lineHeight: 1.2 }}>{current.word.characters}</div>
            <div style={{ fontSize: "1.25rem", color: "#2F6B5A", fontWeight: 600, marginTop: 6 }}>{current.word.english}</div>
            {current.word.romanisation && <div style={{ fontSize: "1rem", color: "#6E5B46", marginTop: 4 }}>{current.word.romanisation}{current.word.unconfirmed ? " · spelling not sure yet" : ""}</div>}
          </div>

          <button type="button" onClick={playNow} disabled={!currentUrl}
            style={{ ...big, minHeight: 56, fontSize: "1.125rem", background: "var(--folio)", color: INK, border: "2px solid #CDBFA8", margin: "14px 0" }}>
            {currentUrl ? "▶ Play again" : "Loading the recording…"}
          </button>

          <ul style={{ listStyle: "none", padding: 0, margin: "0 0 14px", fontSize: "0.9375rem", color: "#5E4F3E", lineHeight: 1.6 }}>
            <li>{current.source === "guest" ? "Guest, no account" : `Family link · ${current.linkClips} clip${current.linkClips === 1 ? "" : "s"} on this link`}{current.linkClips >= 20 ? " (many: was the link passed around?)" : ""}</li>
            <li>Said 18 or older · agreed {current.consentAt ? new Date(current.consentAt).toLocaleString("en-SG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "(no consent time: reject)"}</li>
            <li>{current.voicePublic ? "Everyone may hear it (they said Yes)" : "Checking only (they said No)"}</li>
          </ul>

          {current.otherVoices?.length > 0 && (
            <div style={{ margin: "0 0 14px" }}>
              <div style={{ fontSize: "0.9375rem", color: "#5E4F3E", marginBottom: 6 }}>
                Approved voices from this maker&apos;s other links. Is this the same person?
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {current.otherVoices.map((clipId, i) => (
                  <button key={clipId} type="button" onClick={() => playOther(clipId)}
                    style={{ minHeight: 44, padding: "0 14px", borderRadius: "var(--radius-sharp)", border: "1.5px solid #CDBFA8", background: "var(--folio)", fontSize: "1rem", cursor: "pointer", fontFamily: "inherit" }}>
                    ▶ Other voice {i + 1}
                  </button>
                ))}
              </div>
            </div>
          )}

          {current.nickname && (
            <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "1rem", minHeight: 44, marginBottom: 12, padding: "6px 10px", borderRadius: "var(--radius-sharp)", background: dropNick ? "#FDEDEC" : "#FEF9E7", cursor: "pointer" }}>
              <input type="checkbox" checked={dropNick} onChange={e => setDropNick(e.target.checked)} style={{ width: 22, height: 22 }} />
              <span>Nickname &quot;<strong>{current.nickname}</strong>&quot;: drop it (keep the clip) <span className="key-hint" style={{ color: "#6E5B46" }}>(N)</span></span>
            </label>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button type="button" onClick={() => decide("approve")} style={{ ...big, background: "#2F6B5A", color: "white" }}>
              Approve{!current.voicePublic ? " (checking only)" : ""} <span className="key-hint" style={{ fontSize: "0.9375rem", opacity: 0.8 }}>A</span>
            </button>
            {current.voicePublic && (
              <button type="button" onClick={() => decide("checking")} style={{ ...big, background: "#B7791F", color: "white" }}>
                Checking only <span className="key-hint" style={{ fontSize: "0.9375rem", opacity: 0.8 }}>C</span>
              </button>
            )}
            <button type="button" onClick={() => decide("reject")} style={{ ...big, background: "var(--folio)", color: "#A3271F", border: "2px solid #A3271F" }}>
              Reject (deletes it) <span className="key-hint" style={{ fontSize: "0.9375rem", opacity: 0.8 }}>R</span>
            </button>
          </div>
          <p style={{ fontSize: "0.875rem", color: "#6E5B46", margin: "12px 0 0", lineHeight: 1.5 }}>
            Reject a child&apos;s voice, other voices, a confused or pushed speaker, or the wrong word. Don&apos;t reject a soft, slow or shaky voice.
          </p>
        </div>
      )}

      {pending && (
        <div role="status" style={{ position: "fixed", left: 12, right: 12, bottom: 84, maxWidth: 536, margin: "0 auto", background: INK, color: "#FFF8EE", borderRadius: "var(--radius-sharp)", padding: "10px 12px 10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, zIndex: 50, fontSize: "1rem" }}>
          <span>{LABEL[pending.kind]}: {pending.item.word.characters}</span>
          <button type="button" onClick={undo} style={{ minHeight: 44, padding: "0 16px", borderRadius: "var(--radius-sharp)", border: "none", background: "#FFF8EE", color: INK, fontSize: "1rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>Undo<span className="key-hint">&nbsp;(U)</span></button>
        </div>
      )}
    </div>
  );
}
