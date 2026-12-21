import { dialects } from "@/data/staticData";

/* ── SealChip / DialectSeal ──
   A carved Chinese seal (印章) for a dialect: its representative character
   (福 廣 潮 客 海) reversed in white on the dialect colour, inside a double-line
   frame. Culturally grounded, never an emoji (emoji render differently on
   every platform and carried no meaning).

   `dialect`: dialect object or id. `size`: "sm" | "md" | "lg" or a pixel
   number. `active={false}` mutes it (e.g. a deselected filter). Decorative by
   default, since the dialect name is always written next to it; pass `label`
   to give it an accessible name. No hooks, so server components can use it. */
const PRESETS = { sm: 38, md: 48, lg: 60 };

export function SealChip({ dialect, size = "md", active = true, label, style }) {
  const d = typeof dialect === "string" ? dialects.find(x => x.id === dialect) : dialect;
  if (!d) return null;
  const dims = typeof size === "number" ? size : PRESETS[size] || PRESETS.md;
  const ring = dims >= 56 ? 2.5 : dims >= 44 ? 2 : dims >= 30 ? 1.5 : 1;
  const glyph = d.seal || (d.chinese ? [...d.chinese][0] : "");
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <span lang="zh" {...a11y}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        width: dims, height: dims, borderRadius: Math.max(4, Math.round(dims * 0.18)),
        background: d.color, color: "#FFF8EC",
        fontFamily: "var(--font-chinese-display)", fontWeight: 700, fontSize: Math.round(dims * 0.54), lineHeight: 1,
        boxShadow: `inset 0 0 0 ${ring}px #FFF8EC, inset 0 0 0 ${ring + 1.5}px ${d.color}`,
        verticalAlign: "middle",
        filter: active ? undefined : "grayscale(0.5)",
        opacity: active ? 1 : 0.45,
        transition: "opacity 0.15s, filter 0.15s",
        ...style,
      }}>
      {glyph}
    </span>
  );
}

export default SealChip;
