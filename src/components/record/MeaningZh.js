// The Mandarin meaning under a word's big characters, as /check shows it:
// 意思：对不起. Nothing when there's no text, or it only repeats the word.
export default function MeaningZh({ word, scale = 1, color = "#1B1511" }) {
  if (!word.mandarin || word.mandarin === word.characters) return null;
  return <div lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)", fontSize: 22 * scale, color, lineHeight: 1.4, marginTop: 8, opacity: color === "#1B1511" ? 1 : 0.92 }}>意思：{word.mandarin}</div>;
}
