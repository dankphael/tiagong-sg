'use client';

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play, Square } from "lucide-react";
import { ClockIcon, RecordMicIcon } from "@/components/icons";
import { HEARD, useOwnPlayback } from "@/components/profile/VoiceWords";
import DeleteMine from "@/components/contribute/DeleteMine";
import { TYPE_LABELS, describe, earnedBy, groupMine, heldByDailyLimit, summary, totals } from "@/components/contribute/mine.mjs";
import { dialects } from "@/data/staticData";

const nameOf = id => dialects.find(d => d.id === id)?.name || id;
const dayOf = s => new Date(s.created_at).toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric" });

function Points({ items, rows, same }) {
  const earned = earnedBy(items), one = items.length === 1 ? items[0] : null;
  const d = one && describe(one);
  const none = items.some(s => describe(s).more) ? "No points yet" : "No points";
  return (
    <p className="added-points">
      {earned ? <span><b>{earned > 0 ? "+" : ""}{earned}</b> so far</span>
        : <span>{none}{items.every(s => heldByDailyLimit(s, rows)) && ". You'd reached the day's limit."}</span>}
      {!same && d?.more ? <span>+{d.more} {d.when}</span> : null}
    </p>
  );
}

function Status({ s, same }) {
  if (same) return null;
  const d = describe(s);
  return (
    <>
      <span className={`mine-status mine-status--${d.tone}`}>{d.label}</span>
      {s.status === "rejected" && s.review_note && <span className="mine-note">Custodian&apos;s note: {s.review_note}</span>}
    </>
  );
}

