import Link from "next/link";

// The way in to /check ("帮忙看字 / Check words"), on Contribute and Profile.
export default function CheckWordsCard({ style }) {
  return (
    <Link href="/check" className="ledger-row" style={{ borderTop: "1px solid var(--rule)", marginBottom: 20, ...style }}>
      <span lang="zh-Hans" aria-hidden="true" style={{ fontFamily: "var(--font-chinese)", fontSize: "1.875rem", color: "#2F6B5A", flexShrink: 0 }}>看字</span>
      <span className="ledger-main">
        <span style={{ display: "block", fontSize: "1.125rem", fontWeight: 700 }}>帮忙看字 Check words</span>
        <span style={{ display: "block", fontSize: "1rem", color: "var(--ink-2)", lineHeight: 1.45 }}>
          Speak a dialect? Tell us if a word is right, ten at a time. Record how you say it if you like.
        </span>
      </span>
      <span className="ledger-go" aria-hidden="true">→</span>
    </Link>
  );
}
