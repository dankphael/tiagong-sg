'use client';

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";
import FoundingContributors, { useFounders } from "@/components/FoundingContributors";
import LastWeek, { MemberName } from "@/components/community/LastWeek";
import { relativeTime } from "@/lib/time";
import { formatCount } from "@/lib/wordCount";
import sprint from "@/data/starterSprint.json";
import { entryIds, hasPublicVoice } from "@/lib/sprintVoices";

const SPRINT_WORDS = Object.entries(sprint.words).flatMap(([dialect, words]) => words.map(w => ({ dialect, id: w.id })));
const MONTH_MS = 30 * 24 * 3600 * 1000;

// Made from the dictionary, or from the same word on the 100-word list.
const hasRecording = (overlay, w) => hasPublicVoice(overlay, w.dialect, entryIds(w.dialect, w.id));

// A thin ink line under a count.
function Line({ n, total, label, color }) {
  return (
    <span className="progress" role="progressbar" aria-label={label} aria-valuenow={n} aria-valuemin={0} aria-valuemax={total || 1}>
      <span className="progress-fill" style={{ width: `${total ? (n / total) * 100 : 0}%`, background: color }} />
    </span>
  );
}

// Community → Happening: how much of each dialect has a real recording, words
// that still need a voice, the latest news, and this week's Builders.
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

  const coverage = useMemo(() => dialects.map(d => {
    // The totals match /about and /dictionary (lib/wordCount), the recordings
    // match the home page (lib/recordedCount).
    const words = apiWords.filter(w => w.dialect === d.id);
    return { ...d, total: words.length, withAudio: overlay?.recorded ? overlay.recorded[d.id] || 0 : null };
  }), [apiWords, overlay]);

  // The first 50 greetings: how many have a recording.
  const sprintDone = SPRINT_WORDS.filter(w => hasRecording(overlay, w)).length;

  // Words without a recording: one from each dialect, or five from one. The
  // CLO's first choices, then the rest of the sprint list, then any word.
  const needsVoice = useMemo(() => {
    const byId = new Map(apiWords.map(w => [w.id, w]));
    const pick = (d, n) => [...new Set([...sprint.showFirst[d], ...sprint.words[d].map(w => w.id), ...apiWords.filter(w => w.dialect === d).map(w => w.id)])]
      .filter(id => byId.get(id)?.headword?.romanized && !hasRecording(overlay, byId.get(id))).slice(0, n).map(id => byId.get(id));
    return voiceDialect ? pick(voiceDialect, 5) : dialects.flatMap(d => pick(d.id, 1));
  }, [apiWords, overlay, voiceDialect]);

  return (
    <>
      <section aria-labelledby="coverage-title">
        <h2 id="coverage-title" className="stamp">Words with a real recording</h2>
        <ul className="coverage">
          {coverage.map(d => (
            <li key={d.id}>
              <span className="coverage-seal" lang="zh" aria-hidden style={{ color: d.color }}>{d.seal || [...d.chinese][0]}</span>
              <span className="coverage-name">{d.name}</span>
              <span className="coverage-count">{d.total && d.withAudio !== null ? `${formatCount(d.withAudio)}/${formatCount(d.total)}` : "\u00a0"}</span>
              <Line n={d.withAudio} total={d.total} label={`${d.name} words with a recording`} color={d.color} />
            </li>
          ))}
        </ul>
        <div className="sprint-line">
          <div>
            <strong>Starter Sprint: First 50 Everyday Greetings</strong> <span>{sprintDone}/{SPRINT_WORDS.length} recorded</span>
            <Line n={sprintDone} total={SPRINT_WORDS.length} label="Starter Sprint greetings with a recording" />
          </div>
          <Link href="/contribute?mode=record" className="btn btn-ink">Record a word →</Link>
        </div>
      </section>

      <div className="broadsheet">
        <div>
          <section aria-labelledby="needs-voice-title">
            <h2 id="needs-voice-title">Voices needed now</h2>
            <div className="tabs" role="group" aria-label="Dialect">
              {[{ id: null, name: "All" }, ...dialects].map(d => (
                <button key={d.name} type="button" aria-pressed={voiceDialect === d.id} onClick={() => setVoiceDialect(d.id)}>{d.name}</button>
              ))}
            </div>
            {apiWords.length > 0 && needsVoice.length === 0 && <p>Every word here has a recording.</p>}
            <ul className="ledger voices-list">
              {needsVoice.map(w => (
                <li key={w.id} className="ledger-row">
                  <DialectSeal dialect={w.dialect} size={28} label={dialects.find(d => d.id === w.dialect)?.name} />
                  <Link prefetch={false} href={`/dictionary?word=${encodeURIComponent(w.id)}`} className="ledger-main">
                    <span className="ledger-title"><span lang="zh">{w.headword.traditional}</span> <span className="romanized">{w.headword.romanized}</span></span>
                    <span className="ledger-note">{w.definitions?.[0]?.english || ''}</span>
                  </Link>
                  <Link prefetch={false} href={`/record/${encodeURIComponent(w.id)}`} className="btn-text-rule" aria-label={`Record ${w.headword.romanized}`}>Record →</Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="activity-title">
            <h2 id="activity-title">Kampung log</h2>
            {activity && activity.length === 0 && members === 0 && <p>No activity yet. Contribute a word or a recording to get things started.</p>}
            <ul className="ledger log">
              {(activity || []).slice(0, 5).map((item, i) => (
                <li key={i} className="ledger-row">
                  <span className="ledger-main"><MemberName entry={{ ...item, linkable: !!item.userId }} /> {item.label}</span>
                  <time dateTime={item.at}>{relativeTime(item.at)}</time>
                </li>
              ))}
              {members > 0 && <li className="ledger-row">{members === 1 ? "1 member has joined" : `${formatCount(members)} members have joined`}</li>}
            </ul>
          </section>
        </div>

        <div>
          <section aria-labelledby="builders-title">
            <h2 id="builders-title">This week&apos;s Builders</h2>
            {builders.length > 0 ? (
              <>
                <ol className="ledger">
                  {builders.map(b => (
                    <li key={b.userId} className="ledger-row">
                      <span className="ledger-num">{b.rank}</span>
                      <span className="ledger-main"><MemberName entry={b} /></span>
                      <span className="ledger-num">{b.score} points</span>
                    </li>
                  ))}
                </ol>
                <p>Week resets Monday.</p>
              </>
            ) : board && <p>Week resets Monday. First recording takes #1.</p>}
            <LastWeek champions={board?.champions} who="builder" />
            <Link href="/community/leaderboard?board=builders" className="btn-text-rule">See the full board →</Link>
          </section>

          <section aria-labelledby="sinseh-title">
            <h2 id="sinseh-title">Looking for a Sin Seh?</h2>
            <p>Find a dialect mentor or a fellow learner.</p>
            <Link href="/community/people?show=sinsehs" className="btn-text-rule">Find a Sin Seh →</Link>
          </section>

          <FoundingContributors data={founders} compact />
        </div>
      </div>
    </>
  );
}
