'use client';

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { isDraftEntry } from "@/components/ui";
import { topPronunciation } from "@/lib/topVoice";
import { RecordMicIcon } from "@/components/icons";
import { isChecked, useCheckStatus } from "@/lib/useCheckStatus";
import { playClip } from "@/lib/audioPlayback";
import { wordsToSay } from "@/lib/wordsToSay.mjs";
import { getLevelProgress, getNextLevel } from "@/data/xpSystem";
import { dialects } from "@/data/staticData";

const recordHref = id => `/record/${encodeURIComponent(id)}`;
const colour = id => ({ "--tile": dialects.find(d => d.id === id)?.color });
const NUDGE_DISMISSED_KEY = 'tiagong_profile_nudge_dismissed';

// Sign-up is now minimal (name/dialect/gender only) — this nudges signed-in
// users who never filled in matchmaking preferences (no `intent` set) to
// finish their profile, without forcing it during sign-up itself.
function ProfileNudge() {
  const [dismissed, setDismissed] = useState(true);
  useEffect(() => {
    setDismissed(localStorage.getItem(NUDGE_DISMISSED_KEY) === '1');
  }, []);
  if (dismissed) return null;
  return (
    <div className="ledger-row home-block" style={{ flexWrap: "wrap", borderTop: "1px solid var(--rule)" }}>
      <p className="ledger-main" style={{ flexBasis: 280 }}><strong>Finish setting up your profile</strong>: add your availability and interests so Sin Sehs can find you.</p>
      <Link href="/profile" className="btn-text-rule">Complete profile →</Link>
      <button type="button" className="btn-text-rule" style={{ color: "var(--ink-3)" }}
        onClick={() => { localStorage.setItem(NUDGE_DISMISSED_KEY, '1'); setDismissed(true); }}>Dismiss</button>
    </div>
  );
}

function Standing() {
  const { xp, streak } = useApp();
  const next = getNextLevel(xp);
  return (
    <div className="home-strip">
      <strong>{streak > 0 ? `${streak} day streak` : "No streak yet"}</strong>
      <span className="home-strip-bar" aria-hidden><span style={{ width: `${getLevelProgress(xp)}%` }} /></span>
      <span>{xp} points{next && ` · ${next.minXP - xp} to ${next.name}`}</span>
    </div>
  );
}

// `known` is false until we know who has recorded what: the buttons keep
// their place until then, so none of them moves or changes under a finger.
export function TodaysWord({ word, known }) {
  const { overlay, showToast } = useApp();
  const check = useCheckStatus(word?.id);
  const dialect = dialects.find(d => d.id === word?.dialect);
  // No computer voice here: browsers read Hokkien, Teochew, Hakka and
  // Hainanese with a Mandarin voice, which teaches the wrong sound.
  const clip = word && topPronunciation(overlay.variants[word.id]);
  const status = check?.speakers ? (isChecked(check) ? "Checked by speakers" : "Checked by 1 speaker")
    : word && isDraftEntry(word) ? "AI draft: no speaker has checked it yet" : "Checked";
  const waiting = known ? undefined : { visibility: "hidden" };

  function listen() {
    playClip(`/api/audio/${clip.payload.audioClipId}`).catch(() => showToast("Couldn't play this recording", "error"));
  }

  return (
    <section className="today" aria-labelledby="today-title" style={word ? colour(word.dialect) : undefined}>
      <div className="today-photo">
        {word && (word.picture
          ? <Image src={word.picture.src} alt={word.picture.alt} fill loading="eager" fetchPriority="high" sizes="(max-width: 767px) 100vw, 560px" />
          : <span lang="zh-Hant" aria-hidden style={{ fontFamily: "var(--font-chinese)", fontSize: "7rem", opacity: 0.45 }}>{[...(word.traditional || "")][0]}</span>)}
      </div>
      <div className="today-text">
        <h2 id="today-title" className="today-label">Today&apos;s word{dialect && ` · ${dialect.name}`}</h2>
        <div className="today-chars" lang="zh-Hant">{word?.traditional || "\u00a0"}</div>
        <p className="today-say">{word ? <><span className="romanized">{word.romanization}</span> · {word.english}</> : "\u00a0"}</p>
        <p className="today-status">{word ? status : "\u00a0"}</p>
        <div className="today-actions" style={waiting}>
          {clip && <button type="button" className="btn today-main" onClick={listen}><Play size={18} fill="currentColor" aria-hidden /> Hear it</button>}
          {word ? <Link href={recordHref(word.id)} className={`btn ${clip ? "today-other" : "today-main"}`}><RecordMicIcon /> Record it</Link> : <span className="btn">Record it</span>}
        </div>
        <p className="today-status" style={waiting}>{clip ? `Said by ${clip.contributor_name || "a member"}` : "No recording to play yet. Can you say it?"}</p>
        {word ? <Link href={`/dictionary?word=${encodeURIComponent(word.id)}`} className="btn-text-rule today-entry">See the full entry</Link> : <span className="btn-text-rule today-entry">{"\u00a0"}</span>}
      </div>
    </section>
  );
}

