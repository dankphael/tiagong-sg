'use client';

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";
import LastWeek, { MemberName } from "@/components/community/LastWeek";
import FoundingContributors, { useFounders } from "@/components/FoundingContributors";

const DIALECT_BY_ID = Object.fromEntries(dialects.map(d => [d.id, d]));

function Row({ entry, me }) {
  const d = DIALECT_BY_ID[entry.dialect];
  return (
    <tr className={me ? "is-me" : undefined}>
      <td>{entry.rank}</td>
      <th scope="row"><MemberName entry={entry} />{entry.verified && <span title="Verified Sin Seh"> ✓</span>}{me && <span className="board-you"> You</span>}</th>
      <td>{d ? <span className="board-dialect"><DialectSeal dialect={d} size={24} /> <span>{d.name}</span></span> : null}</td>
      <td>{entry.score}</td>
    </tr>
  );
}

export default function LeaderboardPage({ searchParams }) {
  const asked = use(searchParams);
  const { currentUser, ready } = useApp();
  const founders = useFounders();
  const [board, setBoard] = useState(asked?.board === 'builders' ? 'builders' : 'learners');
  // /community links here with ?period=all for everyone who has ever built.
  const [period, setPeriod] = useState(asked?.period === 'all' ? 'all' : 'week');
  const [dialectFilter, setDialectFilter] = useState(null);
  // The board is "loading" until a response for the current board and
  // dialect arrives, derived from the key rather than set in the effect.
  // Signing in or out also changes what the server sends.
  const key = `${board}|${period}|${dialectFilter || ''}|${currentUser?.id || ''}`;
  const [result, setResult] = useState({ key: null, data: null, error: false });
  const lbLoading = result.key !== key;
  const lbError = !lbLoading && result.error;
  const leaderboard = lbLoading ? null : result.data;

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const token = localStorage.getItem('auth_token');
    const params = new URLSearchParams({ board });
    if (period === 'all') params.set('period', 'all');
    if (dialectFilter) params.set('dialect', dialectFilter);
    fetch(`/api/community/leaderboard?${params}`, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => { if (!cancelled) setResult({ key, data, error: false }); })
      .catch(() => { if (!cancelled) setResult({ key, data: null, error: true }); });
    return () => { cancelled = true; };
  }, [board, period, dialectFilter, key, ready]);

  const top = leaderboard?.top || [];
  const me = leaderboard?.me && !top.some(e => e.userId === leaderboard.me.userId) ? leaderboard.me : null;

  return (
    <div className="board">
      <section aria-label={board === 'builders' ? "Builders" : "Learners"}>
        <div className="board-head">
          <div className="tabs" role="group" aria-label="Board">
            <button type="button" onClick={() => setBoard('learners')} aria-pressed={board === 'learners'}>Learners</button>
            <button type="button" onClick={() => setBoard('builders')} aria-pressed={board === 'builders'}>Builders</button>
          </div>
          <button type="button" className="btn-text-rule" onClick={() => setPeriod(p => (p === 'all' ? 'week' : 'all'))}>
            {period === 'all' ? "Show this week" : "Show all time"}
          </button>
        </div>
        <p>
          {board === 'learners' ? "Learners earn points from lessons and games."
            : "Builders earn points for every word, recording and example they add, and more once the community confirms it."}
          {period === 'week' ? " The board resets at midnight every Monday, Singapore time." : " This is everyone's total so far."}
        </p>

        <div className="dialect-strip" role="group" aria-label="Dialect">
          {[{ id: null, name: "All" }, ...dialects].map(d => {
            const value = d.id ? d.name : null;
            return <button key={d.name} type="button" className="filter-chip" onClick={() => setDialectFilter(value)} aria-pressed={dialectFilter === value}>{d.name}</button>;
          })}
        </div>

        {lbLoading ? <p role="status" className="board-wait">Loading the board…</p>
          : lbError ? <p role="status" className="board-wait">Couldn&apos;t load the leaderboard right now. Check back soon.</p>
          : (
            <>
              {top.length === 0 ? (
                <div className="board-empty">
                  <p>No one on this board yet{period === 'week' ? ' this week' : ''}{dialectFilter ? ` in ${dialectFilter}` : ''}.</p>
                  {board === 'learners'
                    ? <Link href="/learn" className="btn btn-ink">Start a 2-minute lesson →</Link>
                    : <Link href="/contribute?mode=record" className="btn btn-ink">Record your first word →</Link>}
                </div>
              ) : (
                <table className="board-table">
                  <thead><tr><th scope="col">Rank</th><th scope="col">Member</th><th scope="col">Dialect</th><th scope="col">Points</th></tr></thead>
                  <tbody>
                    {top.map(entry => <Row key={entry.userId} entry={entry} me={!!currentUser && [currentUser.id, leaderboard.me?.userId].includes(entry.userId)} />)}
                    {me && <Row entry={me} me />}
                  </tbody>
                </table>
              )}
              {period === 'week' && <LastWeek champions={leaderboard?.champions} who={board === 'builders' ? "builder" : "learner"} />}
              {period === 'week' && board === 'builders' && leaderboard?.voices?.length > 0 && (
                <div className="board-voices">
                  <h2>Last week&apos;s voices</h2>
                  <ul className="ledger">
                    {leaderboard.voices.map(v => (
                      <li key={v.dialect} className="ledger-row">
                        <DialectSeal dialect={v.dialect} size={28} />
                        <span className="ledger-main">Voice of {DIALECT_BY_ID[v.dialect]?.name || v.dialect}</span>
                        <MemberName entry={v} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        <Link href="/contribute" className="btn-text-rule">How to earn Builder points</Link>
      </section>

      <FoundingContributors data={founders} />
    </div>
  );
}
