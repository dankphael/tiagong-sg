import Link from "next/link";
import { notFound } from "next/navigation";
import { query } from "@/lib/db";
import { heardIds } from "@/lib/sprintVoices";
import { getWord, wordTitle, wordDescription, wordShareText } from "@/lib/wordEntry";
import { getEntryWithCustodianFixes } from "@/lib/custodianFixesServer";
import { entryHash } from "@/lib/review";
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

async function hasRecording(w) {
  try {
    const { rows } = await query(
      `SELECT 1 FROM word_variants WHERE word_id = ANY($1::text[]) AND (dialect = $2 OR word_id NOT LIKE 'sprint:%') AND variant_type = 'pronunciation' LIMIT 1`,
      [heardIds(w.dialectId, w.id), w.dialectId]
    );
    return rows.length > 0;
  } catch {
    return false;
  }
}

async function isCustodianChecked(w) {
  try {
    const hash = entryHash({
      headword: { traditional: w.headword, romanized: w.romanisation },
      definitions: w.definitions,
    });
    const { rows } = await query(
      `SELECT 1 FROM entry_reviews
        WHERE entry_id = $1 AND entry_hash = $2 AND counted AND answer = 'correct'
        LIMIT 1`,
      [w.id, hash]
    );
    return rows.length > 0;
  } catch {
    return false;
  }
}

async function getResolvedWord(id) {
  const w = getWord(id);
  if (!w) return null;
  const [patched, checked] = await Promise.all([
    getEntryWithCustodianFixes({
      id: w.id,
      headword: { traditional: w.headword, romanized: w.romanisation },
      definitions: w.definitions,
      pronunciations: w.pronunciations,
    }),
    w.isDraft ? isCustodianChecked(w) : Promise.resolve(false),
  ]);
  if (!patched?.custodianFix) {
    return checked ? { ...w, isDraft: false } : w;
  }
  return {
    ...w,
    headword: patched.headword?.traditional || w.headword,
    romanisation: patched.headword?.romanized || w.romanisation,
    meaning: patched.definitions?.[0]?.english || w.meaning,
    definitions: patched.definitions || w.definitions,
    pronunciations: patched.pronunciations || w.pronunciations,
    isDraft: false,
  };
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const w = await getResolvedWord(id);
  if (!w) return { title: "Word not found — tiagongSG", robots: { index: false } };
  const title = wordTitle(w);
  const description = wordDescription(w, { hasRecording: await hasRecording(w) });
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
  const w = await getResolvedWord(id);
  if (!w) notFound();

  const label = { fontFamily: "var(--font-serif)", fontSize: "1.1875rem", fontWeight: 600, marginBottom: 6 };
  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "32px 20px 48px" }}>
      <nav style={{ fontSize: "1rem", marginBottom: 8 }}>
        <Link href="/dictionary" style={{ color: "#A3271F", fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center", minHeight: 44 }}>← Dictionary</Link>
      </nav>

      <article style={{ padding: "24px 0", borderBlock: "1px solid var(--rule)" }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
          <span className="stamp" style={{ color: w.dialectColor }}>
            {w.dialectName}
          </span>
          {w.partOfSpeech && <span className="stamp">{w.partOfSpeech}</span>}
          {w.isDraft && <span className="draft-badge">AI draft</span>}
        </div>

        <h1 style={{ margin: 0 }}>
          {w.headword && <span lang="zh-Hant" style={{ display: "block", fontFamily: "var(--font-chinese)", fontSize: "clamp(2.5rem, 12vw, 3.5rem)", color: "#1B1511", lineHeight: 1.15 }}>{w.headword}</span>}
          <span className="romanized" style={{ display: "block", fontSize: "1.625rem", color: "#1B1511", marginTop: 6 }}>{w.romanisation}</span>
        </h1>
        {w.simplified && <div lang="zh-Hans" style={{ fontSize: "1rem", color: "#6E5B46", marginTop: 4 }}>Simplified: {w.simplified}</div>}
        <p style={{ fontSize: "1.25rem", color: "#2F6B5A", fontWeight: 700, margin: "14px 0 4px" }}>{w.meaning}</p>
        {w.mandarin && <p lang="zh" style={{ fontSize: "1rem", color: "#5E4F3E", margin: 0 }}>Mandarin: {w.mandarin}</p>}

        {w.isDraft && (
          <p style={{ fontSize: "0.875rem", color: "#5E4F3E", padding: "10px 0", marginTop: 16, lineHeight: 1.5 }}>
            Drafted with AI and not yet checked by a native speaker, so the meaning, spelling or tones may be off. Know it? Open it in the dictionary to suggest a fix.
          </p>
        )}

        {w.definitions.length > 1 && (
          <section style={{ marginTop: 20 }}>
            <h2 style={label}>Other meanings</h2>
            <ol style={{ margin: 0, paddingLeft: 22, fontSize: "1rem", lineHeight: 1.6, color: "#1B1511" }}>
              {w.definitions.slice(1).map((d, i) => <li key={i}>{d.english}{d.mandarin ? ` (${d.mandarin})` : ""}</li>)}
            </ol>
          </section>
        )}

        {w.definitions[0]?.examples?.length > 0 && (
          <section style={{ marginTop: 20 }}>
            <h2 style={label}>Example</h2>
            {w.definitions[0].examples.slice(0, 2).map((ex, i) => (
              <div key={i} style={{ fontSize: "1rem", lineHeight: 1.6, marginBottom: 8 }}>
                <div className="romanized" style={{ color: "#1B1511" }}>{ex.text_source_lang}</div>
                <div style={{ color: "#5E4F3E" }}>{ex.text_target_lang}</div>
              </div>
            ))}
          </section>
        )}

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 24 }}>
          <Link href={`/dictionary?word=${encodeURIComponent(w.id)}`} className="btn btn-ink btn-lg" style={{ flex: "1 1 180px" }}>
            Hear it, add yours
          </Link>
          <SendToFamily path={`/word/${w.id}`} text={wordShareText(w)} style={{ flex: "1 1 180px" }} />
        </div>
      </article>

      <p style={{ fontSize: "1rem", color: "#5E4F3E", marginTop: 20, textAlign: "center" }}>
        <Link href={`/learn/${w.dialectId}`} style={{ color: "#A3271F", fontWeight: 600, display: "inline-flex", alignItems: "center", minHeight: 44 }}>Learn more {w.dialectName}</Link> with games and flashcards. Free, no ads.
      </p>
    </div>
  );
}
