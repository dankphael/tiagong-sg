import Link from "next/link";

// The way in to /check ("帮忙看字 / Check words"), on Contribute and Profile.
export default function CheckWordsCard({ style }) {
  return (
    <Link href="/check" className="card"
      style={{ display: "flex", alignItems: "center", gap: 16, padding: 20, marginBottom: 20, textDecoration: "none", color: "#1B1511", border: "2px solid #2F6B5A", minHeight: 64, ...style }}>
      <span lang="zh-Hans" aria-hidden="true" style={{ fontFamily: "var(--font-chinese)", fontSize: "1.875rem", color: "#2F6B5A", flexShrink: 0 }}>看字</span>
      <span>
        <span style={{ display: "block", fontSize: "1.125rem", fontWeight: 700 }}>帮忙看字 Check words</span>
        <span style={{ display: "block", fontSize: "0.9375rem", color: "#5E4F3E", lineHeight: 1.45 }}>
          Speak a dialect? Tell us if a word is right, ten at a time. Record how you say it if you like.
        </span>
      </span>
    </Link>
  );
}
