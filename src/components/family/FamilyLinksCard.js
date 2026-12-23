'use client';

import { useEffect, useRef, useState } from "react";
import { Play, Copy, Send, X, UserPlus } from "lucide-react";
import { FamilyLinkIcon } from "@/components/icons";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import { withVia } from "@/lib/referralClient";

// Profile → "录音 Record with your family" (ops/tech/family-link.md).
// A member makes a link for an older relative, sends it on WhatsApp, and
// sees, plays and deletes every recording made through it. The token is
// shown once by the server; this browser keeps a copy so it can be copied
// again here while the link is open.
const TOKENS_KEY = "tg_family_tokens";
const NEUTRAL = "A tiagongSG family";
// DRAFT for the CMO to replace.
const whatsappText = (url, dialectName) =>
  `Can you help me? Tap this link and say a few words in ${dialectName} for tiagongSG. It only takes a few minutes: ${url}`;

function readTokens() {
  try { return JSON.parse(localStorage.getItem(TOKENS_KEY) || "{}") || {}; } catch { return {}; }
}
function saveToken(id, token) {
  try { localStorage.setItem(TOKENS_KEY, JSON.stringify({ ...readTokens(), [id]: token })); } catch {}
}
function auth(json) {
  const h = { Authorization: `Bearer ${localStorage.getItem("auth_token")}` };
  if (json) h["Content-Type"] = "application/json";
  return h;
}
const STATUS = {
  pending: "Not public, waiting for a check",
  accepted: "Public",
  published: "Public",
  review_only: "Not public, for checking only",
};
const btn = { minHeight: 44, padding: "0 14px", borderRadius: 10, fontSize: "0.9375rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: 6, justifyContent: "center" };
const dark = { ...btn, background: "#1B1511", color: "#F4EDE1", border: "none" };
const light = { ...btn, background: "white", color: "#1B1511", border: "1.5px solid #CDBFA8" };

export default function FamilyLinksCard() {
  const { currentUser, showToast } = useApp();
  const [links, setLinks] = useState(null);
  const [making, setMaking] = useState(false);
  const [dialect, setDialect] = useState(null);
  const [label, setLabel] = useState("");
  const [credit, setCredit] = useState("family"); // family | name | place
  const [place, setPlace] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(null); // { url, dialectName, credit }
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [reload, setReload] = useState(0);
  const [quest, setQuest] = useState(null);
  const [next, setNext] = useState(null); // "Next person": { id, label, error }
  const audioRef = useRef(null);
  const readyRef = useRef(null);
  const nextRef = useRef(null);

  useEffect(() => {
    if (!currentUser) return;
    let live = true;
    fetch("/api/family-links", { headers: auth() })
      .then(r => (r.ok ? r.json() : []))
      .then(d => { if (live) setLinks(Array.isArray(d) ? d : []); })
      .catch(() => { if (live) setLinks([]); });
    fetch("/api/family-links/quest", { headers: auth() })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (live) setQuest(d); })
      .catch(() => {});
    return () => { live = false; };
  }, [currentUser, reload]);

  // /profile#family-link (from /contribute): the card appears after the
  // page loads, so the browser can't jump to it by itself.
  const loaded = links !== null;
  useEffect(() => {
    if (!loaded || window.location.hash !== "#family-link") return;
    const t = setTimeout(() => document.getElementById("family-link")?.scrollIntoView({ block: "start", behavior: "instant" }), 300);
    return () => clearTimeout(t);
  }, [loaded]);

  // The new link shows at the top of the card; "Next person" may be far below.
  useEffect(() => {
    if (!ready?.next) return;
    readyRef.current?.focus({ preventScroll: true });
    readyRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [ready]);

  // Bring the whole "Next person" box into view, not only its first lines.
  const nextId = next?.id;
  useEffect(() => {
    if (!nextId) return;
    nextRef.current?.focus({ preventScroll: true });
    nextRef.current?.scrollIntoView({ block: "center", behavior: "instant" });
  }, [nextId]);

  if (!currentUser) return null;
  const dName = id => dialects.find(d => d.id === id)?.name || id;

  async function make() {
    setBusy(true);
    try {
      const res = await fetch("/api/family-links", {
        method: "POST", headers: auth(true),
        body: JSON.stringify({
          dialect, label: label.trim() || null,
          creditMaker: credit === "name",
          place: credit === "place" ? place.trim() || null : null,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) { showToast(d.error || "Couldn't make the link", "error"); return; }
      saveToken(d.id, d.token);
      setReady({
        url: withVia(`${window.location.origin}${d.path}`), dialectName: dName(d.dialect),
        credit: d.credit || NEUTRAL,
      });
      setMaking(false); setDialect(null); setLabel(""); setCredit("family"); setPlace("");
      setReload(n => n + 1);
    } catch {
      showToast("Network error. Please try again.", "error");
    } finally {
      setBusy(false);
    }
  }

  // Closes this link and opens one for the next speaker. The server copies
  // only the dialect and the credit choice.
  async function nextPerson() {
    setBusy(true);
    try {
      const res = await fetch("/api/family-links", {
        method: "POST", headers: auth(true),
        body: JSON.stringify({ replaces: next.id, label: next.label.trim() || null }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) { setNext(n => ({ ...n, error: d.error || "Couldn't make the new link. Please try again." })); return; }
      saveToken(d.id, d.token);
      setReady({
        url: withVia(`${window.location.origin}${d.path}`), dialectName: dName(d.dialect),
        credit: d.credit || NEUTRAL, next: true,
      });
      setNext(null); setMaking(false);
      setReload(n => n + 1);
    } catch {
      setNext(n => ({ ...n, error: "Network error. Please try again." }));
    } finally {
      setBusy(false);
    }
  }

  async function copy(url) {
    try { await navigator.clipboard.writeText(url); showToast("Link copied", "success"); }
    catch { showToast("Couldn't copy. Press and hold the link to copy it.", "error"); }
  }

  async function play(clipId) {
    try {
      const res = await fetch(`/api/audio/${clipId}`, { headers: auth() });
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      audioRef.current?.pause();
      audioRef.current = new Audio(url);
      audioRef.current.onended = () => URL.revokeObjectURL(url);
      await audioRef.current.play();
    } catch {
      showToast("Couldn't play it", "error");
    }
  }

  async function closeLink(id) {
    const res = await fetch(`/api/family-links/${id}`, { method: "DELETE", headers: auth() });
    if (res.ok) { showToast("Link closed", "success"); setReload(n => n + 1); }
    else showToast("Couldn't close it", "error");
  }

  async function deleteClip(id) {
    const res = await fetch(`/api/contributions/${id}`, { method: "DELETE", headers: auth() });
    if (res.ok) { showToast("Deleted", "success"); setConfirmDelete(null); setReload(n => n + 1); }
    else showToast("Couldn't delete it", "error");
  }

  const tokens = typeof window !== "undefined" ? readTokens() : {};

  return (
    <section id="family-link" className="card" style={{ padding: 20, marginTop: 16, scrollMarginTop: 80 }} aria-labelledby="family-links-title">
      <h2 id="family-links-title" style={{ fontSize: "1.25rem", color: "#1B1511", margin: "0 0 6px", display: "flex", alignItems: "center", gap: 8 }}>
        <FamilyLinkIcon size={24} color="#A3271F" /><span style={{ fontFamily: "var(--font-chinese)", whiteSpace: "nowrap" }}>录音</span> Record with your family
      </h2>
      <p style={{ fontSize: "0.9375rem", color: "#5E4F3E", margin: "0 0 14px", lineHeight: 1.55 }}>
        Help an older family member record words in their dialect. Make a link and send it to them on WhatsApp.
      </p>

      {quest && (
        <div style={{ background: quest.done ? "#EAFAF1" : "#FEF9E7", border: `1px solid ${quest.done ? "#2F6B5A40" : "#B7791F40"}`, borderRadius: 12, padding: "12px 14px", marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, fontSize: "0.9375rem", color: "#1B1511" }}>
            <strong>Quest: 3 family voices</strong>
            <span>{quest.done ? `Done · +${quest.xp} XP` : `${Math.min(quest.voices, quest.goal)} of ${quest.goal} · +${quest.xp} XP`}</span>
          </div>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={quest.goal} aria-valuenow={Math.min(quest.voices, quest.goal)} aria-label="Family voices"
            style={{ height: 10, borderRadius: 999, background: "#EBE1CF", overflow: "hidden", margin: "8px 0 6px" }}>
            <div style={{ width: `${(Math.min(quest.voices, quest.goal) / quest.goal) * 100}%`, height: "100%", background: quest.done ? "#2F6B5A" : "#B7791F" }} />
          </div>
          <div style={{ fontSize: "0.875rem", color: "#5E4F3E", lineHeight: 1.5 }}>
            {quest.done
              ? "Thank you for bringing your family's voices to tiagongSG."
              : "A voice counts once another member upvotes one of their public recordings. Make a separate link for each person."}
          </div>
        </div>
      )}

      {ready && (
        <div ref={readyRef} tabIndex={-1} style={{ scrollMarginTop: 80, background: "#EAFAF1", border: "1px solid #2F6B5A40", borderRadius: 12, padding: 14, marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: "1rem", color: "#1B1511", marginBottom: 6 }}>{ready.next ? "The next person's link is ready" : "Your link is ready"}</div>
          <div style={{ fontSize: "0.875rem", wordBreak: "break-all", color: "#1B1511", marginBottom: 10 }}>{ready.url}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <a href={`https://wa.me/?text=${encodeURIComponent(whatsappText(ready.url, ready.dialectName))}`} target="_blank" rel="noopener noreferrer" style={{ ...dark, background: "#2F6B5A", textDecoration: "none" }}>
              <Send size={16} aria-hidden="true" /> Send on WhatsApp
            </a>
            <button type="button" onClick={() => copy(ready.url)} style={light}><Copy size={16} aria-hidden="true" /> Copy link</button>
            <a href={ready.url} rel="noreferrer" style={{ ...light, textDecoration: "none" }}>Open on this phone</a>
          </div>
          <p style={{ fontSize: "0.875rem", color: "#5E4F3E", margin: "10px 0 0", lineHeight: 1.5 }}>
            It works for 14 days or 40 recordings. If the speaker says yes, their recordings are public as soon as they send them. If they say no, only you and our checkers can hear them.
            The credit will say &quot;{ready.credit}&quot;. The speaker can add their own nickname.
          </p>
        </div>
      )}

      {!making ? (
        <button type="button" onClick={() => { setMaking(true); setReady(null); }} style={dark}>Make a family link</button>
      ) : (
        <div style={{ border: "1px solid #EBE1CF", borderRadius: 12, padding: 14 }}>
          <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 8 }}>Which dialect?</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
            {dialects.map(d => (
              <button key={d.id} type="button" onClick={() => setDialect(d.id)} aria-pressed={dialect === d.id}
                style={{ ...light, ...(dialect === d.id ? { background: "#1B1511", color: "#F4EDE1", borderColor: "#1B1511" } : {}) }}>
                <span style={{ fontFamily: "var(--font-chinese)" }}>{d.chinese}</span> {d.name}
              </button>
            ))}
          </div>
          <label style={{ display: "block", fontSize: "0.9375rem", fontWeight: 600, marginBottom: 6 }} htmlFor="family-label">
            Who is it for? <span style={{ fontWeight: 400, color: "#5E4F3E" }}>(only you see this)</span>
          </label>
          <input id="family-label" aria-label="Who is it for? Only you see this. For example, Ah Ma" value={label} onChange={e => setLabel(e.target.value)} maxLength={40} placeholder="e.g. Ah Ma"
            style={{ width: "100%", minHeight: 44, fontSize: "1rem", padding: "8px 12px", borderRadius: 10, border: "1.5px solid #CDBFA8", marginBottom: 12, fontFamily: "inherit", boxSizing: "border-box" }} />
          <fieldset style={{ border: "none", padding: 0, margin: "0 0 14px" }}>
            <legend style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: 6 }}>Credit on the recordings</legend>
            {[
              ["family", `"${NEUTRAL}"`],
              ["name", `Your public name, e.g. "${currentUser.firstName || "Your name"}'s family" (18 and over)`],
              ["place", `"Recorded at …" a centre or event (18 and over)`],
            ].map(([v, text]) => (
              <label key={v} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: "0.9375rem", lineHeight: 1.45, minHeight: 44, cursor: "pointer" }}>
                <input type="radio" name="family-credit" value={v} checked={credit === v} onChange={() => setCredit(v)} style={{ width: 22, height: 22, flexShrink: 0 }} />
                <span>{text}</span>
              </label>
            ))}
            {credit === "place" && (
              <input aria-label="Place name" value={place} onChange={e => setPlace(e.target.value)} maxLength={60} placeholder="e.g. Bedok Active Ageing Centre"
                style={{ width: "100%", minHeight: 44, fontSize: "1rem", padding: "8px 12px", borderRadius: 10, border: "1.5px solid #CDBFA8", marginTop: 6, fontFamily: "inherit", boxSizing: "border-box" }} />
            )}
          </fieldset>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" onClick={make} disabled={!dialect || busy || (credit === "place" && !place.trim())} style={{ ...dark, opacity: !dialect || busy || (credit === "place" && !place.trim()) ? 0.5 : 1 }}>Make link</button>
            <button type="button" onClick={() => setMaking(false)} style={light}>Cancel</button>
          </div>
        </div>
      )}

      {links && links.length > 0 && (
        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          {links.map(l => {
            const token = tokens[l.id];
            const url = token && typeof window !== "undefined" ? withVia(`${window.location.origin}/r/${token}`) : null;
            const ends = new Date(l.expires_at).toLocaleDateString("en-SG", { day: "numeric", month: "short" });
            return (
              <div key={l.id} style={{ borderTop: "1px solid #EBE1CF", paddingTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <div style={{ fontSize: "0.9375rem", color: "#1B1511" }}>
                    <strong>{l.label || "Family link"}</strong> · {dName(l.dialect)} · {l.recorded} of {l.max_clips} recorded · {l.open ? `ends ${ends}` : "closed"}
                  </div>
                  {!l.closed_at && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {next?.id !== l.id && (
                        <button type="button" onClick={() => setNext({ id: l.id, label: "", error: null })} style={dark}>
                          <UserPlus size={16} aria-hidden="true" /> <span><span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)" }}>下一位</span> Next person</span>
                        </button>
                      )}
                      {l.open && url && <button type="button" onClick={() => copy(url)} style={light}><Copy size={15} aria-hidden="true" /> Copy</button>}
                      {l.open && <button type="button" onClick={() => closeLink(l.id)} style={light}><X size={15} aria-hidden="true" /> Close link</button>}
                    </div>
                  )}
                </div>
                {next?.id === l.id && !l.closed_at && (
                  <div ref={nextRef} tabIndex={-1} style={{ border: "1px solid #EBE1CF", borderRadius: 12, padding: 14, marginTop: 10 }}>
                    <p style={{ fontSize: "1rem", color: "#1B1511", margin: "0 0 10px", lineHeight: 1.5 }}>
                      This closes the link above and makes a new one in {dName(l.dialect)}{l.credit_place ? ` at ${l.credit_place}` : ""}. The recordings stay.
                    </p>
                    <label htmlFor="next-label" style={{ display: "block", fontSize: "0.9375rem", fontWeight: 600, marginBottom: 6 }}>
                      Who&apos;s next? <span style={{ fontWeight: 400, color: "#5E4F3E" }}>(optional, only you see this)</span>
                    </label>
                    <input id="next-label" autoComplete="off" value={next.label} onChange={e => setNext(n => ({ ...n, label: e.target.value }))} maxLength={40} placeholder="e.g. Ah Kong"
                      style={{ width: "100%", minHeight: 44, fontSize: "1rem", padding: "8px 12px", borderRadius: 10, border: "1.5px solid #CDBFA8", marginBottom: 12, fontFamily: "inherit", boxSizing: "border-box" }} />
                    {next.error && <p role="alert" style={{ fontSize: "1rem", color: "#A3271F", margin: "0 0 12px", lineHeight: 1.5 }}>{next.error}</p>}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      <button type="button" onClick={nextPerson} disabled={busy} style={{ ...dark, opacity: busy ? 0.5 : 1 }}>Close it and make a new link</button>
                      <button type="button" onClick={() => setNext(null)} disabled={busy} style={light}>Cancel</button>
                    </div>
                  </div>
                )}
                {l.clips.length > 0 && (
                  <ul style={{ listStyle: "none", padding: 0, margin: "8px 0 0", display: "flex", flexDirection: "column", gap: 6 }}>
                    {l.clips.map(c => (
                      <li key={c.id} style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: "0.9375rem" }}>
                        <span style={{ fontFamily: "var(--font-chinese)", fontWeight: 700 }}>{c.characters}</span>
                        <span style={{ color: "#5E4F3E", flex: 1, minWidth: 80 }}>{c.english}</span>
                        <span style={{ fontSize: "0.875rem", color: "#7A5718" }}>{STATUS[c.status] || c.status}</span>
                        {c.clipId && <button type="button" onClick={() => play(c.clipId)} style={light} aria-label={`Play ${c.english}`}><Play size={15} aria-hidden="true" /> Play</button>}
                        {confirmDelete === c.id ? (
                          <>
                            <button type="button" onClick={() => deleteClip(c.id)} style={{ ...dark, background: "#A3271F" }}>Delete it</button>
                            <button type="button" onClick={() => setConfirmDelete(null)} style={light}>Keep</button>
                          </>
                        ) : (
                          <button type="button" onClick={() => setConfirmDelete(c.id)} style={{ ...light, color: "#A3271F" }}>
                            <span lang="zh-Hans">删除</span> Delete
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
