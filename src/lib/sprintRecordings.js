// The public recordings of one sprint word in one dialect, from the public
// overlay. All dialects share a sprint word's id ("sprint:father"), so the
// dialect must match too. scripts/check-family-credit.mjs tests this.
export function sprintRecordings(overlay, wordId, dialect) {
  return (overlay?.variants?.[wordId] || []).filter(
    v => v.variant_type === "pronunciation" && v.dialect === dialect && v.payload?.audioClipId
  );
}
