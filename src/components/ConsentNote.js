import Link from "next/link";
import { CONSENT_COPY } from "@/lib/consentCopy";

// Short note on how recordings are used (see lib/consentCopy.js).
// kind: "record" (beside a Record button) or "signin".
export default function ConsentNote({ kind = "record", style }) {
  const copy = CONSENT_COPY[kind];
  if (!copy) return null;
  const link = { color: "#7A5718", fontWeight: 600, textDecoration: "underline", display: "inline-flex", alignItems: "center", minHeight: 44 };
  return (
    <div className="consent-note" style={{
      background: "#FEF9E7", border: "1px solid #D4860B30", borderRadius: 10,
      padding: "10px 14px", fontSize: 14, lineHeight: 1.55, color: "#5E4F3E", textAlign: "left", ...style,
    }}>
      {copy.zh && <p lang="zh-Hans" style={{ margin: "0 0 4px", fontFamily: "var(--font-chinese)", fontSize: 15 }}>{copy.zh}</p>}
      <p style={{ margin: 0 }}>{copy.en}</p>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <Link href="/terms" target="_blank" style={link}>Terms of use</Link>
        <Link href="/privacy" target="_blank" style={link}>Privacy</Link>
      </div>
    </div>
  );
}
