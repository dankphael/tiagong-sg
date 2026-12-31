'use client';

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LayoutGrid, List } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { ClockIcon, RecordMicIcon } from "@/components/icons";
import { MicTestCard } from "@/components/contribute/SignedOutStudio";
import { dialects } from "@/data/staticData";
import { entryIds, hasPublicVoice, liveState } from "@/lib/sprintVoices";

// The first 100 words as a board of tiles, on /contribute. Signed in, a tile
// puts its word in the big panel at the top; signed out, it opens the word's
// record page. Recording itself always happens there (/record/...), with its
// own consent step.
const dialectOf = id => dialects.find(d => d.id === id);
const colour = id => ({ "--tile": dialectOf(id)?.color });
const recordHref = w => (w.conceptId ? `/record/${w.dialect}/${w.conceptId}` : `/record/${encodeURIComponent(w.id)}`);
const STATE = { recorded: "recorded", waiting: "waiting for a check", needed: "not recorded yet" };
const STATE_LABEL = {
  recorded: { label: "Recorded", tone: "jade" },
  waiting: { label: "Waiting", tone: "ochre" },
  needed: { label: "Needs voice", tone: "vermilion" },
};

// The dialects on the list today. Only for the space their buttons take while
// the list loads: what shows is what the list says.
const WHILE_LOADING = ["teochew", "hokkien"];

// The list, with each word's state as of the latest recordings. null while
// loading, [] if it couldn't be loaded.
function useList() {
  const { overlay } = useApp();
  const [data, setData] = useState(null);
  useEffect(() => {
    let live = true;
    fetch("/api/sprint?words=1").then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => { if (live) setData({ dialects: d.dialects || [], categories: d.categories || {} }); })
      .catch(() => { if (live) setData({ dialects: [], categories: {} }); });
    return () => { live = false; };
  }, []);
  return useMemo(() => {
    if (!data) return { list: null, categories: {} };
    return {
      categories: data.categories,
      list: data.dialects.map(d => ({
        dialect: d.dialect,
        words: d.words.map(w => ({ ...w, state: liveState(overlay, d.dialect, w) })),
      })),
    };
  }, [data, overlay]);
}

