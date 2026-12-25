'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { guestRecordingOn } from "@/lib/guestRecording";
import { ProgressBar } from "@/components/sprint/SprintProgress";

// The sprint word list for one dialect: progress bar, then the words by
// category. Each word opens /record/<dialect>/<id>. "Not sure yet" marks
// words the CLO couldn't confirm: those most need a speaker.
const STATE = {
  recorded: { label: "Recorded", color: "#2F6B5A", bg: "#EAFAF1" },
  waiting: { label: "Waiting for a check", color: "#7A5718", bg: "#FEF9E7" },
  needed: { label: "Needs a voice", color: "#A3271F", bg: "#FDEDEC" },
};

export default function SprintList({ dialect, title, categories }) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const { currentUser, ready } = useApp();

  useEffect(() => {
    let live = true;
    fetch(`/api/sprint?dialect=${encodeURIComponent(dialect.id)}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => { if (live) setData(d); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [dialect.id]);

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 20px 56px" }}>
      <Link href="/sprint" style={{ color: "#A3271F", fontWeight: 600, display: "inline-flex", alignItems: "center", minHeight: 44 }}>← All dialects</Link>
      <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "1.75rem", color: "#1B1511", margin: "4px 0 6px" }}>{title}</h1>
      <p style={{ fontSize: "1rem", color: "#5E4F3E", margin: "0 0 16px", lineHeight: 1.55 }}>
        <span style={{ fontFamily: "var(--font-chinese)" }}>{dialect.chinese}</span> {dialect.name}. Tap a word to say it your way, or to hear recordings already there.{" "}
        {guestRecordingOn()
          ? "No account needed. Recordings made without an account are checked before anyone else hears them."
          : ready && !currentUser && <><span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)" }}>录音之前要先登入。免费的。</span> You&apos;ll need to sign in to record. It&apos;s free.</>}
      </p>
      {failed && <p style={{ fontSize: "1rem", color: "#A3271F" }}>Couldn&apos;t load the list. Please try again later.</p>}
      {data && (
        <>
          <div className="card" style={{ padding: 16, marginBottom: 20 }}>
            <ProgressBar label={`${dialect.chinese} ${dialect.name}`} recorded={data.recorded} waiting={data.waiting} total={data.total} />
          </div>
          {Object.entries(categories).map(([key, label]) => {
            const words = data.words.filter(w => w.category === key);
            if (!words.length) return null;
            return (
              <section key={key} style={{ marginBottom: 22 }}>
                <h2 style={{ fontSize: "1.25rem", color: "#1B1511", margin: "0 0 10px" }}>{label}</h2>
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10 }}>
                  {words.map(w => {
                    const s = STATE[w.state];
                    return (
                      <li key={w.id}>
                        <Link prefetch={false} href={`/record/${dialect.id}/${w.conceptId}`}
                          style={{ display: "block", minHeight: 44, padding: "12px 12px", borderRadius: "var(--radius-sharp)", background: "var(--folio)", border: "1px solid #EBE1CF", textDecoration: "none", color: "#1B1511" }}>
                          <div style={{ fontFamily: "var(--font-chinese)", fontSize: "1.625rem", fontWeight: 700, lineHeight: 1.2 }}>{w.characters}</div>
                          <div style={{ fontSize: "0.9375rem", color: "#2F6B5A", fontWeight: 600, marginTop: 4 }}>{w.english}</div>
                          {w.romanisation && <div style={{ fontSize: "0.875rem", color: "#6E5B46", marginTop: 2 }}>{w.romanisation}</div>}
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
                            <span style={{ fontSize: "0.875rem", fontWeight: 700, color: s.color, background: s.bg, borderRadius: "var(--radius-sharp)", padding: "2px 8px" }}>{s.label}</span>
                            {w.unconfirmed && <span style={{ fontSize: "0.875rem", color: "#5E4F3E", background: "#F4EDE1", borderRadius: "var(--radius-sharp)", padding: "2px 8px" }}>Not sure yet</span>}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
