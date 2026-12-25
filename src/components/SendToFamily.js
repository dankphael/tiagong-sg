'use client';

import { useState } from "react";
import { Send } from "lucide-react";

// "Send to family": opens the phone's share sheet with a pre-filled message
// and the word's link (tagged ?from=share for the referral count). Without
// a share sheet (most desktops), copies the message and link instead.
export default function SendToFamily({ path, text, style, compact = false }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = `${window.location.origin}${path}${path.includes("?") ? "&" : "?"}from=share`;
    if (navigator.share) {
      try {
        await navigator.share({ text, url });
        return;
      } catch (e) {
        if (e?.name === "AbortError") return; // they closed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this message:", `${text} ${url}`);
    }
  }

  return (
    <button type="button" onClick={share}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
        minHeight: 48, padding: compact ? "0 14px" : "0 20px", borderRadius: "var(--radius-sharp)",
        background: "#2F6B5A", color: "white", border: "none", fontSize: "0.9375rem", fontWeight: 700,
        cursor: "pointer", fontFamily: "inherit", ...style,
      }}>
      <Send size={16} aria-hidden="true" /> {copied ? "Copied. Paste it in your chat" : "Send to family"}
    </button>
  );
}
