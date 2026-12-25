import Link from "next/link";

// Unknown ids, and words withdrawn from the dictionary for redrafting (their
// old shared links land here).
export default function WordNotFound() {
  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "64px 24px", textAlign: "center" }}>
      <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "1.625rem", color: "#1B1511", marginBottom: 10 }}>This word isn&apos;t in the dictionary right now</h1>
      <p style={{ fontSize: "1rem", color: "#5E4F3E", lineHeight: 1.6, marginBottom: 24 }}>
        It may be being redrafted by our language team. Try searching for it instead.
      </p>
      <Link href="/dictionary" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: 48, padding: "0 24px", borderRadius: "var(--radius-sharp)", background: "#1B1511", color: "#F4EDE1", fontWeight: 700, textDecoration: "none" }}>
        Open the dictionary
      </Link>
    </div>
  );
}
