'use client';

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import { useFounders } from "@/components/FoundingContributors";
import LastWeek, { MemberName } from "@/components/community/LastWeek";
import { relativeTime } from "@/lib/time";
import { formatCount } from "@/lib/wordCount";
import sprint from "@/data/starterSprint.json";
import { entryIds, hasPublicVoice } from "@/lib/sprintVoices";

const SPRINT_WORDS = Object.entries(sprint.words).flatMap(([dialect, words]) => words.map(w => ({ dialect, id: w.id })));
const DIALECT_BY_ID = Object.fromEntries(dialects.map(d => [d.id, d]));
const MONTH_MS = 30 * 24 * 3600 * 1000;
const MEDALS = ["🥇", "🥈", "🥉"];

// Made from the dictionary, or from the same word on the 100-word list.
const hasRecording = (overlay, w) => hasPublicVoice(overlay, w.dialect, entryIds(w.dialect, w.id));

// Community → Happening: circular dialect progress rings + 3-column social kampung feed.
export default function HappeningPage() {
  const { apiWords, overlay, loadDictionary } = useApp();
  useEffect(() => { loadDictionary(); }, [loadDictionary]);
  const [activity, setActivity] = useState(null); // null while loading
  const [members, setMembers] = useState(0);
  const [voiceDialect, setVoiceDialect] = useState(null);
  const [board, setBoard] = useState(null); // null while loading, false on error
  const founders = useFounders();

  useEffect(() => {
    fetch('/api/community/activity?total=1')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => {
        // Joins from over a month ago become one line, "{n} members have joined".
        const old = item => item.kind === 'new_member' && Date.now() - new Date(item.at) > MONTH_MS;
        setActivity((data.items || []).filter(item => !old(item)));
        setMembers(data.members || 0);
      })
      .catch(() => setActivity([]));
    fetch('/api/community/leaderboard?board=builders')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(setBoard)
      .catch(() => setBoard(false));
  }, []);

  const builders = board?.top?.slice(0, 5) || [];
  const topContributors = founders && Array.isArray(founders.founders) ? founders.founders.slice(0, 5) : [];

  const coverage = useMemo(() => dialects.map(d => {
    // The totals match /about and /dictionary (lib/wordCount), the recordings
    // match the home page (lib/recordedCount).
    const words = apiWords.filter(w => w.dialect === d.id);
    const withAudio = overlay?.recorded ? overlay.recorded[d.id] || 0 : null;
    const pct = words.length && withAudio !== null ? Math.round((withAudio / words.length) * 100) : 0;
    return { ...d, total: words.length, withAudio, pct };
  }), [apiWords, overlay]);

  // The first 50 greetings: how many have a recording.
  const sprintDone = SPRINT_WORDS.filter(w => hasRecording(overlay, w)).length;
  const sprintPct = SPRINT_WORDS.length ? Math.round((sprintDone / SPRINT_WORDS.length) * 100) : 0;

  // Words without a recording: one from each dialect, or five from one. The
  // CLO's first choices, then the rest of the sprint list, then any word.
  const needsVoice = useMemo(() => {
    const byId = new Map(apiWords.map(w => [w.id, w]));
    const pick = (d, n) => [...new Set([...sprint.showFirst[d], ...sprint.words[d].map(w => w.id), ...apiWords.filter(w => w.dialect === d).map(w => w.id)])]
      .filter(id => byId.get(id)?.headword?.romanized && !hasRecording(overlay, byId.get(id))).slice(0, n).map(id => byId.get(id));
    return voiceDialect ? pick(voiceDialect, 5) : dialects.flatMap(d => pick(d.id, 1));
  }, [apiWords, overlay, voiceDialect]);

  return (
    <div className="kampung-feed">
      {/* Circular Dialect Story Rings */}
      <section className="kampung-stories-wrap" aria-labelledby="coverage-title">
        <div className="kampung-stories-head">
          <h2 id="coverage-title" className="stamp">Words with a real recording</h2>
          {voiceDialect && (
            <button type="button" className="kampung-clear-filter" onClick={() => setVoiceDialect(null)}>
              Showing {DIALECT_BY_ID[voiceDialect]?.name} · Show all
            </button>
          )}
        </div>
        <div className="kampung-stories" role="group" aria-label="Filter voices needed by dialect">
          {coverage.map(d => {
            const active = voiceDialect === d.id;
            const ringPct = d.withAudio > 0 ? Math.max(d.pct, 8) : 0;
            return (
              <button
                key={d.id}
                type="button"
                className={`kampung-story${active ? " is-active" : ""}`}
                aria-pressed={active}
                onClick={() => setVoiceDialect(prev => (prev === d.id ? null : d.id))}
              >
                <span
                  className="kampung-ring"
                  style={{ background: `conic-gradient(${d.color} ${ringPct}%, var(--rule-subtle) 0)` }}
                >
                  <span className="kampung-ring-inner" lang="zh" aria-hidden style={{ color: d.color }}>
                    {d.seal || [...d.chinese][0]}
                  </span>
                </span>
                <span className="kampung-story-name">{d.name}</span>
                <span className="kampung-story-count">
                  {d.total && d.withAudio !== null ? `${formatCount(d.withAudio)}/${formatCount(d.total)}` : "\u00a0"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3-Column Warm Social Cards */}
      <div className="kampung-grid">
        {/* Column 1: Starter Sprint + Voices Needed Now */}
        <div className="kampung-col">
          <section className="kampung-card kampung-sprint" aria-labelledby="sprint-title">
            <span className="kampung-card-eyebrow kampung-card-eyebrow--gold">Starter Sprint</span>
            <h2 id="sprint-title" className="kampung-sprint-title">
              {sprintDone} / {SPRINT_WORDS.length} Greetings Recorded
            </h2>
            <p className="kampung-sprint-sub">First 50 Everyday Greetings across all 5 dialects</p>
            <div
              className="kampung-sprint-bar"
              role="progressbar"
              aria-label="Starter Sprint greetings with a recording"
              aria-valuenow={sprintDone}
              aria-valuemin={0}
              aria-valuemax={SPRINT_WORDS.length || 1}
            >
              <span style={{ width: `${Math.max(sprintPct, sprintDone > 0 ? 4 : 0)}%` }} />
            </div>
            <Link href="/contribute?mode=record" className="kampung-sprint-cta">
              Record a word →
            </Link>
          </section>

          <section className="kampung-card" aria-labelledby="needs-voice-title">
            <div className="kampung-card-head">
              <h2 id="needs-voice-title">Voices needed now</h2>
            </div>
            <div className="kampung-pills" role="group" aria-label="Dialect">
              {[{ id: null, name: "All" }, ...dialects].map(d => (
                <button
                  key={d.name}
                  type="button"
                  className={voiceDialect === d.id ? "is-active" : ""}
                  aria-pressed={voiceDialect === d.id}
                  onClick={() => setVoiceDialect(d.id)}
                >
                  {d.name}
                </button>
              ))}
            </div>
            {apiWords.length > 0 && needsVoice.length === 0 && (
              <p className="kampung-empty">Every word here has a recording.</p>
            )}
            <ul className="kampung-voice-list">
              {needsVoice.map(w => {
                const d = DIALECT_BY_ID[w.dialect];
                return (
                  <li key={w.id} className="kampung-voice-row">
                    <span className="kampung-voice-badge" style={{ background: d?.color || "var(--vermilion)" }} lang="zh" title={d?.name}>
                      {d?.seal || d?.name?.[0]}
                    </span>
                    <Link prefetch={false} href={`/dictionary?word=${encodeURIComponent(w.id)}`} className="kampung-voice-main">
                      <span className="kampung-voice-word">
                        <span lang="zh">{w.headword.traditional}</span>{" "}
                        <span className="kampung-voice-rom">{w.headword.romanized}</span>
                      </span>
                      <span className="kampung-voice-en">{w.definitions?.[0]?.english || ''}</span>
                    </Link>
                    <Link
                      prefetch={false}
                      href={`/record/${encodeURIComponent(w.id)}`}
                      className="kampung-voice-cta"
                      style={{ color: d?.color || "var(--vermilion)" }}
                      aria-label={`Record ${w.headword.romanized}`}
                    >
                      Record →
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        {/* Column 2: All-Time Top Contributors + Just Happened (Kampung Log) */}
        <div className="kampung-col">
          <section className="kampung-card kampung-card--media" aria-labelledby="founders-title">
            <div className="kampung-card-banner">
              <Image
                src="/images/leaderboard-founding-voices.webp"
                fill
                sizes="(max-width: 767px) 100vw, 380px"
                alt="A brass microphone beside an open ledger notebook and kopi cup celebrating top contributors"
              />
            </div>
            <div className="kampung-card-body">
              <span className="kampung-card-eyebrow kampung-card-eyebrow--ochre">All-Time Top Contributors</span>
              <h2 id="founders-title">Leading the Kampung</h2>
              <p className="kampung-card-note">
                Most public recordings, words, examples, and corrections shared on tiagongSG.
              </p>
              {topContributors.length > 0 ? (
                <ol className="kampung-rank-list">
                  {topContributors.map((f, i) => (
                    <li key={f.userId || i} className="kampung-rank-row">
                      <span className="kampung-rank-num">{i + 1}</span>
                      <span className="kampung-rank-name">
                        {f.userId ? <Link prefetch={false} href={`/member/${f.userId}`}>{f.name}</Link> : f.name}
                      </span>
                      {typeof f.count === "number" && (
                        <span className="kampung-rank-pill">
                          {formatCount(f.count)} {f.count === 1 ? "entry" : "entries"}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              ) : founders !== null ? (
                <p className="kampung-empty">Be the first to contribute a recording or word.</p>
              ) : null}
              <Link href="/community/leaderboard?board=builders&period=all" className="kampung-card-link">
                See full all-time leaderboard →
              </Link>
            </div>
          </section>

          <section className="kampung-card" aria-labelledby="activity-title">
            <div className="kampung-card-head">
              <h2 id="activity-title">Just Happened</h2>
              {members > 0 && (
                <span className="kampung-member-pill">
                  {formatCount(members)} {members === 1 ? "member" : "members"}
                </span>
              )}
            </div>
            {activity && activity.length === 0 && members === 0 && (
              <p className="kampung-empty">No activity yet. Contribute a word or a recording to get things started.</p>
            )}
            <ul className="kampung-log-list">
              {(activity || []).slice(0, 5).map((item, i) => (
                <li key={i} className="kampung-log-row">
                  <span className="kampung-log-dot" aria-hidden="true" />
                  <span className="kampung-log-text">
                    <MemberName entry={{ ...item, linkable: !!item.userId }} /> {item.label}
                  </span>
                  <time dateTime={item.at}>{relativeTime(item.at)}</time>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Column 3: This Week's Builders + Looking for a Sin Seh */}
        <div className="kampung-col">
          <section className="kampung-card kampung-builders" aria-labelledby="builders-title">
            <div className="kampung-card-head">
              <h2 id="builders-title">This Week&apos;s Builders</h2>
              <span className="kampung-reset-tag">Resets Mon</span>
            </div>
            {builders.length > 0 ? (
              <ol className="kampung-builder-list">
                {builders.map((b, i) => (
                  <li key={b.userId} className="kampung-builder-row">
                    <span className="kampung-builder-medal" aria-hidden="true">
                      {MEDALS[i] || `#${b.rank}`}
                    </span>
                    <span className="kampung-builder-name">
                      <MemberName entry={b} />
                    </span>
                    <span className="kampung-builder-pts">{formatCount(b.score)} pts</span>
                  </li>
                ))}
              </ol>
            ) : board ? (
              <p className="kampung-builders-empty">Week resets Monday. First recording takes #1.</p>
            ) : null}
            <LastWeek champions={board?.champions} who="builder" />
            <Link href="/community/leaderboard?board=builders" className="kampung-builders-link">
              See full leaderboard →
            </Link>
          </section>

          <section className="kampung-card kampung-card--media" aria-labelledby="sinseh-title">
            <div className="kampung-card-banner kampung-card-banner--elder">
              <Image
                src="/images/record-elder.webp"
                fill
                sizes="(max-width: 767px) 100vw, 380px"
                alt="A Singaporean elder smiling warmly during a dialect conversation"
              />
            </div>
            <div className="kampung-card-body">
              <span className="kampung-card-eyebrow kampung-card-eyebrow--jade">Mentorship · 先生</span>
              <h2 id="sinseh-title">Looking for a Sin Seh?</h2>
              <p className="kampung-card-note">
                Find a fluent dialect mentor or a fellow learner in Singapore to practise with.
              </p>
              <Link href="/community/people?show=sinsehs" className="kampung-card-link kampung-card-link--jade">
                Find a Sin Seh →
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
