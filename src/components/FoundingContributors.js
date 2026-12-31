'use client';

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

// All-Time Top Contributors (ranked by total public contributions).
// Renders nothing if the list can't load.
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
  const top = data.founders.slice(0, places);

  return (
    <section className={`founders${compact ? " founders--compact" : ""}`} aria-labelledby="founders-title">
      <div className="founders-art">
        <Image src="/images/leaderboard-founding-voices.webp" fill sizes="(max-width: 767px) 100vw, 480px"
          alt="A brass microphone beside an open ledger notebook and kopi cup celebrating top contributors" />
      </div>
      <div>
        <h2 id="founders-title">All-Time Top Contributors</h2>
        <p>
          The members who have shared the most public recordings, words, examples, and corrections on tiagongSG.
        </p>
        {top.length > 0 ? (
          <ol className="founders-names">
            {top.map((f, i) => (
              <li key={i}>
                {f.userId ? <Link prefetch={false} href={`/member/${f.userId}`}>{f.name}</Link> : f.name}
                {typeof f.count === "number" && <span style={{ color: "var(--ink-3)", fontWeight: 400 }}> ({f.count})</span>}
              </li>
            ))}
          </ol>
        ) : (
          <p>Be the first to contribute a recording or word.</p>
        )}
        {!compact && (
          <p>Every public recording, new word, usage example, and correction counts toward your all-time total. You can change or hide your public name any time in your profile.</p>
        )}
        {compact
          ? <Link href="/community/leaderboard?board=builders&period=all" className="btn-text-rule">See full all-time leaderboard</Link>
          : <Link href="/contribute?mode=record" className="btn btn-rule">Contribute a word →</Link>}
      </div>
    </section>
  );
}
