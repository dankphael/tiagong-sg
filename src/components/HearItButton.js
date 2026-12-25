'use client';

import { useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { HearAudioIcon } from "@/components/icons";
import { playClip, playSynthetic } from "@/lib/audioPlayback";
import { HIDDEN_SCORE_THRESHOLD } from "@/components/VariantChips";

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

const DEFAULT_STYLE = { display: "inline-flex", alignItems: "center", gap: 6, background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: "inherit", fontSize: "0.875rem", fontWeight: 600 };
const COMPACT_STYLE = { display: "inline-flex", alignItems: "center", gap: 5, background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: "inherit", fontSize: "0.875rem", fontWeight: 600 };

// "Hear it" button used across the dictionary and every learning game. Plays
// the community's top-voted recording for `wordId` when one exists; falls
// back to the synthesised browser voice and says so, since there is no
// per-word audio yet for most of the dictionary — see src/lib/tts.js for
// why that voice is only an approximation of the real dialect.
//
// `onRecord`, when passed, renders a "Know the real voice? Record it" link
// under the disclaimer so the nudge leads straight into a contribution — omit it where
// there's no reachable submission flow (e.g. mid-game).
//
// `recordHref` renders the same nudge as a link to the word's recording page.
//
// `as="span"` renders the trigger as a `span[role="button"]` instead of a
// real `<button>`, for the one call site (StoryQuiz) that nests this inside
// another button — a real nested <button> would be invalid HTML.
//
// `hideDisclaimer` suppresses the "Computer voice" line — use it only
// where several of these render side by side (e.g. StoryQuiz's dialogue
// options) so the same disclaimer doesn't repeat three or four times on one
// screen; the speaker icon still marks each one as synthetic.
//
// `tag` adds a small line saying which voice this is.
//
// `hideName` keeps the speaker's name for screen readers only, where the
// name is already shown nearby (dictionary cards).
export default function HearItButton({ wordId, dialect, phrase, label = "Hear it", compact = false, style, className, onRecord, recordHref, mutedColor = "var(--color-text-muted)", as = "button", hideDisclaimer = false, hideName = false, tag = false, align = "flex-start" }) {
  const { overlay, showToast } = useApp();
  const clip = wordId ? topPronunciation(overlay.variants[wordId]) : null;

  // The word that made no sound when tapped, so the message goes away on the next card.
  const [silentFor, setSilentFor] = useState(null);
  const noSound = "No sound: this phone or browser has no voice for this word. Try opening the page in Safari or Chrome.";

  function handleClick() {
    if (clip) {
      playClip(`/api/audio/${clip.payload.audioClipId}`).catch(() => showToast("Couldn't play this recording", "error"));
    } else {
      playSynthetic(phrase, dialect, {
        onStart: () => setSilentFor(null),
        onSilent: () => { setSilentFor(phrase); if (hideDisclaimer) showToast(noSound, "error"); },
      });
    }
  }

  // A class on its own brings the whole look.
  const buttonStyle = className && !style ? undefined : { ...(compact ? COMPACT_STYLE : DEFAULT_STYLE), color: clip ? "#2F6B5A" : "#6E5B46", ...style };
  const iconSize = compact ? 11 : 15;
  const Trigger = as === "span" ? "span" : "button";
  const triggerProps = as === "span"
    ? { role: "button", tabIndex: 0, onKeyDown: e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleClick(); } } }
    : { type: "button" };

  return (
    <span className="hear-it" style={{ display: "inline-flex", flexDirection: "column", alignItems: align, textAlign: align === "center" ? "center" : undefined, gap: 4 }}>
      <Trigger onClick={handleClick} className={className} style={buttonStyle} {...triggerProps}>
        {clip ? <Play size={iconSize} fill="currentColor" /> : <HearAudioIcon size={iconSize + 3} />}
        {tag ? <span className="hear-tagged">{label}<small>{clip ? "Real voice" : "Computer voice"}</small></span> : label}
        {clip && <span className={hideName ? "sr-only" : undefined}> — {clip.contributor_name || "a contributor"}</span>}
      </Trigger>
      {!clip && !hideDisclaimer && silentFor === phrase && (
        <span role="status" style={{ fontSize: "0.875rem", lineHeight: 1.5, color: "#A3271F", background: "#FFF7EC", border: "1px solid #E3C9A8", borderRadius: "var(--radius-sharp)", padding: "8px 12px", maxWidth: 320, textAlign: "left" }}>{noSound}</span>
      )}
      {!clip && !hideDisclaimer && (
        <span style={{ fontSize: "0.875rem", color: mutedColor, fontStyle: "italic" }}>
          Computer voice. No real recording yet.
          {recordHref && (
            <Link href={recordHref} className="hear-record-link">Know the real voice? Record it</Link>
          )}
          {onRecord && (
            <button type="button" onClick={onRecord}
              style={{ display: "block", minHeight: 44, background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: "inherit", fontSize: "0.9375rem", color: "#A3271F", fontWeight: 600, textDecoration: "underline" }}>
              Know the real voice? Record it
            </button>
          )}
        </span>
      )}
    </span>
  );
}
