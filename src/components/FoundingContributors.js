'use client';

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

// "Founding Contributors": the first 10 members with a public recording.
// Shown beside the boards until the places fill (CMO elder-first copy,
// section 4). Renders nothing if the list can't load.
export function useFounders() {
  const [data, setData] = useState(null);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/community/founders")
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (!cancelled) setData(d && Array.isArray(d.founders) ? d : false); })
      .catch(() => { if (!cancelled) setData(false); });
    return () => { cancelled = true; };
  }, []);
  return data; // null while loading, false on error
}

export default function FoundingContributors({ data, compact = false }) {
  if (!data) return null;
  const places = data.places || 10;
  const founders = data.founders.slice(0, places);
  const open = places - founders.length;
  const full = open <= 0;

  return (
    <section className={`founders${compact ? " founders--compact" : ""}`} aria-labelledby="founders-title">
      <div className="founders-art">
        <Image src="/images/leaderboard-founding-voices.webp" fill sizes="(max-width: 767px) 100vw, 480px"
          alt="A brass microphone beside an open blank ledger notebook and kopi cup waiting for founding speakers" />
      </div>
      <div>
        <h2 id="founders-title">{full ? "Our first 10 Founding Contributors" : "Founding Contributors"}</h2>
        {full ? <p>Thank you.</p> : (
          <p>
            <strong>{open} of {places} places open.</strong> The first {places} members with a public recording become Founding Contributors. Your name (or nickname) stays here for good.
          </p>
        )}
        {founders.length > 0 && (
          <ol className="founders-names">
            {founders.map((f, i) => <li key={i}>{f.userId ? <Link prefetch={false} href={`/member/${f.userId}`}>{f.name}</Link> : f.name}</li>)}
          </ol>
        )}
        {!compact && !full && (
          <p>A place goes to any member with at least one public recording. A recording made through your family link counts if it&apos;s credited to your name. One place per person. You can change or remove your name any time from your profile.</p>
        )}
        {compact
          ? <Link href="/community/leaderboard?board=builders&period=all" className="btn-text-rule">See all-time contributors</Link>
          : !full && <Link href="/contribute?mode=record" className="btn btn-rule">Record a word →</Link>}
      </div>
    </section>
  );
}
