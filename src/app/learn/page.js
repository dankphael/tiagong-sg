'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useApp } from "@/components/AppProvider";
import Masthead from "@/components/Masthead";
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
    <div className="page-sheet">
      <Masthead title="Choose a dialect" chinese="学方言"
        action={dialect && !mode && <Link href={`/learn/${dialect.id}`} className="btn btn-ink">Continue {dialect.name} →</Link>}>
        Flashcards, fill-in-the-blank and a daily challenge for each one. Pick the dialect your family speaks, or the one you&apos;re curious about.
      </Masthead>
      {mode && <p className="learn-mode-hint" role="status">Pick a dialect to start <strong>{LEARN_MODE_LABELS[mode]}</strong>.</p>}
      <div className="learn-grid">
        {dialects.map(d => {
          const cardMode = hasLearnMode(mode, d.id) ? mode : null;
          const started = Object.keys(progress).some(k => k.startsWith(d.id));
          return (
            <Link key={d.id} href={cardMode ? `/learn/${d.id}?mode=${cardMode}` : `/learn/${d.id}`} className="learn-plate" style={{ "--seal-color": d.color }}>
              <Image src={`/images/dialect-${d.id}.webp`} alt="" width={240} height={240} sizes="(max-width: 767px) 30vw, 200px" />
              <span>
                <strong>{d.name} <span lang="zh">{d.chinese}</span></strong>
                <span className="learn-plate-desc">{d.description}</span>
                <span className="learn-plate-meta">{d.homeland} · {d.share}</span>
                <span className="learn-plate-go">{cardMode ? `Start ${LEARN_MODE_LABELS[cardMode]} →` : started ? "Continue where you left off →" : "Start →"}</span>
              </span>
            </Link>
          );
        })}
      </div>
      <p className="learn-source">Share of Singapore&apos;s Chinese residents by dialect group, Census 2020.</p>
    </div>
  );
}
