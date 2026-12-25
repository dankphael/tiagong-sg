import Link from "next/link";
import { notFound } from "next/navigation";
import { query } from "@/lib/db";
import { getWord, wordTitle, wordDescription, wordShareText } from "@/lib/wordEntry";
import SendToFamily from "@/components/SendToFamily";

// One page per built-in dictionary word, so a shared link previews that word
// (WhatsApp, Facebook, Telegram) and search engines can list it. Spec:
// ops/marketing/seo-and-sharing.md (CMO, PR #56). Pages are built on first
// visit and kept for a day; the dictionary pop-up stays the place to hear
// recordings and read comments ("Open in the dictionary").
export const revalidate = 86400;
export const dynamicParams = true;
export async function generateStaticParams() {
  return [];
}

async function hasRecording(wordId) {
  try {
    const { rows } = await query(
      `SELECT 1 FROM word_variants WHERE word_id = $1 AND variant_type = 'pronunciation' LIMIT 1`,
      [wordId]
    );
    return rows.length > 0;
  } catch {
    return false;
  }
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const w = getWord(id);
  if (!w) return { title: "Word not found — tiagongSG", robots: { index: false } };
  const title = wordTitle(w);
  const description = wordDescription(w, { hasRecording: await hasRecording(w.id) });
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/word/${w.id}` },
    openGraph: { title, description, type: "article", url: `/word/${w.id}`, siteName: "tiagongSG" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function WordPage({ params }) {
  const { id } = await params;
  const w = getWord(id);
  if (!w) notFound();

  const label = { fontSize: "0.875rem", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "#6E5B46", marginBottom: 8 };
  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "32px 20px 48px" }}>
      <nav style={{ fontSize: "0.9375rem", marginBottom: 8 }}>
        <Link href="/dictionary" style={{ color: "#A3271F", fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center", minHeight: 44 }}>← Dictionary</Link>
      </nav>

      <article className="card" style={{ padding: "clamp(20px, 5vw, 32px)", borderTop: `6px solid ${w.dialectColor}` }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
          <span style={{ background: `${w.dialectColor}16`, border: `1.5px solid ${w.dialectColor}50`, borderRadius: "var(--radius-sharp)", padding: "3px 12px", fontSize: "0.875rem", color: w.dialectColor, fontWeight: 700 }}>
            {w.dialectName}
          </span>
          {w.partOfSpeech && <span style={{ background: "#EFE6D6", borderRadius: "var(--radius-sharp)", padding: "3px 12px", fontSize: "0.875rem", color: "#6E5B46" }}>{w.partOfSpeech}</span>}
          {w.isDraft && <span className="draft-badge">AI draft</span>}
        </div>

        <h1 style={{ margin: 0 }}>
          {w.headword && <span lang="zh-Hant" style={{ display: "block", fontFamily: "var(--font-chinese)", fontSize: "clamp(2.5rem, 12vw, 3.5rem)", color: "#1B1511", lineHeight: 1.15 }}>{w.headword}</span>}
          <span className="romanized" style={{ display: "block", fontSize: "1.625rem", color: "#1B1511", marginTop: 6 }}>{w.romanisation}</span>
        </h1>
        {w.simplified && <div lang="zh-Hans" style={{ fontSize: "0.9375rem", color: "#6E5B46", marginTop: 4 }}>Simplified: {w.simplified}</div>}
        <p style={{ fontSize: "1.25rem", color: "#2F6B5A", fontWeight: 700, margin: "14px 0 4px" }}>{w.meaning}</p>
        {w.mandarin && <p lang="zh" style={{ fontSize: "1rem", color: "#5E4F3E", margin: 0 }}>Mandarin: {w.mandarin}</p>}

        {w.isDraft && (
          <p style={{ fontSize: "0.875rem", color: "#5E4F3E", background: "#F4EDE1", borderRadius: "var(--radius-sharp)", padding: "10px 12px", marginTop: 16, lineHeight: 1.5 }}>
            Drafted with AI and not yet checked by a native speaker, so the meaning, spelling or tones may be off. Know it? Open it in the dictionary to suggest a fix.
          </p>
        )}

        {w.definitions.length > 1 && (
          <section style={{ marginTop: 20 }}>
            <div style={label}>Other meanings</div>
            <ol style={{ margin: 0, paddingLeft: 22, fontSize: "0.9375rem", lineHeight: 1.6, color: "#1B1511" }}>
              {w.definitions.slice(1).map((d, i) => <li key={i}>{d.english}{d.mandarin ? ` (${d.mandarin})` : ""}</li>)}
            </ol>
          </section>
        )}

        {w.definitions[0]?.examples?.length > 0 && (
          <section style={{ marginTop: 20 }}>
            <div style={label}>Example</div>
            {w.definitions[0].examples.slice(0, 2).map((ex, i) => (
              <div key={i} style={{ fontSize: "0.9375rem", lineHeight: 1.6, marginBottom: 8 }}>
                <div className="romanized" style={{ color: "#1B1511" }}>{ex.text_source_lang}</div>
                <div style={{ color: "#5E4F3E" }}>{ex.text_target_lang}</div>
              </div>
            ))}
          </section>
        )}

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 24 }}>
          <SendToFamily path={`/word/${w.id}`} text={wordShareText(w)} style={{ flex: "1 1 180px" }} />
          <Link href={`/dictionary?word=${encodeURIComponent(w.id)}`}
            style={{ flex: "1 1 180px", display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: 48, borderRadius: "var(--radius-sharp)", border: "1.5px solid #E3D7C3", background: "var(--folio)", color: "#1B1511", fontWeight: 700, fontSize: "0.9375rem", textDecoration: "none" }}>
            Hear it, add yours
          </Link>
        </div>
      </article>

      <p style={{ fontSize: "0.9375rem", color: "#5E4F3E", marginTop: 20, textAlign: "center" }}>
        <Link href={`/learn/${w.dialectId}`} style={{ color: "#A3271F", fontWeight: 600, display: "inline-flex", alignItems: "center", minHeight: 44 }}>Learn more {w.dialectName}</Link> with games and flashcards. Free, no ads.
      </p>
    </div>
  );
}
