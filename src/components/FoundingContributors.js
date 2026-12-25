'use client';

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Mic } from "lucide-react";

// "Founding Contributors": the first 10 members with a public recording.
// Shown in place of empty leaderboards until the places fill (CMO
// elder-first copy, section 4). Renders nothing if the list can't load.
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
    <section className="card founders-card" aria-labelledby="founders-title">
      <div className="founders-art">
        <Image src="/images/leaderboard-founding-voices.webp" fill sizes="(max-width: 768px) 88vw, 360px"
          alt="A brass microphone beside an open blank ledger notebook and kopi cup waiting for founding speakers" />
      </div>
      <h2 id="founders-title" className="founders-title">
        {full ? "Our first 10 Founding Contributors" : `Founding Contributors — ${open} of ${places} places open`}
      </h2>
      {full ? (
        <p className="founders-lede">Thank you.</p>
      ) : (
        <>
          <p className="founders-lede">
            The first {places} members with a public recording become Founding Contributors. Your name (or nickname) stays here for good.
          </p>
        </>
      )}

      <ol className="founders-places" aria-label={`${founders.length} of ${places} places taken`}>
        {Array.from({ length: places }, (_, i) => {
          const f = founders[i];
          return (
            <li key={i} className={f ? "founders-place is-taken" : "founders-place"}>
              <span className="founders-dot" aria-hidden>{f ? i + 1 : ""}</span>
              {f ? (
                f.userId ? <Link prefetch={false} href={`/member/${f.userId}`}>{f.name}</Link> : <span>{f.name}</span>
              ) : (
                <span className="sr-only">Open place</span>
              )}
            </li>
          );
        })}
      </ol>

      {!full && (
        <Link href="/contribute?mode=record" className="btn-primary founders-cta">
          <Mic size={16} aria-hidden /> Record a word →
        </Link>
      )}
      {!compact && !full && (
        <p className="founders-small">A place goes to any member with at least one public recording. A recording made through your family link counts if it&apos;s credited to your name. One place per person.</p>
      )}
      {compact && <Link href="/community/leaderboard?board=builders&period=all" className="builder-points-link">See all-time contributors</Link>}
      <p className="founders-small">You can change or remove your name any time from your profile.</p>
    </section>
  );
}
