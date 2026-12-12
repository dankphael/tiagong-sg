'use client';

import Link from "next/link";
import Image from "next/image";
import { useApp } from "@/components/AppProvider";
import Signboard from "@/components/Signboard";
import { dialects } from "@/data/staticData";

export default function LearnIndexPage() {
  const { progress } = useApp();

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 20px 0" }} className="fade-up">
      <Signboard chinese="学方言" title="Choose a dialect" eyebrow="Start learning">
        Flashcards, story quizzes and a daily challenge for each one. Pick the dialect your family speaks, or the one you&apos;re curious about.
      </Signboard>
      <div className="divider-clouds" role="presentation" />
      <div className="learn-grid">
        {dialects.map(d => {
          const started = Object.keys(progress).some(k => k.startsWith(d.id));
          return (
            <Link key={d.id} href={`/learn/${d.id}`} className="learn-card" style={{ "--seal-color": d.color }}>
              <Image src={`/images/emblem-${d.id}.webp`} alt="" width={96} height={96} className="learn-card-emblem" />
              <div>
                <div className="learn-card-name">{d.name} <span lang="zh">{d.chinese}</span></div>
                <p className="learn-card-desc">{d.description}</p>
                <div className="learn-card-meta">{d.origin} · {d.speakers}</div>
                <div className="learn-card-cta">{started ? "Continue where you left off →" : "Start →"}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
