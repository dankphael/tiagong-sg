'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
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

// "Nan5." is only the word again, so it isn't an example of its use.
const letters = t => (t || "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");
const sameWords = (a, b) => letters(a) === letters(b);

// Signed-in learners see their own dialect. Everyone else gets a different
// dialect each day, the same for every visitor.
function dialectFor(words, date, selectedDialect) {
  if (selectedDialect && words[selectedDialect]) return selectedDialect;
  const available = dialects.map(d => d.id).filter(id => words[id]);
  if (available.length === 0) return null;
  return available[wrapIndex(daysBetween("2026-01-01", date), available.length)];
}

// Home page card: one dictionary word a day, the same for everyone in
// Singapore that day. Keeps its place while loading, so the page below doesn't
// jump; shows nothing if the list can't be read or isn't deployed yet.
export default function WordOfTheDay() {
  const { selectedDialect, overlay, showToast } = useApp();
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("/api/word-of-the-day")
      .then(r => (r.ok ? r.json() : {}))
      .then(setData)
      .catch(() => setData({}));
  }, []);

  if (!data) {
    return (
      <section className="home-section wotd" aria-labelledby="wotd-title">
        <div className="wotd-entry">
          <div className="wotd-head"><h2 id="wotd-title" className="wotd-label">Word of the day</h2></div>
          <div className="wotd-chars">&nbsp;</div>
          <div><div className="wotd-say">&nbsp;</div><div className="wotd-meaning">&nbsp;</div></div>
          <div className="wotd-actions"><span className="btn-text-rule" style={{ visibility: "hidden" }}>Loading</span></div>
        </div>
      </section>
    );
  }

  const words = data.words || {};
  const dialectId = dialectFor(words, data.date, selectedDialect);
  if (!dialectId) return null;

  const word = words[dialectId];
  const dialect = dialects.find(d => d.id === dialectId);
  const clip = memberRecording(overlay.variants[word.id]);

  function listen() {
    playClip(`/api/audio/${clip.payload.audioClipId}`).catch(() => showToast("Couldn't play this recording", "error"));
  }

  return (
    <section className="home-section wotd" aria-labelledby="wotd-title">
      <div className="wotd-entry">
        <div className="wotd-head">
          <h2 id="wotd-title" className="wotd-label">Word of the day</h2>
          <span className="wotd-dialect">{dialect?.name}</span>
          {isDraftEntry(word) && <DraftBadge />}
        </div>
        <div className="wotd-chars" lang="zh-Hant">
          {word.traditional}
          {word.simplified && <span className="wotd-simp" lang="zh-Hans"> · {word.simplified}</span>}
        </div>
        <div>
          <div className="wotd-say">
            <span className="wotd-say-label">Say it:</span> <span className="romanized">{word.romanization}</span>
          </div>
          <div className="wotd-meaning">{word.english}</div>
          {word.example && !sameWords(word.example.text, word.romanization) && (
            <p className="wotd-example">
              <span className="romanized">{word.example.text}</span>
              {word.example.english && <> <span className="wotd-example-en">{word.example.english}</span></>}
            </p>
          )}
        </div>
        <div className="wotd-actions">
          {clip ? (
            <>
              <button type="button" className="btn btn-ink" onClick={listen}>
                <Play size={16} fill="currentColor" aria-hidden /> Listen
                <span className="wotd-by">— {clip.contributor_name || "a member"}</span>
              </button>
              <Link href={`/dictionary?word=${encodeURIComponent(word.id)}`} className="btn-text-rule">See the full entry →</Link>
            </>
          ) : (
            <Link href={`/dictionary?word=${encodeURIComponent(word.id)}`} className="btn-text-rule">Know how to say it? Record it →</Link>
          )}
        </div>
      </div>
    </section>
  );
}