// Words with the fewest recordings first. Nothing here says a word has none:
// once most are recorded, some of these will have one.
export function CanYouSay({ data, known, dialect }) {
  const { overlay } = useApp();
  const words = useMemo(() => {
    if (!data?.photoWords || !known) return null;
    const lists = dialect && data.photoWords[dialect.id] ? [data.photoWords[dialect.id]] : dialects.map(d => data.photoWords[d.id] || []).filter(l => l.length);
    return wordsToSay(lists, id => (overlay.variants[id] || []).filter(v => v.variant_type === "pronunciation").length, data.date, data.word);
  }, [data, known, dialect, overlay.variants]);
  if (words?.length === 0 || (data && !data.photoWords)) return null;

  return (
    <section className="home-block" aria-labelledby="say-title">
      <h2 id="say-title">Can you say these{dialect && ` in ${dialect.name}`}?</h2>
      <div className="home-grid home-say">
        {!words ? [0, 1, 2, 3].map(i => <div key={i} className="home-card say-wait" aria-hidden />) : words.map(w => (
          <Link key={w.id} href={recordHref(w.id)} prefetch={false} className="home-card say-card" style={colour(w.dialect)}>
            <span className="say-photo"><Image src={w.picture} alt="" fill sizes="(max-width: 767px) 46vw, 270px" /></span>
            <span className="say-text">
              {!dialect && <span className="say-dialect">{dialects.find(d => d.id === w.dialect)?.name}</span>}
              <b lang="zh-Hant">{w.traditional}</b>
              <span className="romanized">{w.romanization}</span>
              <span>{w.english}</span>
              <span className="say-go"><RecordMicIcon /> Record it</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// The home page for signed-in members.
export default function MemberHome() {
  const { currentUser, dailyCompleted, progress, selectedDialect, overlay } = useApp();
  const [data, setData] = useState(null);
  const [waited, setWaited] = useState(false);

  useEffect(() => {
    fetch("/api/word-of-the-day?photos=1")
      .then(r => (r.ok ? r.json() : {}))
      .then(setData)
      .catch(() => setData({}));
    // Without the list of recordings the page still works: don't wait for ever.
    const timer = setTimeout(() => setWaited(true), 5000);
    return () => clearTimeout(timer);
  }, []);
  const known = overlay.recorded !== undefined || waited;

  // What they last studied, or chose when they signed up. Neither: null.
  const dialect = dialects.find(d => d.id === selectedDialect) || dialects.find(d => currentUser.dialectPicked && d.name === currentUser.languageInterest) || null;
  const lesson = dialect || dialects[0];
  const started = Object.keys(progress).length;
  const carryOn = [
    dialect
      ? [`/learn/${dialect.id}`, "have-tea", `Continue ${dialect.name}`, "Your flashcards and games"]
      : ["/learn", "have-tea", "Pick a dialect to learn", "Flashcards and games in all five"],
    dailyCompleted
      ? [`/learn/${lesson.id}?mode=daily-challenge`, "breakfast", "Today's challenge is done", "See you tomorrow, or go over it again"]
      : [`/learn/${lesson.id}?mode=daily-challenge`, "breakfast", "Today's challenge", `10 questions in ${lesson.name}. One a day keeps your streak`],
    [`/learn/${lesson.id}?mode=review`, "market", "Review weak cards", `${lesson.name} words you haven't marked as known`],
    ["/contribute", "write", "Add what you know", "Record a word, or add a missing one, a meaning or a correction"],
  ];

  return (
    <div className="home-member">
      <div className="home-top">
        <h1>{currentUser.justJoined ? "Welcome" : "Welcome back"}, {currentUser.firstName}</h1>
        <Standing />
      </div>

      {(!data || data.word) && <TodaysWord word={data?.word} known={known && !!data} />}
      <CanYouSay data={data} known={known} dialect={dialect} />

      <nav className="home-block" aria-labelledby="carry-title">
        <h2 id="carry-title">Carry on</h2>
        <div className="home-grid home-carry">
          {carryOn.map(([href, photo, title, note]) => (
            <Link key={href} href={href} className="home-card carry-card">
              <span className="carry-photo"><Image src={`/images/words/${photo}.webp`} alt="" fill sizes="84px" /></span>
              <span className="carry-text"><b>{title}</b>{note}</span>
            </Link>
          ))}
        </div>
      </nav>

      <nav className="home-block" aria-labelledby="tiles-title">
        <h2 id="tiles-title">{dialect ? "Try another dialect" : "Try a dialect"}</h2>
        <div className="home-grid home-tiles">
          {dialects.map(d => (
            <Link key={d.id} href={`/learn/${d.id}`} className="home-tile" style={colour(d.id)}>
              <span lang="zh-Hans" aria-hidden>{d.seal || [...d.chinese][0]}</span>{d.name}
            </Link>
          ))}
        </div>
        <Link href="/learn" className="btn-text-rule" style={{ marginTop: 8 }}>All five dialects{started > 0 && ` · ${started} ${started === 1 ? "category" : "categories"} in progress`}</Link>
      </nav>

      {!currentUser.intent && <ProfileNudge />}
    </div>
  );
}
