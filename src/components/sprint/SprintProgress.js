'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { dialects } from "@/data/staticData";

// The 100-word sprint progress bar(s), one per dialect in the CLO's list
// (dialect-neutral: whichever dialects the list has). Server: api/sprint.
export function ProgressBar({ recorded, waiting, total, label }) {
  const pct = n => `${total ? Math.round((n / total) * 100) : 0}%`;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9375rem", color: "#1B1511", marginBottom: 6, gap: 8 }}>
        <strong>{label}</strong>
        <span><strong>{recorded}</strong> of {total} recorded{waiting ? ` · ${waiting} waiting for a check` : ""}</span>
      </div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={recorded} aria-label={`${label}: ${recorded} of ${total} recorded`}
        style={{ height: 14, borderRadius: "var(--radius-sharp)", background: "#EBE1CF", overflow: "hidden", display: "flex" }}>
        <div style={{ width: pct(recorded), background: "#2F6B5A" }} />
        <div style={{ width: pct(waiting), background: "#D4A84B" }} />
      </div>
    </div>
  );
}

// On /sprint itself (pageTitle) its title is the page heading, there from the start.
export default function SprintProgress({ pageTitle }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let live = true;
    fetch("/api/sprint").then(r => (r.ok ? r.json() : null)).then(d => { if (live) setData(d); }).catch(() => {});
    return () => { live = false; };
  }, []);
  const Title = pageTitle ? "h1" : "h2";
  if (!data?.dialects?.length) return pageTitle ? <h1 style={{ fontSize: "1.25rem", color: "#1B1511", margin: 0 }}>{pageTitle}</h1> : null;
  const name = id => { const d = dialects.find(x => x.id === id); return d ? `${d.chinese} ${d.name}` : id; };
  return (
    <section className="card" style={{ padding: 20, margin: "16px 0" }} aria-labelledby="sprint-title">
      <Title id="sprint-title" style={{ fontSize: "1.25rem", color: "#1B1511", margin: "0 0 4px" }}>{data.title}</Title>
      <p style={{ fontSize: "0.9375rem", color: "#5E4F3E", margin: "0 0 14px", lineHeight: 1.55 }}>
        Everyday words an older speaker would say at once. Help us record real voices for every one.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {data.dialects.map(d => (
          <Link key={d.dialect} href={`/sprint/${d.dialect}`} style={{ textDecoration: "none", color: "inherit", display: "block", minHeight: 44 }}>
            <ProgressBar label={name(d.dialect)} recorded={d.recorded} waiting={d.waiting} total={d.total} />
          </Link>
        ))}
      </div>
    </section>
  );
}
