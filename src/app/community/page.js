'use client';

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";
import { relativeTime } from "@/lib/time";
import { Sparkles, Mic, UserPlus, PenLine, Users, ArrowRight, Hammer } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { dictionaryWordCount, formatCount } from "@/lib/wordCount";

const KIND_ICONS = {
  contribution: PenLine,
  pronunciation: Mic,
  new_member: UserPlus,
};

const DIALECT_BY_ID = Object.fromEntries(dialects.map(d => [d.id, d]));
const hasRecording = (overlay, wordId) => (overlay?.variants?.[wordId] || []).some(v => v.variant_type === 'pronunciation');

// Community → Happening: the activity feed, how much of each dialect has a
// real recording, and a short list of words that still need a voice (so the
// page always ends in something to do).
export default function HappeningPage() {
  const { currentUser, apiWords, overlay, loadDictionary, selectedDialect } = useApp();
  useEffect(() => { loadDictionary(); }, [loadDictionary]);
  const [activity, setActivity] = useState([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [builders, setBuilders] = useState([]);

  useEffect(() => {
    fetch('/api/community/activity')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => setActivity(Array.isArray(data) ? data : []))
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

  // Words without a recording, the learner's own dialect first.
  const myDialect = selectedDialect || dialects.find(d => d.name === currentUser?.languageInterest)?.id || null;
  const needsVoice = useMemo(() => {
    const silent = apiWords.filter(w => w.headword?.romanized && !hasRecording(overlay, w.id));
    const mine = myDialect ? silent.filter(w => w.dialect === myDialect) : [];
    return (mine.length >= 3 ? mine : silent).slice(0, 6);
  }, [apiWords, overlay, myDialect]);

  return (
    <div className="happening-grid">
      <section className="card" style={{ padding: 24 }} aria-labelledby="activity-title">
        <h2 id="activity-title" className="community-section-title">
          <Sparkles size={15} color="#A3271F" aria-hidden /> Just happened
        </h2>
        {activityLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[0, 1, 2, 3].map(i => <div key={i} className="shimmer" style={{ height: 36, borderRadius: 8, background: '#EBE1CF' }} />)}
          </div>
        ) : activity.length === 0 ? (
          <EmptyState image="radio" compact>
            No activity yet. Contribute a word or a recording to get things started.
          </EmptyState>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {activity.slice(0, 20).map((item, i) => {
              const Icon = KIND_ICONS[item.kind] || Sparkles;
              return (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14 }}>
                  <Icon size={15} style={{ marginTop: 3, flexShrink: 0, color: '#6E5B46' }} aria-hidden />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link href={`/member/${item.userId}`} style={{ fontWeight: 600, color: 'var(--color-text)', textDecoration: 'none' }}>{item.name}</Link>
                    <span style={{ color: 'var(--color-text-muted)' }}> {item.label}</span>
                    <div style={{ fontSize: 13, color: 'var(--color-text-faint)', marginTop: 1 }}>{relativeTime(item.at)}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="card" style={{ padding: 24 }} aria-labelledby="builders-title">
          <h2 id="builders-title" className="community-section-title">
            <Hammer size={15} color="#7A5718" aria-hidden /> Top builders this week
          </h2>
          {builders.length === 0 ? (
            <div className="builders-empty">
              {/* An empty podium reads as an invitation rather than a gap. */}
              <ol className="builders-strip builders-strip--ghost" aria-hidden>
                {[1, 2, 3].map(n => (
                  <li key={n}>
                    <span className="builders-rank">{n}</span>
                    {n === 1 ? <span className="builders-ghost-name">Your name here?</span> : <span className="builders-ghost-bar" />}
                  </li>
                ))}
              </ol>
              <p className="builders-empty-text">
                The board is still empty this week. Add one word or recording and you&apos;re on it.
              </p>
              <Link href="/contribute" className="btn-primary builders-empty-cta">Add something</Link>
            </div>
          ) : (
            <ol className="builders-strip">
              {builders.map(b => (
                <li key={b.userId}>
                  <span className="builders-rank">{b.rank}</span>
                  <Link href={`/member/${b.userId}`}>{b.name}</Link>
                  <span className="builders-score">{b.score} pts</span>
                </li>
              ))}
            </ol>
          )}
          <Link href="/community/leaderboard" className="builders-board-link">See the full board <ArrowRight size={15} aria-hidden /></Link>
        </section>

        {needsVoice.length > 0 && (
          <section className="card" style={{ padding: 24 }} aria-labelledby="needs-voice-title">
            <h2 id="needs-voice-title" className="community-section-title">
              <Mic size={15} color="#A3271F" aria-hidden /> These words still need a voice
            </h2>
            <ul className="needs-voice-list">
              {needsVoice.map(w => (
                <li key={w.id}>
                  <Link href={`/dictionary?word=${encodeURIComponent(w.id)}`}>
                    <DialectSeal dialect={DIALECT_BY_ID[w.dialect] || w.dialect} size={20} />
                    <span className="romanized">{w.headword.romanized}</span>
                    <span className="meaning">{w.definitions?.[0]?.english || ''}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p style={{ fontSize: 13, color: 'var(--color-text-faint)', margin: '12px 0 0', textAlign: 'center' }}>
              Know how one sounds? Open it and tap <strong>Record it</strong>.
            </p>
          </section>
        )}

        <section className="card" style={{ padding: 24 }} aria-labelledby="coverage-title">
          <h2 id="coverage-title" className="community-section-title">
            <Mic size={15} color="#2F6B5A" aria-hidden /> Real audio coverage
          </h2>
          {apiWords.length > 0 && (
            <p style={{ fontSize: 14, color: 'var(--color-text-muted)', margin: '-4px 0 12px' }}>
              {formatCount(coverage.reduce((n, d) => n + d.withAudio, 0))} of {formatCount(dictionaryWordCount(apiWords))} dictionary words have a real recording.
            </p>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {coverage.map(d => (
              <div key={d.id}>
                <div style={{ fontSize: 13, display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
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

        <Link href="/community/people" className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', color: 'inherit' }}>
          <Users size={22} color="#A3271F" aria-hidden />
          <span style={{ flex: 1 }}>
            <strong style={{ display: 'block', color: 'var(--color-text)' }}>Looking for a Sin Seh?</strong>
            <span style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>Find a dialect mentor or a fellow learner.</span>
          </span>
          <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
