'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { guestRecordingOn } from "@/lib/guestRecording";
import { ProgressBar } from "@/components/sprint/SprintProgress";
import { liveState } from "@/lib/sprintVoices";

// The sprint word list for one dialect: progress bar, then the words by
// category. Each word opens /record/<dialect>/<id>. "Not sure yet" marks
// words the CLO couldn't confirm: those most need a speaker.
const STATE = {
  recorded: { label: "Recorded", color: "#2F6B5A" },
  waiting: { label: "Waiting for a check", color: "#7A5718" },
  needed: { label: "Needs a voice", color: "#A3271F" },
};

export default function SprintList({ dialect, title, categories }) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const { currentUser, ready, overlay } = useApp();

  useEffect(() => {
    let live = true;
    fetch(`/api/sprint?dialect=${encodeURIComponent(dialect.id)}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => { if (live) setData(d); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [dialect.id]);

  const all = data?.words.map(w => ({ ...w, state: liveState(overlay, dialect.id, w) }));
  const count = state => all.filter(w => w.state === state).length;

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 20px 56px" }}>
      <Link href="/sprint" style={{ color: "#A3271F", fontWeight: 600, display: "inline-flex", alignItems: "center", minHeight: 44 }}>← All dialects</Link>
      <h1 className="masthead-title" style={{ margin: "4px 0 8px" }}>{title}</h1>
      <p style={{ fontSize: "1rem", color: "#5E4F3E", margin: "0 0 16px", lineHeight: 1.55 }}>
        <span style={{ fontFamily: "var(--font-chinese)" }}>{dialect.chinese}</span> {dialect.name}. Tap a word to say it your way, or to hear recordings already there.{" "}
        {guestRecordingOn()
          ? "No account needed. Recordings made without an account are checked before anyone else hears them."
          : ready && !currentUser && <><span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)" }}>录音之前要先登入。免费的。</span> You&apos;ll need to sign in to record. It&apos;s free.</>}
      </p>
      {failed && <p style={{ fontSize: "1rem", color: "#A3271F" }}>Couldn&apos;t load the list. Please try again later.</p>}
      {data && (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <ProgressBar label={`${dialect.chinese} ${dialect.name}`} recorded={count("recorded")} waiting={count("waiting")} total={data.total} />
          </div>
          {Object.entries(categories).map(([key, label]) => {
            const words = all.filter(w => w.category === key);
            if (!words.length) return null;
            return (
              <section key={key} style={{ marginBottom: 22 }}>
                <h2 style={{ fontSize: "1.25rem", color: "#1B1511", margin: "0 0 10px" }}>{label}</h2>
                <ul className="word-list">
                  {words.map(w => {
                    const s = STATE[w.state];
                    return (
                      <li key={w.id}>
                        <Link prefetch={false} href={`/record/${dialect.id}/${w.conceptId}`}>
                          <span className="word-list-cn" lang="zh-Hant">{w.characters}</span>
                          <span className="word-list-en">{w.english}{w.romanisation && <span className="word-list-rom">{w.romanisation}</span>}</span>
                          <span className="word-list-state">
                            <span className="stamp" style={{ color: s.color }}>{s.label}</span>{" "}
                            {w.unconfirmed && <span className="stamp">Not sure yet</span>}
                          </span>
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
