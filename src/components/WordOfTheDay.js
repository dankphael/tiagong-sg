'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Mic } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { DraftBadge, isDraftEntry } from "@/components/ui";
import { HIDDEN_SCORE_THRESHOLD } from "@/components/VariantChips";
import { dialects } from "@/data/staticData";
import { playClip } from "@/lib/audioPlayback";
import { daysBetween, wrapIndex } from "@/lib/wordOfDay";

// Best member recording for a word, using the same rules as HearItButton.
// No computer voice here: browsers read Hokkien, Teochew, Hakka and
// Hainanese with a Mandarin voice, which teaches the wrong sound.
function memberRecording(variants) {
  const clips = (variants || []).filter(v => v.variant_type === "pronunciation" && v.payload?.audioClipId && (v.score || 0) > HIDDEN_SCORE_THRESHOLD);
  if (clips.length === 0) return null;
  return clips.reduce((best, v) => ((v.score || 0) > (best.score || 0) ? v : best), clips[0]);
}

// Signed-in learners see their own dialect. Everyone else gets a different
// dialect each day, the same for every visitor.
function dialectFor(words, date, selectedDialect) {
  if (selectedDialect && words[selectedDialect]) return selectedDialect;
  const available = dialects.map(d => d.id).filter(id => words[id]);
  if (available.length === 0) return null;
  return available[wrapIndex(daysBetween("2026-01-01", date), available.length)];
}

// Home page card: one dictionary word a day, the same for everyone in
// Singapore that day. Renders nothing until loaded, or if the list isn't
// deployed yet, so it never looks broken.
export default function WordOfTheDay() {
  const { selectedDialect, overlay, showToast } = useApp();
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("/api/word-of-the-day")
      .then(r => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => {});
  }, []);

  const words = data?.words || {};
  const dialectId = data ? dialectFor(words, data.date, selectedDialect) : null;
  if (!dialectId) return null;

  const word = words[dialectId];
  const dialect = dialects.find(d => d.id === dialectId);
  const clip = memberRecording(overlay.variants[word.id]);

  function listen() {
    playClip(`/api/audio/${clip.payload.audioClipId}`).catch(() => showToast("Couldn't play this recording", "error"));
  }

  return (
    <section className="home-section wotd" aria-labelledby="wotd-title">
      <div className="card wotd-card" style={{ "--seal-color": dialect?.color || "#A3271F" }}>
        <div className="wotd-head">
          <h2 id="wotd-title" className="wotd-label">Word of the day</h2>
          <span className="wotd-dialect">{dialect?.name}</span>
          {isDraftEntry(word) && <DraftBadge />}
        </div>
        <div className="wotd-chars" lang="zh-Hant">
          {word.traditional}
          {word.simplified && <span className="wotd-simp" lang="zh-Hans"> · {word.simplified}</span>}
        </div>
        <div className="wotd-say">
          <span className="wotd-say-label">Say it:</span> <span className="romanized">{word.romanization}</span>
        </div>
        <div className="wotd-meaning">{word.english}</div>
        {word.example && (
          <div className="wotd-example">
            <span className="romanized">{word.example.text}</span>
            {word.example.english && <span className="wotd-example-en">{word.example.english}</span>}
          </div>
        )}
        <div className="wotd-actions">
          {clip ? (
            <button type="button" className="btn-primary" onClick={listen}>
              <Play size={16} fill="currentColor" aria-hidden /> Listen
              <span className="wotd-by">— {clip.contributor_name || "a member"}</span>
            </button>
          ) : (
            <Link href={`/dictionary?word=${encodeURIComponent(word.id)}`} className="wotd-record">
              <Mic size={16} aria-hidden /> Know how to say it? Record it
            </Link>
          )}
          {clip && (
            <Link href={`/dictionary?word=${encodeURIComponent(word.id)}`} className="wotd-more">See the full entry →</Link>
          )}
        </div>
      </div>
    </section>
  );
}
