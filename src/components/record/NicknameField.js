'use client';

import { useState } from "react";

// A speaker's optional nickname for the public credit (off by default;
// up to 30 characters). Guests' names are reviewed with the clip; on a
// family link (`instant`) the name is public as soon as the clip is. Used on the family-link
// and guest hello screens.
export default function NicknameField({ value, onChange, scale = 1, instant = false }) {
  const [open, setOpen] = useState(!!value);
  const zh = { fontFamily: "var(--font-chinese)" };
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)}
        style={{ background: "none", border: "none", padding: "0 4px", minHeight: 48, fontSize: 18 * scale, color: "#5E4F3E", textDecoration: "underline", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
        <span style={zh}>想显示名字吗？</span> Want a name shown? (optional)
      </button>
    );
  }
  return (
    <div style={{ margin: "4px 0 8px" }}>
      <label htmlFor="speaker-nickname" style={{ display: "block", fontSize: 18 * scale, color: "#1B1511", marginBottom: 6, lineHeight: 1.45 }}>
        <span style={{ ...zh, display: "block" }}>显示的名字或化名（可以不填）</span>
        Name or nickname to show (you can leave it empty)
      </label>
      <input id="speaker-nickname" value={value} onChange={e => onChange(e.target.value.slice(0, 30))} maxLength={30}
        placeholder="e.g. Ah Huat" autoComplete="off"
        style={{ width: "100%", boxSizing: "border-box", minHeight: 52, fontSize: "1.25rem", padding: "8px 12px", borderRadius: "var(--radius-sharp)", border: "1px solid var(--ink)", fontFamily: "inherit" }} />
      <p style={{ fontSize: "1rem", color: "#5E4F3E", margin: "6px 0 0", lineHeight: 1.45 }}>
        No phone numbers or addresses. {instant ? "If you say Yes to everyone hearing you, it shows as soon as you send." : "A checker looks at it before it's shown."}
      </p>
    </div>
  );
}