// "Your contributions" on /contribute, signed in: three totals, then a card for
// each recorded word and each other contribution, newest first. `rows` is
// null while loading, "failed", or the list from GET /api/contributions.
// `meanings`: each dictionary word's first English meaning, by word id.
// The consent text and the privacy page send people here by the heading.
export default function WhatYouAdded({ rows, wordName, meanings, retry, onRecord, onDeleted }) {
  const [playing, play] = useOwnPlayback();
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState(null); // the card showing all its recordings
  const grid = useRef(null), title = useRef(null);

  const list = Array.isArray(rows) ? rows : [];
  const cards = groupMine(list);
  const sums = list.length ? totals(list) : null;
  const manyDialects = new Set(list.map(s => s.dialect)).size > 1;

  // Recordings come with their photo. The rest look theirs up, and the list of
  // photos is only fetched for someone who has such a card.
  const [photoOf, setPhotoOf] = useState(null);
  const needsPhotos = cards.some(c => !c.voice && c.items[0].word_id);
  useEffect(() => {
    if (needsPhotos) import("@/lib/wordPictures.mjs").then(m => setPhotoOf(() => m.wordPicture)).catch(() => {});
  }, [needsPhotos]);

  function showAll() {
    // The button goes, so take the reader to the first new card.
    const first = [...grid.current.children].findIndex(li => !li.checkVisibility());
    setAll(true);
    requestAnimationFrame(() => grid.current?.children[first]?.querySelector("button")?.focus());
  }
  function deleted(s) {
    onDeleted(s);
    // The card or row goes, so the focus would fall back to the top of the page.
    title.current?.focus({ preventScroll: true });
  }

  const remove = (s, what) => <DeleteMine id={s.id} what={what} isRecording={s.type === "pronunciation_audio"} earned={s.xp_earned || 0} onDeleted={() => deleted(s)} />;

  function card(c) {
    const s = c.items[0], v = c.voice, on = v && c.items.some(x => playing === x.id), several = c.items.length > 1;
    const known = s.word_label || wordName[s.word_id] || "";
    // "食 tsia̍h": the characters and the romanisation need a font each.
    const [, han, roman] = known.match(/^(\S*\p{Script=Han}\S*) (.+)$/u) || [];
    const text = v ? v.characters || v.romanisation || v.english || "A word you recorded" : s.type === "pronunciation_audio" ? han || known || "A word" : han || known || summary(s);
    const detail = v || s.type === "pronunciation_audio" ? "" : summary(s);
    const kind = s.family ? "Family recording" : s.type === "pronunciation_audio" && v ? "" : TYPE_LABELS[s.type] || s.type;
    const what = s.type === "pronunciation_audio" ? `Recording of ${v ? [text, v.english].filter(Boolean).join(", ") : text}` : detail || text || TYPE_LABELS[s.type];
    const Photo = v ? "button" : "div";
    const picture = v ? v.picture : s.word_id && photoOf?.(s.word_id, meanings[s.word_id])?.src;
    const expanded = open === c.key && several;
    return (
      <li key={c.key} className={`added-card${on ? " added-card--on" : ""}${expanded ? " added-card--open" : ""}`} style={{ "--tile": dialects.find(d => d.id === c.dialect)?.color }}>
        <Photo className="voice-photo added-photo" {...(v ? {
          type: "button", onClick: () => play({ key: on ? playing : s.id, clipId: v.clipId, heard: v.heard }),
          "aria-label": [`${on ? "Stop" : "Play"} ${text}`, v.english, manyDialects && nameOf(c.dialect), HEARD[v.heard]].filter(Boolean).join(", "),
        } : { "aria-hidden": true })}>
          {picture ? <Image src={picture} alt="" fill sizes="(max-width: 767px) 46vw, 270px" /> : <i lang="zh-Hant">{/^\p{Script=Han}/u.test(text) ? [...text][0] : "音字"[v || s.type === "pronunciation_audio" ? 0 : 1]}</i>}
          {v && <span className="added-play">{on ? <Square size={18} fill="currentColor" /> : <Play size={22} fill="currentColor" />}</span>}
        </Photo>
        <div className="voice-text added-text">
          {kind && <span className="added-kind">{kind}</span>}
          <b lang={/\p{Script=Han}/u.test(text) ? "zh-Hant" : undefined} className={/\p{Script=Han}/u.test(text) ? undefined : "voice-plain"}>{text}</b>
          {(v ? v.characters && v.romanisation : roman) && <span className="romanized">{v ? v.romanisation : roman}</span>}
          {v?.english && v.english !== text && <span>{v.english}</span>}
          {detail && detail !== text && <span>{detail}</span>}
          {manyDialects && <span className="voice-note">{nameOf(c.dialect)}</span>}
          {!several && <Status s={s} same={sums.same} />}
          {!several && v && HEARD[v.heard] && <span className="voice-note voice-heard"><ClockIcon size={18} /> {HEARD[v.heard]}</span>}
        </div>
        <div className="added-foot">
          <Points items={c.items} rows={list} same={sums.same} />
          {several
            ? <button type="button" className="btn-text-rule added-see" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : c.key)}>{expanded ? "Close" : `See all ${c.items.length}`}<span className="sr-only"> recordings of {text}</span></button>
            : remove(s, what)}
        </div>
        {expanded && (
          <ul className="added-all" aria-label={`Your recordings of ${text}`}>
            {c.items.map(x => {
              const mine = playing === x.id, day = dayOf(x);
              return (
                <li key={x.id}>
                  <button type="button" className="added-row-play" aria-label={`${mine ? "Stop" : "Play"} ${text}, recorded ${day}${HEARD[x.voice.heard] ? `, ${HEARD[x.voice.heard]}` : ""}`}
                    onClick={() => play({ key: x.id, clipId: x.voice.clipId, heard: x.voice.heard })}>
                    {mine ? <Square size={16} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
                  </button>
                  <div className="added-row-text">
                    <strong>{day}</strong>
                    <Status s={x} same={sums.same} />
                    {HEARD[x.voice.heard] && <span className="voice-note voice-heard"><ClockIcon size={18} /> {HEARD[x.voice.heard]}</span>}
                    <Points items={[x]} rows={list} same={sums.same} />
                  </div>
                  {remove(x, `${what}, ${day}`)}
                </li>
              );
            })}
          </ul>
        )}
      </li>
    );
  }

  return (
    <section className="home-block added" aria-labelledby="mine-title" aria-busy={rows === null}>
      <div className="words-head">
        <div>
          <h2 id="mine-title" ref={title} tabIndex={-1}>Your contributions</h2>
          <p>{rows === null ? "Loading what you've added…"
            : rows === "failed" ? "Couldn't load what you've added. It's still saved."
            : sums ? sums.line
            : "The words you record and add will be kept here."}</p>
        </div>
      </div>
      {rows === "failed" && <button type="button" className="btn btn-rule" onClick={retry}>Try again</button>}
      {Array.isArray(rows) && !list.length && (
        <div className="voice-none">
          <span className="voice-none-mic" aria-hidden><RecordMicIcon size={44} /></span>
          <p><strong>Record your first word</strong>It takes about 30 seconds. You can listen to it before you send it.</p>
          <button type="button" className="btn btn-ink" onClick={onRecord}>Choose a word to say</button>
        </div>
      )}
      {(rows === null || sums) && (
        <dl className={`added-totals${sums ? "" : " added-totals--wait"}`} aria-hidden={sums ? undefined : true}>
          {(sums ? [sums.live, sums.points, sums.more] : [["–", "live"], ["–", "points"], ["–", "more"]]).map(([n, text], i) => (
            <div key={i}><dt>{text}</dt><dd>{n}</dd></div>
          ))}
        </dl>
      )}
      {rows === null && <div className="voice-grid" aria-hidden>{[0, 1, 2, 3].map(i => <div key={i} className="voice-card voice-card--wait" />)}</div>}
      {sums && <ul ref={grid} className={`voice-grid added-grid${all ? " voice-grid--all" : ""}`}>{cards.map(card)}</ul>}
      {!all && cards.length > 6 && (
        <button type="button" className={`btn btn-rule voice-more${cards.length <= 8 ? " voice-more--phone" : ""}`} onClick={showAll}>
          Show all {cards.length}{cards.every(c => c.voice) ? " words" : ""}
        </button>
      )}
    </section>
  );
}
