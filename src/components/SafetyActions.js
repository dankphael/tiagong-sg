'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { Flag, Ban } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { useModalA11y } from "@/lib/useModalA11y";
import { REPORT_REASONS } from "@/lib/reportReasons";

const linkButton = {
  background: "none", border: "none", cursor: "pointer", fontFamily: "inherit",
  fontSize: "0.875rem", fontWeight: 600, color: "#6E5B46", padding: "0 6px", minHeight: 44,
  display: "inline-flex", alignItems: "center", gap: 4,
};

function Dialog({ onClose, title, children }) {
  const { containerRef, titleId } = useModalA11y(onClose);
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 110, display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(12px, 4vw, 24px)" }}
      onClick={onClose}>
      <div ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        style={{ background: "var(--folio)", borderRadius: "var(--radius-sharp)", padding: "clamp(20px, 5vw, 28px)", maxWidth: 440, width: "100%", maxHeight: "88vh", overflowY: "auto", outline: "none", textAlign: "left" }}
        onClick={e => e.stopPropagation()}>
        <h2 id={titleId} style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", color: "#1B1511", margin: "0 0 8px" }}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

const secondary = { flex: "1 1 120px", minHeight: 48, borderRadius: "var(--radius-sharp)", background: "var(--folio)", border: "1px solid #E3D7C3", fontSize: "0.9375rem", color: "#5E4F3E", cursor: "pointer", fontFamily: "inherit" };
const primary = { flex: "2 1 160px", minHeight: 48, borderRadius: "var(--radius-sharp)", background: "#A3271F", color: "white", border: "none", fontSize: "0.9375rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" };

// "Report" link + dialog. targetType: comment | variant | chat | user.
// Reports go to the admin Reports tab (POST /api/reports).
export function ReportButton({ targetType, targetId, what = "this", style }) {
  const { currentUser, showToast } = useApp();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  function start() {
    if (!currentUser) { setOpen("signin"); return; }
    setReason(""); setNote(""); setError(null); setOpen(true);
  }

  async function send() {
    if (!reason) { setError("Please choose a reason."); return; }
    setSending(true); setError(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
        body: JSON.stringify({ targetType, targetId, reason, note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Couldn't send the report. Please try again."); return; }
      setOpen(false);
      showToast("Thank you. We'll look at it soon.", "success");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button type="button" onClick={start} style={{ ...linkButton, ...style }} aria-label={`Report ${what}`}>
        <Flag size={13} aria-hidden="true" /> Report
      </button>
      {open === "signin" && (
        <Dialog title="Sign in to report" onClose={() => setOpen(false)}>
          <p style={{ fontSize: "0.9375rem", color: "#5E4F3E", lineHeight: 1.5, margin: "0 0 16px" }}>
            Reports come from members, so we can follow up. You can also email us. The address is on the Privacy page.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button onClick={() => setOpen(false)} style={secondary}>Close</button>
            <Link href="/signin" style={{ ...primary, display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>Sign in</Link>
          </div>
        </Dialog>
      )}
      {open === true && (
        <Dialog title={`Report ${what}`} onClose={() => setOpen(false)}>
          <p style={{ fontSize: "0.875rem", color: "#5E4F3E", margin: "0 0 12px", lineHeight: 1.5 }}>
            Only the tiagongSG team sees reports. The person isn&apos;t told who reported them.
          </p>
          <fieldset style={{ border: "none", padding: 0, margin: "0 0 12px" }}>
            <legend style={{ fontSize: "0.875rem", fontWeight: 700, color: "#1B1511", marginBottom: 6 }}>What&apos;s wrong?</legend>
            {REPORT_REASONS.map(r => (
              <label key={r.id} style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 44, fontSize: "0.9375rem", color: "#1B1511", cursor: "pointer" }}>
                <input type="radio" name="report-reason" value={r.id} checked={reason === r.id} onChange={() => setReason(r.id)}
                  style={{ width: 20, height: 20, accentColor: "#A3271F" }} />
                {r.label}
              </label>
            ))}
          </fieldset>
          <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 700, color: "#1B1511", marginBottom: 6 }} htmlFor="report-note">
            Anything else we should know? (optional)
          </label>
          <textarea id="report-note" value={note} onChange={e => setNote(e.target.value)} maxLength={500} rows={3}
            className="input" style={{ width: "100%", fontSize: "1rem", padding: 10, marginBottom: 12, resize: "vertical" }} />
          {reason === "child_safety" && (
            <p style={{ fontSize: "0.875rem", color: "#7A1F18", background: "#FDEDEC", borderRadius: "var(--radius-sharp)", padding: "10px 12px", margin: "0 0 12px", lineHeight: 1.5 }}>
              If a child is in danger right now, call the police on <strong>999</strong>.
            </p>
          )}
          {error && <div role="alert" style={{ fontSize: "0.875rem", color: "#A3271F", marginBottom: 10 }}>{error}</div>}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button onClick={() => setOpen(false)} style={secondary}>Cancel</button>
            <button onClick={send} disabled={sending} style={{ ...primary, opacity: sending ? 0.6 : 1 }}>
              {sending ? "Sending…" : "Send report"}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}

// "Block" / "Unblock" for another member, with a confirm step. onChange(b)
// runs after it changes (e.g. the chat closes).
export function BlockButton({ userId, name, onChange, style }) {
  const { currentUser, showToast } = useApp();
  const [blocked, setBlocked] = useState(null); // null = unknown yet
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!currentUser || !userId) return;
    let live = true;
    fetch("/api/blocks", { headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (live && d) setBlocked((d.blocked || []).includes(userId)); })
      .catch(() => {});
    return () => { live = false; };
  }, [currentUser, userId]);

  if (!currentUser || currentUser.id === userId || blocked === null) return null;

  async function change(next) {
    setBusy(true);
    const token = localStorage.getItem("auth_token");
    try {
      const res = next
        ? await fetch("/api/blocks", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ userId }) })
        : await fetch(`/api/blocks?userId=${userId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) { showToast("Couldn't change that. Please try again.", "error"); return; }
      setBlocked(next);
      setConfirming(false);
      showToast(next ? `${name || "Member"} is blocked` : `${name || "Member"} is unblocked`, "success");
      onChange?.(next);
    } catch {
      showToast("Network error. Please try again.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => (blocked ? change(false) : setConfirming(true))} disabled={busy}
        style={{ ...linkButton, ...style }}>
        <Ban size={13} aria-hidden="true" /> {blocked ? "Unblock" : "Block"}
      </button>
      {confirming && (
        <Dialog title={`Block ${name || "this member"}?`} onClose={() => setConfirming(false)}>
          <ul style={{ fontSize: "0.9375rem", color: "#1B1511", lineHeight: 1.55, paddingLeft: 20, margin: "0 0 14px" }}>
            <li>They can&apos;t send you requests or messages, and your chat closes.</li>
            <li>You won&apos;t see each other in Find people.</li>
            <li>They aren&apos;t told. You can unblock them on their profile.</li>
          </ul>
          <p style={{ fontSize: "0.875rem", color: "#5E4F3E", margin: "0 0 14px" }}>If they did something wrong, please Report them too.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button onClick={() => setConfirming(false)} style={secondary}>Cancel</button>
            <button onClick={() => change(true)} disabled={busy} style={{ ...primary, opacity: busy ? 0.6 : 1 }}>Block</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
