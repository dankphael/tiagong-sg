'use client';

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { getLevel } from "@/data/xpSystem";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";
import { computeBadges } from "@/lib/badges";
import ContribRank from "@/components/ContribRank";
import Badge from "@/components/Badge";
import { ReportButton, BlockButton } from "@/components/SafetyActions";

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

  const name = profile ? [profile.firstName, profile.lastName].filter(Boolean).join(" ") : "";
  useEffect(() => { if (name) document.title = `${name} — tiagongSG`; }, [name]);

  if (loading) {
    return (
      <div className="dossier">
        <h1 className="sr-only">Member</h1>
        <div className="shimmer" style={{ height: 160, borderRadius: "var(--radius-sharp)", background: '#EBE1CF', marginBottom: 20 }} />
        <div className="shimmer" style={{ height: 80, borderRadius: "var(--radius-sharp)", background: '#EBE1CF' }} />
      </div>
    );
  }

  if (profile?.signInToSee) {
    return (
      <div className="dossier">
        <h1>Sign in to see this member</h1>
        {/* The header has the Sign in button, and it comes back here after. */}
        <p>Member pages at this kind of address are for signed-in members. Use the button at the top of the page, and you&apos;ll come straight back here.</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="dossier">
        <h1>Member not found</h1>
        <p>This profile doesn&apos;t exist or is no longer available.</p>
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

  const seal = memberDialects[0] || dialects.find(d => d.name === profile.languageInterest);

  return (
    <div className="dossier">
      <nav aria-label="Breadcrumb" className="dossier-crumbs">
        <Link href="/community">Community</Link> <span aria-hidden="true">›</span> <Link href="/community/people">People</Link>
      </nav>
      <header className="dossier-head">
        {seal
          ? <DialectSeal dialect={seal} size={64} />
          : <span className="dossier-initial" aria-hidden="true">{(profile.firstName || "?")[0]}</span>}
        <div>
          <h1>{name}{profile.verified && <span className="stamp stamp--jade"> Verified</span>}</h1>
          <p>
            {[
              profile.languageInterest && `Learning ${profile.languageInterest}`,
              ...memberDialects.map(d => `${d.name} custodian`),
              memberSince && `Member since ${memberSince}`,
            ].filter(Boolean).join(" · ")}
          </p>
          <ContribRank xp={profile.contribXp} />
        </div>
      </header>

      {profile.heritageStory && (
        <section><h2>My dialect journey</h2><p className="dossier-story">{profile.heritageStory}</p></section>
      )}
      {profile.bio && <section><h2>About</h2><p>{profile.bio}</p></section>}

      <section>
        <h2>Learning</h2>
        <p><strong>{level.name}</strong>{" "}· <span className="ledger-num">{profile.xp}</span> points{profile.streak > 0 && ` · ${profile.streak} day streak`}</p>
      </section>

      {totalContributions > 0 && (
        <section>
          <h2>Contributing</h2>
          <dl className="dossier-counts">
            {contribEntries.map(([type, n]) => <div key={type}><dd>{n}</dd><dt>{CONTRIB_LABELS[type] || type}</dt></div>)}
          </dl>
        </section>
      )}

      {badges.length > 0 && (
        <section><h2>Badges</h2><div className="badge-row">{badges.map(b => <Badge key={b.id} badge={b} />)}</div></section>
      )}

      {/* The header has the Sign in button, so no second one here. */}
      {profile.signInForMore && <p className="dossier-note">Signed-in members can read more about each other here.</p>}

      <footer className="dossier-foot">
        {isOwn ? <Link href="/profile" className="btn-text-rule">Edit your story →</Link> : <>
          <ReportButton targetType="user" targetId={profile.id} what={profile.firstName || 'this member'} />
          <BlockButton userId={profile.id} name={profile.firstName} />
        </>}
      </footer>
    </div>
  );
}