function Board({ list, categories, dialect, onDialect, selected, onPick, onOtherWords }) {
  const [all, setAll] = useState(false); // phones start with the first 30
  const [viewMode, setViewMode] = useState("tiles"); // "tiles" | "list"
  const grid = useRef(null);
  const words = list?.find(d => d.dialect === dialect)?.words;
  const name = dialectOf(dialect)?.name;

  const grouped = useMemo(() => {
    if (!words) return [];
    const catEntries = Object.entries(categories || {});
    if (!catEntries.length) return [["all", "", words]];
    const seen = new Set();
    const out = [];
    for (const [key, label] of catEntries) {
      const items = words.filter(w => w.category === key);
      if (items.length) {
        out.push([key, label, items]);
        seen.add(key);
      }
    }
    const rest = words.filter(w => !seen.has(w.category));
    if (rest.length) out.push(["other", "Other", rest]);
    return out;
  }, [words, categories]);

  if (list?.length === 0) return null;
  const count = state => words.filter(w => w.state === state).length;
  const waiting = words ? count("waiting") : 0;

  function showAll() {
    setAll(true);
    // The button goes, so take the reader to the first new word.
    requestAnimationFrame(() => grid.current?.children[30]?.focus());
  }

  return (
    <section className="home-block" aria-labelledby="board-title" style={colour(dialect)}>
      <div className="words-head">
        <div>
          <h2 id="board-title">First 100 kopitiam and family words</h2>
          <p>{words
            ? <><strong>{count("recorded")} of {words.length}</strong> have a real {name} voice.{waiting > 0 && ` ${waiting} waiting for a check.`} Tap any word to say it.</>
            : <><span className="sr-only">Loading the words…</span><span className="hold" aria-hidden><strong>0 of 100</strong> have a real Teochew voice. Tap any word to say it.</span></>}</p>
        </div>
        <div className="words-controls">
          <div className="words-tabs" role="group" aria-label="Dialect">
            {!list && WHILE_LOADING.map(id => <button key={id} type="button" disabled className="hold" aria-hidden><span lang="zh-Hans">{dialectOf(id).chinese}</span> {dialectOf(id).name}</button>)}
            {(list || []).map(d => (
              <button key={d.dialect} type="button" aria-pressed={d.dialect === dialect} style={colour(d.dialect)} onClick={() => onDialect(d.dialect)}>
                <span lang="zh-Hans">{dialectOf(d.dialect)?.chinese}</span> {dialectOf(d.dialect)?.name}
              </button>
            ))}
          </div>
          <div className="words-view-toggle" role="group" aria-label="View mode">
            <button type="button" aria-pressed={viewMode === "tiles"} onClick={() => setViewMode("tiles")}>
              <LayoutGrid size={15} aria-hidden /> Tiles
            </button>
            <button type="button" aria-pressed={viewMode === "list"} onClick={() => setViewMode("list")}>
              <List size={15} aria-hidden /> List
            </button>
          </div>
        </div>
      </div>

      {viewMode === "tiles" ? (
        <>
          <div ref={grid} className={`word-board${all ? " word-board--all" : ""}`} role="group" aria-label={name ? `100 words in ${name}` : undefined}>
            {!words ? Array.from({ length: 100 }, (_, i) => <span key={i} className="word-tile" aria-hidden />) : words.map(w => {
              const text = w.characters || w.english;
              const props = {
                className: `word-tile word-tile--${w.state}${[...text].length > 2 ? " word-tile--long" : ""}`,
                "aria-label": `${text}, ${w.english}, ${STATE[w.state]}`,
              };
              const inner = <><span lang="zh-Hant">{text}</span>{w.state === "waiting" && <ClockIcon size={16} />}</>;
              return onPick
                ? <button key={w.id} type="button" {...props} aria-pressed={selected === w.id} onClick={() => onPick({ ...w, dialect })}>{inner}</button>
                : <Link key={w.id} href={recordHref({ ...w, dialect })} prefetch={false} {...props}>{inner}</Link>;
            })}
          </div>
          {words && !all && <button type="button" className="btn btn-rule words-more" onClick={showAll}>Show all {words.length} words</button>}
        </>
      ) : (
        <div className="word-board-list">
          {!words ? (
            <div className="word-board-list-loading">Loading words…</div>
          ) : grouped.map(([key, label, items]) => (
            <div key={key} className="word-board-group">
              {label && <h3 className="word-board-group-title">{label}</h3>}
              <ul className="word-board-rows">
                {items.map(w => {
                  const st = STATE_LABEL[w.state] || STATE_LABEL.needed;
                  const inner = (
                    <>
                      <span className="word-board-row-cn" lang="zh-Hant">{w.characters || w.english}</span>
                      <span className="word-board-row-main">
                        <strong>{w.english}</strong>
                        {w.romanisation && <span className="romanized">{w.romanisation}</span>}
                      </span>
                      <span className={`word-board-row-badge word-board-row-badge--${st.tone}`}>{st.label}</span>
                    </>
                  );
                  return (
                    <li key={w.id}>
                      {onPick ? (
                        <button
                          type="button"
                          className={`word-board-row${selected === w.id ? " is-selected" : ""}`}
                          onClick={() => onPick({ ...w, dialect })}
                        >
                          {inner}
                        </button>
                      ) : (
                        <Link href={recordHref({ ...w, dialect })} prefetch={false} className="word-board-row">
                          {inner}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}

      <div className="words-foot">
        <ul className="words-key" aria-label="What the tiles mean">
          <li><span className="word-tile word-tile--recorded" aria-hidden />Recorded</li>
          <li><span className="word-tile word-tile--waiting" aria-hidden><ClockIcon size={16} /></span>Waiting for a check</li>
          <li><span className="word-tile word-tile--needed" aria-hidden />Needs a voice</li>
        </ul>
        {onOtherWords && (
          <div className="words-links">
            <button type="button" className="btn-text-rule" onClick={onOtherWords}>Record other words, in any dialect →</button>
          </div>
        )}
      </div>
    </section>
  );
}

// Signed out: the board on its own.
export default function WordBoard() {
  const { list, categories } = useList();
  const [chosen, setChosen] = useState(null);
  return <Board list={list} categories={categories} dialect={chosen || list?.[0]?.dialect} onDialect={setChosen} />;
}

// The words to offer, best first: no recording yet, sure of the writing, with
// a photo, food and drink before the rest. Each day starts at another one.
function offer(words) {
  const left = words.filter(w => w.state === "needed");
  const pool = left.length ? left : words;
  const rank = w => (w.unconfirmed ? 4 : 0) + (w.picture ? 0 : 2) + (w.plain || (w.category && w.category !== "food") ? 1 : 0);
  const sorted = pool.map((w, i) => [w, i]).sort(([a, i], [b, j]) => rank(a) - rank(b) || i - j).map(([w]) => w);
  const best = sorted.filter(w => rank(w) === rank(sorted[0])).length;
  const turn = best ? Math.floor(Date.now() / 86_400_000) % best : 0;
  return [...sorted.slice(turn, best), ...sorted.slice(0, turn), ...sorted.slice(best)];
}

// Signed in: "Can you say this?", then `children` (the member's standing),
// then the board.
export function MemberStudio({ children, onOtherWords, initialDialect }) {
  const { currentUser, overlay } = useApp();
  const { list, categories } = useList();
  const preferred = (initialDialect && dialects.some(d => d.id === initialDialect) ? initialDialect : null)
    || (currentUser?.dialectPicked && dialects.find(d => d.name === currentUser.languageInterest)?.id);
  const mine = preferred;
  const [photos, setPhotos] = useState(null); // words for the dialects that aren't on the list
  const [waited, setWaited] = useState(false);
  const [word, setWord] = useState(null);
  const [testing, setTesting] = useState(false);
  const [said, setSaid] = useState("");
  const title = useRef(null);
  const shown = useRef(new Set()); // words already offered, so "another" is a new one

  const needPhotos = !!list && !!mine && !list.some(d => d.dialect === mine);
  useEffect(() => {
    if (!needPhotos) return;
    let live = true;
    fetch("/api/word-of-the-day?photos=1").then(r => (r.ok ? r.json() : {})).then(d => { if (live) setPhotos(d.photoWords || {}); }).catch(() => { if (live) setPhotos({}); });
    return () => { live = false; };
  }, [needPhotos]);
  // Without the recordings the page still works: don't wait for ever.
  useEffect(() => { const t = setTimeout(() => setWaited(true), 5000); return () => clearTimeout(t); }, []);

  function wordsIn(dialect) {
    const listed = list?.find(d => d.dialect === dialect)?.words;
    if (listed) return listed.map(w => ({ ...w, dialect }));
    return (photos?.[dialect] || []).map(w => ({
      id: w.id, dialect, characters: w.traditional, romanisation: w.romanization, english: w.english, picture: w.picture, plain: w.subject === "plain",
      state: hasPublicVoice(overlay, dialect, entryIds(dialect, w.id)) ? "recorded" : "needed",
    }));
  }

  // The first word is chosen once, when everything is known, so it never
  // changes under a finger.
  const ready = list && (overlay.recorded !== undefined || waited) && (!needPhotos || photos);
  if (ready && !word) {
    const first = [mine, list[0]?.dialect].filter(Boolean).map(d => offer(wordsIn(d))[0]).find(Boolean);
    if (first) setWord(first);
  }
  const state = word && (wordsIn(word.dialect).find(w => w.id === word.id)?.state || word.state);

  function pick(w) {
    setWord(w); setSaid("");
    title.current?.focus({ preventScroll: true });
    title.current?.closest("section").scrollIntoView({ block: "start" });
  }
  function another() {
    shown.current.add(word.id);
    const pool = offer(wordsIn(word.dialect)).filter(w => w.id !== word.id);
    let next = pool.find(w => !shown.current.has(w.id));
    if (!next) { shown.current.clear(); next = pool[0]; }
    if (!next) return;
    setWord(next); setSaid(`${next.characters || ""} ${next.english}`);
  }
  function chooseDialect(d) {
    const first = offer(wordsIn(d))[0];
    if (first) setWord(first);
  }
  function testMic() {
    setTesting(true);
    requestAnimationFrame(() => {
      const h = document.getElementById("mic-title");
      if (!h) return;
      h.tabIndex = -1; h.focus({ preventScroll: true });
      h.closest("section").scrollIntoView({ block: "nearest" });
    });
  }

  const boardDialect = list?.some(d => d.dialect === word?.dialect) ? word.dialect : list?.[0]?.dialect;
  const text = word?.characters || word?.english || "";
  const failed = ready && !word;

  return (
    <>
      {failed ? (
        <section className="card" style={{ marginBottom: 20 }}>
          <p>Couldn&apos;t load a word. Please try again later.</p>
          <button type="button" className="btn btn-ink" onClick={onOtherWords}>Record words</button>
        </section>
      ) : (
        <section className={`say-panel${word ? ` say-panel--${word.dialect}` : ""}`} aria-labelledby="say-panel-title" aria-busy={!word} style={word ? colour(word.dialect) : undefined}>
          <div className="say-panel-photo">
            {word && (word.picture
              ? <Image key={word.picture} src={word.picture} alt="" fill loading="eager" fetchPriority="high" sizes="(max-width: 767px) 100vw, 400px" />
              : <span lang="zh-Hant" aria-hidden>{[...text][0]}</span>)}
          </div>
          <div className="say-panel-text">
            <h2 id="say-panel-title" ref={title} tabIndex={-1}>
              <span className="say-panel-ask">{word ? `Can you say this in ${dialectOf(word.dialect)?.name}?` : `Finding a ${dialectOf(mine)?.name || "dialect"} word…`}</span>{" "}
              <span className={`say-panel-word${[...text].length > 2 ? " say-panel-word--long" : ""}`} lang="zh-Hant">{text || "\u00a0"}</span>
            </h2>
            <p className="say-panel-say romanized">{word?.romanisation || "\u00a0"}</p>
            <p className="say-panel-meaning">{word?.english || "\u00a0"}</p>
            {state === "recorded" && <p className="say-panel-note">It already has a real voice. Add yours too.</p>}
            {state === "waiting" && <p className="say-panel-note"><ClockIcon size={18} /> A recording is waiting for a check. You can add yours too.</p>}
            {word?.unconfirmed && <p className="say-panel-note">We haven&apos;t checked this word yet. Say it the way you usually do.</p>}
          </div>
          {word
            ? <Link href={recordHref(word)} prefetch={false} className="say-panel-mic"><span><RecordMicIcon size={76} /></span>Tap and say it<span className="sr-only">: {text}, {word.english}</span></Link>
            : <span className="say-panel-mic" aria-hidden><span><RecordMicIcon size={76} /></span>Tap and say it</span>}
          <div className="say-panel-links">
            <button type="button" onClick={another} disabled={!word}>Give me another word</button>
            <button type="button" onClick={testMic} aria-expanded={testing}>Test my microphone</button>
          </div>
          <p className="sr-only" role="status">{said}</p>
        </section>
      )}
      {testing && <MicTestCard after={word && <Link href={recordHref(word)} prefetch={false} className="btn btn-ink">Record {text}</Link>} />}
      {children}
      <Board list={list} categories={categories} dialect={boardDialect} onDialect={chooseDialect} selected={word?.id} onPick={pick} onOtherWords={onOtherWords} />
    </>
  );
}
