// Variants at or below this net score are collapsed behind a "show hidden"
// toggle rather than deleted — reversible, so a good entry that gets
// brigaded is one click from visible again. Custodians can still remove a
// variant outright (VariantChips' Remove) for content that needs to come
// down regardless of vote count.
export const HIDDEN_SCORE_THRESHOLD = -3;

// Picks the highest-scored pronunciation variant for a word, skipping any
// the community has downvoted into hidden territory (VariantChips applies
// the same threshold) — "Hear it" shouldn't default to a clip nobody wants
// played. The overlay API already returns pronunciation variants sorted by
// score descending (api/contributions/overlay/route.js), so the first
// surviving one is normally enough — the max-by-score fallback just keeps
// this safe if it's ever handed an unsorted list.
export function topPronunciation(variants) {
  const clips = (variants || []).filter(v => v.variant_type === "pronunciation" && v.payload?.audioClipId && (v.score || 0) > HIDDEN_SCORE_THRESHOLD);
  if (clips.length === 0) return null;
  return clips.reduce((best, v) => ((v.score || 0) > (best.score || 0) ? v : best), clips[0]);
}

// The dictionary's "Needs a voice" and "Real voices" filters. Any other
// filter lets every word through.
export function passesVoiceFilter(show, variants) {
  if (show === "needs-voice") return !topPronunciation(variants);
  if (show === "real-voice") return !!topPronunciation(variants);
  return true;
}
