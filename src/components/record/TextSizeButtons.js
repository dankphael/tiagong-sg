'use client';

import { TEXT_SCALES as SCALES } from "@/lib/textSize";

export default function TextSizeButtons({ scale, setScale }) {
  const at = SCALES.indexOf(scale);
  const btn = off => ({
    minWidth: 56, minHeight: 48, borderRadius: "var(--radius-sharp)", border: `1px ${off ? "dashed" : "solid"} var(--rule-strong)`,
    background: off ? "transparent" : "var(--folio)", color: off ? "#A89A85" : "#1B1511",
    fontSize: "1.25rem", fontWeight: 700, cursor: off ? "default" : "pointer", fontFamily: "inherit",
  });
  const min = at <= 0, max = at === SCALES.length - 1;
  return (
    <>
      <button type="button" aria-label="Smaller text" style={btn(min)} disabled={min} onClick={() => setScale(SCALES[at - 1])}>A−</button>
      <button type="button" aria-label="Bigger text" style={btn(max)} disabled={max} onClick={() => setScale(SCALES[at + 1])}>A+</button>
    </>
  );
}
