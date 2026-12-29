'use client';

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, Square } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { ClockIcon, RecordMicIcon } from "@/components/icons";
import { playClip, stopClip } from "@/lib/audioPlayback";
import { dialects } from "@/data/staticData";

export const HEARD = { waiting: "Waiting for a check. Not public yet.", checkers: "Not public. Only you and the people checking words can hear it." };
const auth = () => ({ Authorization: `Bearer ${localStorage.getItem("auth_token")}` });

// One card per word, its newest recording first. The API sends newest first
// and only this member's own (lib/ownVoice.js).
function byWord(rows) {
  const words = new Map();
  for (const r of rows) {
    if (!r.voice) continue;
    const w = words.get(r.voice.key);
    if (w) w.times += 1;
    else words.set(r.voice.key, { ...r.voice, dialect: r.dialect, times: 1 });
  }
  return [...words.values()];
}

// null while loading, "failed", or the words the member has recorded.
export function useVoiceWords(userId) {
  const { overlay } = useApp(); // fetched again when recordings turn private
  const [rows, setRows] = useState(null);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!userId) return;
    let live = true;
    fetch("/api/contributions", { headers: auth() })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => { if (live) setRows(Array.isArray(d) ? d : "failed"); })
      .catch(() => { if (live) setRows(old => (Array.isArray(old) ? old : "failed")); });
    return () => { live = false; };
  }, [userId, tries, overlay]);
  const words = useMemo(() => (Array.isArray(rows) ? byWord(rows) : rows), [rows]);
  return [words, () => { setRows(null); setTries(n => n + 1); }];
}

// Plays the member's own recordings, one at a time. Returns the key of the one
// that's playing, and play({ key, clipId, heard }), which also stops it.
export function useOwnPlayback() {
  const { showToast } = useApp();
  const [playing, setPlaying] = useState(null);
  const turn = useRef(0); // the latest tap, so a slow one can't start late
  useEffect(() => () => { turn.current = -1; stopClip(); }, []);

  async function play(w) {
    const mine = ++turn.current;
    if (playing === w.key) { stopClip(); setPlaying(null); return; }
    setPlaying(w.key);
    let url = `/api/audio/${w.clipId}`, made = null;
    const stopped = () => {
      if (made) URL.revokeObjectURL(made);
      if (turn.current === mine) setPlaying(null);
    };
    try {
      // Only the member and the checkers may fetch these, so ask as the member.
      if (w.heard !== "public") {
        const res = await fetch(url, { headers: auth() });
        if (!res.ok) throw new Error();
        url = made = URL.createObjectURL(await res.blob());
        if (turn.current !== mine) return URL.revokeObjectURL(made);
      }
      await playClip(url, { onStop: stopped });
    } catch {
      if (turn.current !== mine) return;
      setPlaying(null);
      showToast("Couldn't play this recording", "error");
    }
  }
  return [playing, play];
}

export default function VoiceWords({ words, retry }) {
  const [all, setAll] = useState(false);
  const [playing, play] = useOwnPlayback();
  const grid = useRef(null);

  function showAll() {
    // The button goes, so take the reader to the first new word.
    const first = [...grid.current.children].findIndex(li => !li.checkVisibility());
    setAll(true);
    requestAnimationFrame(() => grid.current?.children[first]?.querySelector("button")?.focus());
  }

  const list = Array.isArray(words) ? words : [];
  const spoken = [...new Set(list.map(w => w.dialect))];
  const nameOf = id => dialects.find(d => d.id === id)?.name || id;
  const count = `${list.length} ${spoken.length === 1 ? `${nameOf(spoken[0])} ` : ""}${list.length === 1 ? "word" : "words"}`;

  return (
    <section className="home-block" aria-labelledby="voice-title" aria-busy={words === null}>
      <div className="words-head">
        <div>
          <h2 id="voice-title">Words in your voice</h2>
          <p>{words === null ? "Loading your recordings…"
            : words === "failed" ? "Couldn't load your recordings."
            : list.length ? `You've recorded ${count}. Tap one to hear yourself.`
            : "The words you record will be kept here, so you can hear them again."}</p>
        </div>
      </div>
      {words === "failed" && <button type="button" className="btn btn-rule" onClick={retry}>Try again</button>}
      {words !== null && words !== "failed" && !list.length && (
        <div className="voice-none">
          <span className="voice-none-mic" aria-hidden><RecordMicIcon size={44} /></span>
          <p><strong>Record your first word</strong>One word is enough to start. You can listen to it before you send it.</p>
          <Link href="/contribute" className="btn btn-ink">Choose a word to say</Link>
        </div>
      )}
      {words === null && <div className="voice-grid" aria-hidden>{[0, 1, 2, 3].map(i => <div key={i} className="voice-card voice-card--wait" />)}</div>}
      {list.length > 0 && (
        <ul ref={grid} className={`voice-grid${all ? " voice-grid--all" : ""}`}>
          {list.map(w => {
            const on = playing === w.key;
            const text = w.characters || w.romanisation || w.english || "A word you recorded";
            return (
              <li key={w.key}>
                <button type="button" className={`voice-card${on ? " voice-card--on" : ""}`} onClick={() => play(w)}
                  style={{ "--tile": dialects.find(d => d.id === w.dialect)?.color }}
                  aria-label={[`${on ? "Stop" : "Play"} ${text}`, w.english, spoken.length > 1 && nameOf(w.dialect), HEARD[w.heard]].filter(Boolean).join(", ")}>
                  <span className="voice-photo">
                    {w.picture ? <Image src={w.picture} alt="" fill sizes="(max-width: 767px) 46vw, 270px" /> : <i lang="zh-Hant">{w.characters ? [...text][0] : "音"}</i>}
                  </span>
                  <span className="voice-play">{on ? <Square size={18} fill="currentColor" /> : <Play size={22} fill="currentColor" />}</span>
                  <span className="voice-text">
                    <b lang={w.characters ? "zh-Hant" : undefined} className={w.characters ? undefined : "voice-plain"}>{text}</b>
                    {w.characters && w.romanisation && <span className="romanized">{w.romanisation}</span>}
                    {w.english && w.english !== text && <span>{w.english}</span>}
                    {spoken.length > 1 && <span className="voice-note">{nameOf(w.dialect)}</span>}
                    {w.times > 1 && <span className="voice-note">Your newest of {w.times}</span>}
                    {HEARD[w.heard] && <span className="voice-note voice-heard"><ClockIcon size={18} /> {HEARD[w.heard]}</span>}
                    {on && <span className="voice-note"><strong>Playing…</strong></span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {!all && list.length > 6 && (
        <button type="button" className={`btn btn-rule voice-more${list.length <= 8 ? " voice-more--phone" : ""}`} onClick={showAll}>Show all {list.length} words</button>
      )}
    </section>
  );
}
