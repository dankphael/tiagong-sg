'use client';

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";
import AvatarDot from "@/components/community/AvatarDot";
import { Crown, Mic } from "lucide-react";
import FoundingContributors, { useFounders } from "@/components/FoundingContributors";

const DIALECT_BY_ID = Object.fromEntries(dialects.map(d => [d.id, d]));

// A member who shows a nickname or no name isn't linked to their page.
function MaybeLink({ entry, children, ...props }) {
  if (entry.linkable === false) return <div {...props}>{children}</div>;
  return <Link prefetch={false} href={`/member/${entry.userId}`} {...props}>{children}</Link>;
}

function LeaderboardRow({ entry, highlight }) {
  return (
    <MaybeLink entry={entry} style={{ textDecoration: 'none', color: 'inherit' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: "var(--radius-sharp)",
        background: highlight ? 'var(--color-surface-warm)' : 'transparent',
      }}>
        <div style={{ width: 24, textAlign: 'center', fontWeight: 700, fontSize: "0.875rem", color: entry.rank <= 3 ? '#7A5718' : 'var(--color-text-muted)' }}>
          {entry.rank}
        </div>
        <AvatarDot gender={entry.gender} role={entry.role} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "0.875rem", fontWeight: 600, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {entry.name}{entry.verified && <span style={{ color: '#7A5718', marginLeft: 4 }}>✓</span>}
          </div>
        </div>
        <div style={{ fontSize: "0.875rem", fontWeight: 700, color: 'var(--color-primary)' }}>{entry.score}</div>
      </div>
    </MaybeLink>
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

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      {/* Until the first 10 places fill, Founding Contributors leads the
          page; when full it stays as a thank-you above the real board. */}
      <div style={{ marginBottom: 20 }}><FoundingContributors data={founders} /></div>
      <p style={{ textAlign: 'center', fontSize: "1rem", lineHeight: 1.6, color: 'var(--color-text-secondary)', margin: '0 0 4px' }}>
        <strong>Learners</strong> earn points from lessons and games. <strong>Builders</strong> earn points for every word, recording and example they add, and more once the community confirms it. Both boards reset at midnight every Monday, Singapore time.
      </p>
      <p style={{ textAlign: 'center', margin: '0 0 16px' }}>
        <Link href="/contribute" className="builder-points-link">How to earn Builder points</Link>
      </p>
      <div className="card leaderboard-card" style={{ padding: 24 }}>
        <div className="board-head">
        <div className="tabs">
          <button onClick={() => setBoard('learners')} aria-pressed={board === 'learners'} className={board === 'learners' ? 'active' : ''}>Learners</button>
          <button onClick={() => setBoard('builders')} aria-pressed={board === 'builders'} className={board === 'builders' ? 'active' : ''}>Builders</button>
        </div>
        <button type="button" className="btn-ghost" aria-pressed={period === 'all'} onClick={() => setPeriod(p => (p === 'all' ? 'week' : 'all'))}>
          {period === 'all' ? "Show this week" : "Show all time"}
        </button>
        </div>

        <div className="pill-row pill-row--board" role="group" aria-label="Dialect">
          <button onClick={() => setDialectFilter(null)} aria-pressed={!dialectFilter} className="tab-btn"
            style={{ minWidth: 48, padding: '6px 12px', borderRadius: "var(--radius-sharp)", fontSize: "0.875rem", fontWeight: 600, border: `2px solid ${!dialectFilter ? 'var(--color-primary)' : 'var(--color-border)'}`, background: !dialectFilter ? 'var(--color-primary)' : 'var(--color-surface)', color: !dialectFilter ? 'white' : 'var(--color-text)' }}>
            All
          </button>
          {dialects.map(d => (
            <button key={d.id} onClick={() => setDialectFilter(d.name)} aria-pressed={dialectFilter === d.name} className="tab-btn"
              style={{ padding: '6px 12px', borderRadius: "var(--radius-sharp)", fontSize: "0.875rem", fontWeight: 600, border: `2px solid ${dialectFilter === d.name ? d.color : 'var(--color-border)'}`, background: dialectFilter === d.name ? d.color : 'var(--color-surface)', color: dialectFilter === d.name ? 'white' : 'var(--color-text)' }}>
              <DialectSeal dialect={d} size={20} /> {d.name}
            </button>
          ))}
        </div>

        {lbLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[0, 1, 2, 3].map(i => <div key={i} className="shimmer" style={{ height: 44, borderRadius: "var(--radius-sharp)", background: '#EBE1CF' }} />)}
          </div>
        ) : lbError ? (
          <div style={{ textAlign: 'center', padding: '32px 12px', color: 'var(--color-text-muted)', fontSize: "0.875rem" }}>
            Couldn&apos;t load the leaderboard right now — check back soon.
          </div>
        ) : (
          <>
            {period === 'week' && board === 'builders' && leaderboard?.voices?.length > 0 && (
              <div className="voices-panel">
                <div className="voices-title"><Mic size={13} aria-hidden /> Last week&apos;s voices</div>
                <ul>
                  {leaderboard.voices.map(v => {
                    const d = DIALECT_BY_ID[v.dialect];
                    return (
                      <li key={v.dialect}>
                        <DialectSeal dialect={d || v.dialect} size={28} />
                        <span>
                          <span className="voices-role">Voice of {d?.name || v.dialect}</span>
                          <MaybeLink entry={v}>{v.name}</MaybeLink>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {period === 'week' && leaderboard?.champions?.length > 0 && (
              <div style={{ background: 'linear-gradient(135deg, #FEF3E2, #FEF9E7)', border: '1px solid #D4860B30', borderRadius: "var(--radius-sharp)", padding: '12px 14px', marginBottom: 16 }}>
                <div style={{ fontSize: "0.875rem", fontWeight: 700, color: '#8B6020', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Crown size={13} />{" "}Last week&apos;s champions
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {leaderboard.champions.map(c => (
                    <MaybeLink key={c.userId} entry={c} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6, color: '#1B1511', fontSize: "0.875rem", fontWeight: 600 }}>
                      <AvatarDot gender={c.gender} role={c.role} size={22} /> {c.name}
                    </MaybeLink>
                  ))}
                </div>
              </div>
            )}

            {(!leaderboard?.top || leaderboard.top.length === 0) ? (
              <div style={{ textAlign: 'center', padding: '16px 12px', color: 'var(--color-text-secondary)', fontSize: "1rem" }}>
                <p style={{ margin: '0 0 14px' }}>No one on this board yet{period === 'week' ? ' this week' : ''}{dialectFilter ? ` in ${dialectFilter}` : ''}.</p>
                {board === 'learners'
                  ? <Link href="/learn" className="btn-primary" style={{ textDecoration: 'none' }}>Start a 2-minute lesson →</Link>
                  : <Link href="/contribute" className="btn-primary" style={{ textDecoration: 'none' }}>Record your first word →</Link>}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {leaderboard.top.map(entry => (
                  <LeaderboardRow key={entry.userId} entry={entry} highlight={currentUser?.id === entry.userId} />
                ))}
              </div>
            )}

            {leaderboard?.me && !leaderboard.top.some(e => e.userId === leaderboard.me.userId) && (
              <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--color-border)' }}>
                <LeaderboardRow entry={leaderboard.me} highlight />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
