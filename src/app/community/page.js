'use client';

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";
import FoundingContributors, { useFounders } from "@/components/FoundingContributors";
import { relativeTime } from "@/lib/time";
import { Sparkles, Mic, UserPlus, PenLine, Users, ArrowRight, Hammer } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { dictionaryWordCount, formatCount } from "@/lib/wordCount";
import sprint from "@/data/starterSprint.json";

const KIND_ICONS = {
  contribution: PenLine,
  pronunciation: Mic,
  new_member: UserPlus,
};

const SPRINT_IDS = Object.values(sprint.words).flat().map(w => w.id);
const MONTH_MS = 30 * 24 * 3600 * 1000;

const DIALECT_BY_ID = Object.fromEntries(dialects.map(d => [d.id, d]));
const hasRecording = (overlay, wordId) => (overlay?.variants?.[wordId] || []).some(v => v.variant_type === 'pronunciation');

// Community → Happening: the activity feed, how much of each dialect has a
// real recording, and a short list of words that still need a voice (so the
// page always ends in something to do).
export default function HappeningPage() {
  const { apiWords, overlay, loadDictionary } = useApp();
  useEffect(() => { loadDictionary(); }, [loadDictionary]);
  const [activity, setActivity] = useState([]);
  const [members, setMembers] = useState(0);
  const [voiceDialect, setVoiceDialect] = useState(null);
  const [activityLoading, setActivityLoading] = useState(true);
  const [builders, setBuilders] = useState([]);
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
      .catch(() => setActivity([]))
      .finally(() => setActivityLoading(false));
    fetch('/api/community/leaderboard?board=builders')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => setBuilders(Array.isArray(data?.top) ? data.top.slice(0, 3) : []))
      .catch(() => setBuilders([]));
  }, []);

  const coverage = useMemo(() => dialects.map(d => {
    // Same words /about and /dictionary count (see lib/wordCount).
    const words = apiWords.filter(w => w.dialect === d.id);
    const withAudio = words.filter(w => hasRecording(overlay, w.id)).length;
    return { ...d, total: words.length, withAudio, pct: words.length > 0 ? Math.round((withAudio / words.length) * 100) : 0 };
  }), [apiWords, overlay]);

  // The first 50 greetings: how many have a recording.
  const sprintDone = SPRINT_IDS.filter(id => hasRecording(overlay, id)).length;

  // Words without a recording: one from each dialect, or five from one. The
  // CLO's first choices, then the rest of the sprint list, then any word.
  const needsVoice = useMemo(() => {
    const byId = new Map(apiWords.map(w => [w.id, w]));
    const pick = (d, n) => [...new Set([...sprint.showFirst[d], ...sprint.words[d].map(w => w.id), ...apiWords.filter(w => w.dialect === d).map(w => w.id)])]
      .filter(id => byId.get(id)?.headword?.romanized && !hasRecording(overlay, id)).slice(0, n).map(id => byId.get(id));
    return voiceDialect ? pick(voiceDialect, 5) : dialects.flatMap(d => pick(d.id, 1));
  }, [apiWords, overlay, voiceDialect]);

  return (
    <div className="happening-grid">
      <div className="happening-col">
      <section className="card" style={{ padding: 24 }} aria-labelledby="activity-title">
        <h2 id="activity-title" className="community-section-title">
          <Sparkles size={15} color="#A3271F" aria-hidden /> Just happened
        </h2>
        {activityLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[0, 1, 2, 3].map(i => <div key={i} className="shimmer" style={{ height: 36, borderRadius: "var(--radius-sharp)", background: '#EBE1CF' }} />)}
          </div>
        ) : activity.length === 0 && members === 0 ? (
          <EmptyState image="radio" compact>
            No activity yet. Contribute a word or a recording to get things started.
          </EmptyState>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {activity.slice(0, 12).map((item, i) => {
              const Icon = KIND_ICONS[item.kind] || Sparkles;
              return (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: "0.875rem" }}>
                  <Icon size={15} style={{ marginTop: 3, flexShrink: 0, color: '#6E5B46' }} aria-hidden />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {item.userId
                      ? <Link prefetch={false} href={`/member/${item.userId}`} style={{ fontWeight: 600, color: 'var(--color-text)', textDecoration: 'none' }}>{item.name}</Link>
                      : <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>{item.name}</span>}
                    <span style={{ color: 'var(--color-text-muted)' }}> {item.label}</span>
                    <div style={{ fontSize: "0.875rem", color: 'var(--color-text-faint)', marginTop: 1 }}>{relativeTime(item.at)}</div>
                  </div>
                </li>
              );
            })}
            {members > 0 && (
              <li style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: "0.9375rem", color: 'var(--color-text-secondary)' }}>
                <Users size={15} aria-hidden /> {members === 1 ? "1 member has joined" : `${formatCount(members)} members have joined`}
              </li>
            )}
          </ul>
        )}
      </section>

        <section className="card" style={{ padding: 24 }} aria-labelledby="coverage-title">
          <h2 id="coverage-title" className="community-section-title">
            <Mic size={15} color="#2F6B5A" aria-hidden /> Real audio coverage
          </h2>
          <div className="sprint-goal">
            <strong>Starter Sprint: First 50 Everyday Greetings ({sprintDone} / {SPRINT_IDS.length})</strong>
            <div className="progress" role="progressbar" aria-label="Starter Sprint greetings with a recording" aria-valuenow={sprintDone} aria-valuemin={0} aria-valuemax={SPRINT_IDS.length}>
              <div className="progress-fill" style={{ width: `${(sprintDone / SPRINT_IDS.length) * 100}%`, background: "var(--color-primary)" }} />
            </div>
          </div>
          {apiWords.length > 0 && (
            <p style={{ fontSize: "0.875rem", color: 'var(--color-text-muted)', margin: '-4px 0 12px' }}>
              {formatCount(coverage.reduce((n, d) => n + d.withAudio, 0))} of {formatCount(dictionaryWordCount(apiWords))} dictionary words have a real recording.
            </p>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {coverage.map(d => (
              <div key={d.id}>
                <div style={{ fontSize: "0.875rem", display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontWeight: 600, color: 'var(--color-text)' }}><DialectSeal dialect={d} size={20} /> {d.name}</span>
                  <span style={{ color: 'var(--color-text-muted)' }}>{d.pct}% · {formatCount(d.withAudio)}/{formatCount(d.total)}</span>
                </div>
                <div role="progressbar" aria-label={`${d.name} words with a recording`} aria-valuenow={d.pct} aria-valuemin={0} aria-valuemax={100}
                  style={{ height: 6, borderRadius: 3, background: 'var(--color-border)', overflow: 'hidden' }}>
                  <div style={{ width: `${d.pct}%`, height: '100%', background: d.color, borderRadius: 3 }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="happening-col">
        {/* A board of one or two names looks empty, so until three people have
            scored this week the Founding Contributors card takes its place. */}
        {builders.length < 3 ? (
          <FoundingContributors data={founders} compact />
        ) : (
          <section className="card" style={{ padding: 24 }} aria-labelledby="builders-title">
            <h2 id="builders-title" className="community-section-title">
              <Hammer size={15} color="#7A5718" aria-hidden /> Top builders this week
            </h2>
            <ol className="builders-strip">
              {builders.map(b => (
                <li key={b.userId}>
                  <span className="builders-rank">{b.rank}</span>
                  {b.linkable === false ? <span>{b.name}</span> : <Link prefetch={false} href={`/member/${b.userId}`}>{b.name}</Link>}
                  <span className="builders-score">{b.score} pts</span>
                </li>
              ))}
            </ol>
            <Link href="/community/leaderboard" className="builders-board-link">See the full board <ArrowRight size={15} aria-hidden /></Link>
          </section>
        )}

        {apiWords.length > 0 && (
          <section className="card" style={{ padding: 24 }} aria-labelledby="needs-voice-title">
            <h2 id="needs-voice-title" className="community-section-title">
              <Mic size={15} color="#A3271F" aria-hidden /> These words still need a voice
            </h2>
            <div className="pill-row" role="group" aria-label="Dialect">
              {[{ id: null, name: "All" }, ...dialects].map(d => (
                <button key={d.name} type="button" className="filter-chip" aria-pressed={voiceDialect === d.id} onClick={() => setVoiceDialect(d.id)}>{d.name}</button>
              ))}
            </div>
            {needsVoice.length === 0 && <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>Every word here has a recording.</p>}
            <ul className="needs-voice-list">
              {needsVoice.map(w => (
                <li key={w.id}>
                  <Link prefetch={false} href={`/dictionary?word=${encodeURIComponent(w.id)}`}>
                    <DialectSeal dialect={DIALECT_BY_ID[w.dialect] || w.dialect} size={20} />
                    <span className="romanized">{w.headword.romanized}</span>
                    <span className="meaning">{w.definitions?.[0]?.english || ''}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p style={{ fontSize: "0.875rem", color: 'var(--color-text-faint)', margin: '12px 0 0', textAlign: 'center' }}>
              Know how one sounds? Open it and tap <strong>Record it</strong>.
            </p>
          </section>
        )}

        <Link href="/community/people?show=sinsehs" className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', color: 'inherit' }}>
          <Users size={22} color="#A3271F" aria-hidden />
          <span style={{ flex: 1 }}>
            <strong style={{ display: 'block', color: 'var(--color-text)' }}>Looking for a Sin Seh?</strong>
            <span style={{ fontSize: "0.875rem", color: 'var(--color-text-muted)' }}>Find a dialect mentor or a fellow learner.</span>
          </span>
          <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
