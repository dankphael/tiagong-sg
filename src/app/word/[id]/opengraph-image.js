import { ImageResponse } from "next/og";
import { getWord } from "@/lib/wordEntry";

// 1200×630 share card per word (ops/marketing/seo-and-sharing.md): cream
// background, the dialect's colour as a band, the characters large, the
// romanisation and meaning below, "tiagongSG · {Dialect}" in the corner and
// an "AI draft" tag when unchecked. No member names or photos.
export const alt = "A word from the tiagongSG dictionary";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 86400;

// Only the glyphs this card uses, from Google Fonts (TTF, which the image
// renderer reads). If the font can't be fetched, the card still renders
// without the characters rather than failing.
async function loadFont(family, weight, text) {
  try {
    const css = await (await fetch(
      `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(text)}`
    )).text();
    const url = css.match(/src: url\(([^)]+)\) format\('(?:truetype|opentype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function Image({ params }) {
  const { id } = await params;
  const w = getWord(id);
  const headword = w?.headword || "";
  const romanisation = w?.romanisation || "";
  const meaning = w?.meaning || "Singapore's Chinese dialects";
  const dialectName = w?.dialectName || "";
  const color = w?.dialectColor || "#A3271F";

  const latinText = `${romanisation}${meaning}tiagongSG · ${dialectName}AI draft"“”`;
  const [cjk, serif, sans] = await Promise.all([
    headword ? loadFont("Noto Serif TC", 700, headword) : null,
    loadFont("Noto Serif", 700, latinText),
    loadFont("Noto Sans", 600, latinText),
  ]);
  const fonts = [
    cjk && { name: "CJK", data: cjk, weight: 700, style: "normal" },
    serif && { name: "Serif", data: serif, weight: 700, style: "normal" },
    sans && { name: "Sans", data: sans, weight: 600, style: "normal" },
  ].filter(Boolean);

  const shortMeaning = meaning.length > 60 ? `${meaning.slice(0, 57)}…` : meaning;
  const headSize = headword.length <= 2 ? 200 : headword.length <= 4 ? 160 : headword.length <= 6 ? 120 : 90;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#F4EDE1", fontFamily: "Sans" }}>
        <div style={{ height: 28, width: "100%", background: color, display: "flex" }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 80px" }}>
          {headword && cjk && (
            <div style={{ fontFamily: "CJK", fontSize: headSize, color: "#1B1511", lineHeight: 1.1, display: "flex" }}>{headword}</div>
          )}
          {romanisation && (
            <div style={{ fontFamily: "Serif", fontSize: "4rem", color: "#1B1511", marginTop: 16, display: "flex" }}>{romanisation}</div>
          )}
          <div style={{ fontSize: "2.875rem", color: "#2F6B5A", marginTop: 12, display: "flex" }}>{`“${shortMeaning}”`}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 80px 44px" }}>
          <div style={{ fontSize: "2.125rem", color: "#5E4F3E", display: "flex" }}>
            <span style={{ fontFamily: "Serif", color: "#1B1511" }}>tiagong</span>
            <span style={{ fontFamily: "Serif", color: "#A3271F" }}>SG</span>
            {dialectName && <span style={{ marginLeft: 14 }}>{`· ${dialectName}`}</span>}
          </div>
          {w?.isDraft && (
            <div style={{ fontSize: "1.75rem", color: "#7A5718", border: "3px solid #7A5718", borderRadius: 40, padding: "6px 22px", display: "flex" }}>AI draft</div>
          )}
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined }
  );
}
