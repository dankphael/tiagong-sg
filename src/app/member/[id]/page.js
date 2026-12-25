'use client';

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { getAvatar } from "@/lib/avatar";
import { getLevel } from "@/data/xpSystem";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";
import { computeBadges } from "@/lib/badges";
import ContribRank from "@/components/ContribRank";
import Badge from "@/components/Badge";
import { ReportButton, BlockButton } from "@/components/SafetyActions";
import { Flame, PenLine, Calendar } from "lucide-react";

const CONTRIB_LABELS = {
  new_word: 'words added',
  usage_example: 'examples added',
  pronunciation_audio: 'recordings made',
  correction: 'corrections',
  interpretation: 'interpretations added',
};

export default function MemberPage() {
  const params = useParams();
  const { currentUser, ready } = useApp();
  // The server sends more to signed-in members, so a profile only counts for
  // the member and session it was loaded for: signing out drops it at once.
  const key = `${params.id}|${currentUser?.id || ''}`;
  const [result, setResult] = useState({ key: null, profile: null });
  const loading = result.key !== key;
  const profile = loading ? null : result.profile;

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const token = localStorage.getItem('auth_token');
    fetch(`/api/users/${params.id}/public`, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
      .then(r => (r.ok || r.status === 401 ? r.json() : null))
      .catch(() => null)
      .then(data => {
        if (cancelled) return;
        // An old link with a number in it: show the private address instead.
        if (data?.code && data.code !== params.id) window.history.replaceState(null, '', `/member/${data.code}`);
        setResult({ key, profile: data });
      });
    return () => { cancelled = true; };
  }, [params.id, key, ready]);

  if (loading) {
    return (
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '48px 24px' }}>
        <h1 className="sr-only">Member</h1>
        <div className="shimmer" style={{ height: 160, borderRadius: "var(--radius-sharp)", background: '#EBE1CF', marginBottom: 20 }} />
        <div className="shimmer" style={{ height: 80, borderRadius: "var(--radius-sharp)", background: '#EBE1CF' }} />
      </div>
    );
  }

  if (profile?.signInToSee) {
    return (
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '64px 24px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: "1.75rem", color: 'var(--color-text)', marginBottom: 8 }}>Sign in to see this member</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: "1rem", marginBottom: 20 }}>Member pages at this kind of address are for signed-in members.</p>
        <Link href={`/signin?next=${encodeURIComponent(`/member/${params.id}`)}`} className="btn-primary btn-lg" style={{ textDecoration: 'none' }}>Sign in</Link>
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '64px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>🫥</div>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: "1.5rem", color: 'var(--color-text)', marginBottom: 8 }}>Member not found</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: "0.875rem" }}>This profile doesn&apos;t exist or is no longer available.</p>
      </div>
    );
  }

  const isOwn = !!currentUser && currentUser.id === profile.id;
  const level = getLevel(profile.xp);
  const badges = computeBadges(profile.contributions, { xp: profile.xp, streak: profile.streak, isCustodian: (profile.custodianDialects || []).length > 0, role: profile.role });
  const memberDialects = (profile.custodianDialects || []).map(id => dialects.find(d => d.id === id)).filter(Boolean);
  const contribEntries = Object.entries(profile.contributions || {}).filter(([, n]) => n > 0);
  const totalContributions = contribEntries.reduce((sum, [, n]) => sum + n, 0);
  const memberSince = profile.memberSince ? new Date(profile.memberSince).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : null;

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '32px 20px' }}>
      <div className="card" style={{ padding: 32, marginBottom: 20, textAlign: 'center' }}>
        <div style={{ fontSize: "3.5rem", marginBottom: 10 }}>{getAvatar(profile.gender, profile.role)}</div>
        <h1 style={{ margin: 0, fontWeight: 600, fontFamily: 'var(--font-serif)', fontSize: "1.625rem", color: 'var(--color-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
          {profile.firstName} {profile.lastName}
          {profile.verified && <span style={{ color: '#7A5718', fontSize: "1.125rem" }} title="Verified">✓</span>}
        </h1>
        {profile.languageInterest && (
          <div style={{ fontSize: "0.875rem", color: 'var(--color-text-muted)', marginTop: 4 }}>Learning {profile.languageInterest}</div>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 12 }}>
          <ContribRank xp={profile.contribXp} />
          {memberDialects.map(d => (
            <span key={d.id} className="chip" style={{ background: `${d.color}15`, color: d.color, border: `1px solid ${d.color}40` }}>
              <DialectSeal dialect={d} size={20} /> {d.name} custodian
            </span>
          ))}
        </div>
        {memberSince && (
          <div style={{ fontSize: "0.875rem", color: 'var(--color-text-faint)', marginTop: 14, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Calendar size={12} /> Member since {memberSince}
          </div>
        )}
        {!isOwn && (
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', marginTop: 8 }}>
            <ReportButton targetType="user" targetId={profile.id} what={profile.firstName || 'this member'} />
            <BlockButton userId={profile.id} name={profile.firstName} />
          </div>
        )}
        {isOwn && (
          <div style={{ marginTop: 12 }}>
            <Link href="/profile" style={{ fontSize: "0.875rem", color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>Edit your story →</Link>
          </div>
        )}
      </div>

      {profile.signInForMore && (
        <div className="card" style={{ padding: 24, marginBottom: 20, textAlign: 'center' }}>
          <p style={{ fontSize: "0.9375rem", color: 'var(--color-text)', margin: '0 0 14px' }}>Members can read more about each other here.</p>
          <Link href={`/signin?next=${encodeURIComponent(`/member/${profile.code}`)}`} className="btn-primary" style={{ textDecoration: 'none' }}>Sign in to see more</Link>
        </div>
      )}

      {profile.heritageStory && (
        <div className="card" style={{ padding: 24, marginBottom: 20 }}>
          <div style={{ fontSize: "0.875rem", fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>My Dialect Journey</div>
          <p style={{ fontSize: "0.9375rem", color: 'var(--color-text)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{profile.heritageStory}</p>
        </div>
      )}

      {profile.bio && (
        <div className="card" style={{ padding: 24, marginBottom: 20 }}>
          <p style={{ fontSize: "0.875rem", color: 'var(--color-text-muted)', lineHeight: 1.6 }}>{profile.bio}</p>
        </div>
      )}

      {badges.length > 0 && (
        <div className="card" style={{ padding: 24, marginBottom: 20 }}>
          <div style={{ fontSize: "0.875rem", fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Badges</div>
          <div className="badge-row">
            {badges.map(b => <Badge key={b.id} badge={b} />)}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: "0.875rem", fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Learning</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: "1.25rem" }}>{level.icon}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.875rem", color: 'var(--color-text)' }}>{level.name}</div>
              <div style={{ fontSize: "0.875rem", color: 'var(--color-text-muted)' }}>{profile.xp} points</div>
            </div>
          </div>
          {profile.streak > 0 && (
            <div style={{ fontSize: "0.875rem", color: '#7A5718', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
              <Flame size={14} /> {profile.streak} day streak
            </div>
          )}
        </div>

        {totalContributions > 0 && <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: "0.875rem", fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Contributing</div>
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <PenLine size={16} color="#A3271F" />
                <div style={{ fontWeight: 700, fontSize: "0.875rem", color: 'var(--color-text)' }}>{totalContributions} published</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {contribEntries.map(([type, n]) => (
                  <div key={type} style={{ fontSize: "0.875rem", color: 'var(--color-text-muted)' }}>{n} {CONTRIB_LABELS[type] || type}</div>
                ))}
              </div>
            </>
        </div>}
      </div>
    </div>
  );
}
