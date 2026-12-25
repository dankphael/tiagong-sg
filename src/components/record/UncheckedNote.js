// Shown above the recorder when a word is `unconfirmed`, on the record page
// and the family link alike. Wording agreed by the CMO and CLO.
export default function UncheckedNote({ scale = 1 }) {
  return (
    <p style={{ fontSize: 18 * scale, color: "#5E4F3E", textAlign: "left", lineHeight: 1.5, margin: "0 0 14px" }}>
      <span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)", display: "block" }}>这个词我们还没检查过。请照您平时的说法说。</span>
      We haven&apos;t checked this word yet. Say it the way you usually do.
    </p>
  );
}
