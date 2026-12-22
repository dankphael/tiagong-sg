'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useModalA11y } from "@/lib/useModalA11y";
import { GUIDELINES_EVENT } from "@/lib/guidelines";

// The panel behind ensureGuidelines(): community guidelines plus the "stay
// safe online" reminder, shown once per account before the first comment,
// contribution, connection request or message. Text follows Community's
// draft guidelines (ops/community/guidelines.md) and child-safety.md.
export default function GuidelinesPrompt() {
  const [pending, setPending] = useState(null); // { userId, resolve }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    function onAsk(e) {
      setPending(prev => {
        // Already showing: the earlier caller's answer counts for both.
        if (prev) {
          const first = prev.resolve;
          return { ...prev, resolve: ok => { first(ok); e.detail.resolve(ok); } };
        }
        return e.detail;
      });
      setError(null);
    }
    window.addEventListener(GUIDELINES_EVENT, onAsk);
    return () => window.removeEventListener(GUIDELINES_EVENT, onAsk);
  }, []);

  function close(ok) {
    pending?.resolve(ok);
    setPending(null);
    setSaving(false);
  }

  const { containerRef, titleId } = useModalA11y(() => close(false), { active: !!pending, focusPanel: true });

  async function agree() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/users/guidelines", {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      if (!res.ok) throw new Error();
      close(true);
    } catch {
      setSaving(false);
      setError("Couldn't save. Please check your connection and try again.");
    }
  }

  if (!pending) return null;

  const item = { margin: "0 0 10px", fontSize: "0.9375rem", lineHeight: 1.55, color: "#1B1511" };
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(12px, 4vw, 24px)" }}
      onClick={() => close(false)}>
      <div ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        style={{ background: "white", borderRadius: 20, padding: "clamp(20px, 5vw, 28px)", maxWidth: 480, width: "100%", maxHeight: "88vh", overflowY: "auto", boxShadow: "0 8px 40px rgba(0,0,0,0.2)", outline: "none" }}
        onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <ShieldCheck size={24} color="#2F6B5A" aria-hidden="true" />
          <h2 id={titleId} style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", color: "#1B1511", margin: 0 }}>Before you post or message</h2>
        </div>
        <p style={{ fontSize: "0.9375rem", color: "#5E4F3E", margin: "0 0 14px", lineHeight: 1.5 }}>
          tiagongSG is for grandparents, parents and grandchildren. Please help keep it warm and safe.
        </p>

        <ul style={{ paddingLeft: 20, margin: "0 0 14px" }}>
          <li style={item}><strong>Be kind.</strong> Correct gently. No insults or mocking of accents.</li>
          <li style={item}><strong>Keep your details private.</strong> Never share your phone number, address, school, NRIC, bank details or passwords, in comments or messages.</li>
          <li style={item}><strong>Never send money</strong> to anyone you met here.</li>
          <li style={item}><strong>Meeting up?</strong> Meet in a public place and tell your family where you&apos;re going. Under 18? A parent must know and agree first.</li>
          <li style={item}><strong>Record only people who agree</strong>, and never a child under 13. Most recordings are public, so tell them that first.</li>
          <li style={item}><strong>Something feels wrong?</strong> Use <strong>Report</strong> or <strong>Block</strong>. We read every report, and reports about children first.</li>
        </ul>

        <p style={{ fontSize: "0.9375rem", color: "#5E4F3E", margin: "0 0 14px", lineHeight: 1.5 }}>
          By tapping <strong>I agree</strong> you accept our{" "}
          <Link href="/terms" target="_blank" style={{ color: "#A3271F", fontWeight: 600 }}>terms of use</Link>{" "}
          (what you add stays yours; you let us show it so learners can learn). Our{" "}
          <Link href="/privacy" target="_blank" style={{ color: "#A3271F", fontWeight: 600 }}>privacy policy</Link> says what we keep.
        </p>

        {error && <div role="alert" style={{ fontSize: "0.875rem", color: "#A3271F", marginBottom: 10 }}>{error}</div>}

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button onClick={() => close(false)}
            style={{ flex: "1 1 120px", minHeight: 48, borderRadius: 10, background: "white", border: "1px solid #E3D7C3", fontSize: "0.9375rem", color: "#5E4F3E", cursor: "pointer", fontFamily: "inherit" }}>
            Not now
          </button>
          <button onClick={agree} disabled={saving}
            style={{ flex: "2 1 180px", minHeight: 48, borderRadius: 10, background: "#1B1511", color: "#F4EDE1", border: "none", fontSize: "0.9375rem", fontWeight: 700, cursor: saving ? "default" : "pointer", fontFamily: "inherit", opacity: saving ? 0.6 : 1 }}>
            {saving ? "Saving…" : "I agree"}
          </button>
        </div>
      </div>
    </div>
  );
}
