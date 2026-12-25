import { Fragment } from "react";
import Link from "next/link";
import { CONSENT_COPY } from "@/lib/consentCopy";
import { CONTACT_EMAIL } from "@/lib/contact";
import ContactLink from "@/components/ContactLink";
import PrivateVoiceNote from "@/components/PrivateVoiceNote";

// The consent note (lib/consentCopy.js).
// - kind "short": one line beside a Record button, with a "How we use it" link.
// - kind "full": the "Before you record" list. With onAccept, it ends in the
//   "I understand, start recording" button (shown once before a first recording).
// `voicePrivate` ("age" | "said_no"): their recordings aren't public, so the
// lines saying they are, and which name shows, give way to PrivateVoiceNote.
const link = { color: "#7A5718", fontWeight: 600, textDecoration: "underline", display: "inline-flex", alignItems: "center", minHeight: 44 };
const box = { background: "#FEF9E7", border: "1px solid #D4860B30", borderRadius: "var(--radius-sharp)", padding: "10px 14px", fontSize: "0.875rem", lineHeight: 1.55, color: "#5E4F3E", textAlign: "left" };
const zhStyle = { fontFamily: "var(--font-chinese)" };

// The contact address as a link. As plain text it's one long word, wider than
// this box at the largest text size, and the whole page slides sideways.
const withContact = text => text.split(CONTACT_EMAIL).map((part, i) => <Fragment key={i}>{i > 0 && <ContactLink />}{part}</Fragment>);

export default function ConsentNote({ kind = "short", onAccept, voicePrivate = null, style }) {
  if (kind === "short" && voicePrivate) return <PrivateVoiceNote reason={voicePrivate} style={style} />;
  if (kind === "short") {
    const c = CONSENT_COPY.short;
    return (
      <div className="consent-note" style={{ ...box, ...style }}>
        {c.zh && <p lang="zh-Hans" style={{ margin: "0 0 4px", ...zhStyle, fontSize: "0.9375rem" }}>{c.zh}</p>}
        <p style={{ margin: 0 }}>{c.en}</p>
        <Link href="/privacy" target="_blank" style={link}>How we use it</Link>
      </div>
    );
  }

  const c = CONSENT_COPY.full;
  return (
    <div className="consent-note" style={{ ...box, fontSize: "0.9375rem", padding: "14px 16px", ...style }}>
      <p style={{ margin: "0 0 8px", fontWeight: 700, color: "#1B1511", fontSize: "1rem" }}>
        {c.title.zh && <span lang="zh-Hans" style={{ ...zhStyle, marginRight: 8 }}>{c.title.zh}</span>}
        {c.title.en}
      </p>
      {voicePrivate && <PrivateVoiceNote reason={voicePrivate} style={{ marginBottom: 10 }} />}
      <ul style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 6 }}>
        {c.items.filter(it => !voicePrivate || !it.publicOnly).map((it, i) => (
          <li key={i}>
            {it.label.zh && it.text.zh && (
              <span lang="zh-Hans" style={{ display: "block", ...zhStyle }}><strong>{it.label.zh}</strong>{withContact(it.text.zh)}</span>
            )}
            <strong>{it.label.en}</strong>{" "}{withContact(it.text.en)}
          </li>
        ))}
      </ul>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <Link href="/terms" target="_blank" style={link}>Terms of use</Link>
        <Link href="/privacy" target="_blank" style={link}>Privacy</Link>
      </div>
      {onAccept && (
        <button type="button" onClick={onAccept}
          style={{ width: "100%", minHeight: 52, marginTop: 6, borderRadius: "var(--radius-sharp)", border: "none", background: "#A3271F", color: "white", fontSize: "1rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
          {c.button.zh && <span lang="zh-Hans" style={{ ...zhStyle, marginRight: 8 }}>{c.button.zh}</span>}
          {c.button.en}
        </button>
      )}
    </div>
  );
}
