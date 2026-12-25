'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import { getContribRank, getNextContribRank } from "@/data/contribRules";

// The member's contributor rank on their own profile, with a way into the
// Contribute page. Loads its numbers from /api/contributions/stats.
export default function ContributorCard({ userId }) {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!userId || !token) return;
    let cancelled = false;
    fetch("/api/contributions/stats", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => (r.ok ? r.json() : null))
      .then(data => { if (!cancelled) setStats(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [userId]);

  const xp = stats?.lifetimeXp || 0;
  const rank = getContribRank(xp);
  const next = getNextContribRank(xp);
  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ fontSize: "0.875rem", letterSpacing: 2, color: "#A3271F", textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>Contributor</div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
        {rank && <span lang="zh" style={{ fontFamily: "var(--font-chinese-display)", fontSize: "1.625rem", color: "var(--color-primary)", lineHeight: 1 }}>{rank.chinese}</span>}
        <div>
          <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--color-text)" }}>{rank ? rank.name : "Not ranked yet"}</div>
          <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
            {stats ? <>{xp} Builder points{next ? ` · ${next.minXp - xp} to ${next.name}` : ""} · {stats.weekXp} this week</> : " "}
          </div>
        </div>
      </div>
      <Link href="/contribute" className="btn-primary" style={{ display: "block", textAlign: "center", textDecoration: "none", marginTop: 12 }}>
        {rank ? "Keep contributing" : "Make your first contribution"}
      </Link>
    </div>
  );
}
