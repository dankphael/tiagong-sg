'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useApp } from "@/components/AppProvider";
import Signboard from "@/components/Signboard";
import { dialects } from "@/data/staticData";
import { resolveLearnMode, hasLearnMode, LEARN_MODE_LABELS } from "@/lib/learnModes";

export default function LearnIndexPage() {
  const { progress, dialect } = useApp();
  // /learn?mode=fill-in-blank (and the other modes) has no dialect yet: carry
  // the mode into each dialect's link so picking one opens that game rather
  // than the Flashcards default. Read after mount so the page stays static.
  const [mode, setMode] = useState(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(resolveLearnMode(new URLSearchParams(window.location.search).get("mode")));
  }, []);

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 20px 0" }}>
      <Signboard chinese="学方言" title="Choose a dialect" eyebrow="Start learning">
        Flashcards, fill-in-the-blank and a daily challenge for each one. Pick the dialect your family speaks, or the one you&apos;re curious about.
      </Signboard>
      {mode && (
        <p className="learn-mode-hint" role="status">
          Pick a dialect to start <strong>{LEARN_MODE_LABELS[mode]}</strong>.
        </p>
      )}
      {dialect && !mode && (
        <Link href={`/learn/${dialect.id}`} className="learn-continue" style={{ "--seal-color": dialect.color }}>
          Continue {dialect.name} →
        </Link>
      )}
      <div className="divider-clouds" role="presentation" />
      <div className="learn-grid">
        {dialects.map(d => {
          const cardMode = hasLearnMode(mode, d.id) ? mode : null;
          const started = Object.keys(progress).some(k => k.startsWith(d.id));
          return (
            <Link key={d.id} href={cardMode ? `/learn/${d.id}?mode=${cardMode}` : `/learn/${d.id}`} className="learn-card" style={{ "--seal-color": d.color }}>
              <Image src={`/images/emblem-${d.id}.webp`} alt="" width={96} height={96} className="learn-card-emblem" />
              <div>
                <div className="learn-card-name">{d.name} <span lang="zh">{d.chinese}</span></div>
                <p className="learn-card-desc">{d.description}</p>
                <div className="learn-card-meta">{d.origin} · {d.speakers}</div>
                <div className="learn-card-cta">{cardMode ? `Start ${LEARN_MODE_LABELS[cardMode]} →` : started ? "Continue where you left off →" : "Start →"}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
