'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";
import AvatarDot from "@/components/community/AvatarDot";
import { Crown, Mic } from "lucide-react";

const DIALECT_BY_ID = Object.fromEntries(dialects.map(d => [d.id, d]));

function LeaderboardRow({ entry, highlight }) {
  return (
    <Link href={`/member/${entry.userId}`} style={{ textDecoration: 'none', color: 'inherit' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 10,
        background: highlight ? 'var(--color-surface-warm)' : 'transparent',
      }}>
        <div style={{ width: 24, textAlign: 'center', fontWeight: 700, fontSize: 14, color: entry.rank <= 3 ? '#7A5718' : 'var(--color-text-muted)' }}>
          {entry.rank}
        </div>
        <AvatarDot gender={entry.gender} role={entry.role} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {entry.name}{entry.verified && <span style={{ color: '#7A5718', marginLeft: 4 }}>✓</span>}
          </div>
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)' }}>{entry.score}</div>
      </div>
    </Link>
  );
}

export default function LeaderboardPage() {
  const { currentUser, ready } = useApp();
  const [board, setBoard] = useState('learners');
  const [dialectFilter, setDialectFilter] = useState(null);
  // The board is "loading" until a response for the current board and
  // dialect arrives, derived from the key rather than set in the effect.
  // Signing in or out also changes what the server sends.
  const key = `${board}|${dialectFilter || ''}|${currentUser?.id || ''}`;
  const [result, setResult] = useState({ key: null, data: null, error: false });
  const lbLoading = result.key !== key;
  const lbError = !lbLoading && result.error;
  const leaderboard = lbLoading ? null : result.data;

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const token = localStorage.getItem('auth_token');
    const params = new URLSearchParams({ board });
    if (dialectFilter) params.set('dialect', dialectFilter);
    fetch(`/api/community/leaderboard?${params}`, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => { if (!cancelled) setResult({ key, data, error: false }); })
      .catch(() => { if (!cancelled) setResult({ key, data: null, error: true }); });
    return () => { cancelled = true; };
  }, [board, dialectFilter, key, ready]);

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--color-text-muted)', margin: '0 0 20px' }}>
        <strong>Learners</strong> earn points from lessons and games. <strong>Builders</strong> earn points for every word, recording and example they add, and more once the community confirms it. Both boards reset at midnight every Monday, Singapore time. <Link href="/contribute">How to earn Builder points</Link>
      </p>
      <div className="card leaderboard-card" style={{ padding: 24 }}>
        <div className="pill-toggle" style={{ marginBottom: 16 }}>
          <button onClick={() => setBoard('learners')} aria-pressed={board === 'learners'} className={board === 'learners' ? 'active' : ''}>Learners</button>
          <button onClick={() => setBoard('builders')} aria-pressed={board === 'builders'} className={board === 'builders' ? 'active' : ''}>Builders</button>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 18 }}>
          <button onClick={() => setDialectFilter(null)} aria-pressed={!dialectFilter} className="tab-btn"
            style={{ padding: '6px 12px', borderRadius: 'var(--radius-pill)', fontSize: 13, fontWeight: 600, border: `2px solid ${!dialectFilter ? 'var(--color-primary)' : 'var(--color-border)'}`, background: !dialectFilter ? 'var(--color-primary)' : 'var(--color-surface)', color: !dialectFilter ? 'white' : 'var(--color-text)' }}>
            All
          </button>
          {dialects.map(d => (
            <button key={d.id} onClick={() => setDialectFilter(d.name)} aria-pressed={dialectFilter === d.name} className="tab-btn"
              style={{ padding: '6px 12px', borderRadius: 'var(--radius-pill)', fontSize: 13, fontWeight: 600, border: `2px solid ${dialectFilter === d.name ? d.color : 'var(--color-border)'}`, background: dialectFilter === d.name ? d.color : 'var(--color-surface)', color: dialectFilter === d.name ? 'white' : 'var(--color-text)' }}>
              <DialectSeal dialect={d} size={20} /> {d.name}
            </button>
          ))}
        </div>

        {lbLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[0, 1, 2, 3].map(i => <div key={i} className="shimmer" style={{ height: 44, borderRadius: 10, background: '#EBE1CF' }} />)}
          </div>
        ) : lbError ? (
          <div style={{ textAlign: 'center', padding: '32px 12px', color: 'var(--color-text-muted)', fontSize: 14 }}>
            Couldn&apos;t load the leaderboard right now — check back soon.
          </div>
        ) : (
          <>
            {board === 'builders' && leaderboard?.voices?.length > 0 && (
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
                          <Link href={`/member/${v.userId}`}>{v.name}</Link>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {leaderboard?.champions?.length > 0 && (
              <div style={{ background: 'linear-gradient(135deg, #FEF3E2, #FEF9E7)', border: '1px solid #D4860B30', borderRadius: 12, padding: '12px 14px', marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#8B6020', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Crown size={13} /> Last week&apos;s champions
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {leaderboard.champions.map(c => (
                    <Link key={c.userId} href={`/member/${c.userId}`} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6, color: '#1B1511', fontSize: 14, fontWeight: 600 }}>
                      <AvatarDot gender={c.gender} role={c.role} size={22} /> {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {(!leaderboard?.top || leaderboard.top.length === 0) ? (
              <div style={{ textAlign: 'center', padding: '32px 12px', color: 'var(--color-text-muted)', fontSize: 14 }}>
                Nobody&apos;s scored yet this week{dialectFilter ? ` in ${dialectFilter}` : ''} — be the first!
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
