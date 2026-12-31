'use client';

import { use, useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import { CONTRIB_XP } from "@/data/contribRules";
import Masthead from "@/components/Masthead";
import ContributionModal from "@/components/ContributionModal";
import AddWordFlow from "@/components/contribute/AddWordFlow";
import SignedOutStudio, { SignedOutSteps } from "@/components/contribute/SignedOutStudio";
import { MemberStudio } from "@/components/contribute/WordBoard";
import Standing from "@/components/contribute/Standing";
import WhatYouAdded from "@/components/contribute/WhatYouAdded";
import PointsAddUp from "@/components/contribute/PointsAddUp";
import CustodianApply from "@/components/contribute/CustodianApply";
import RecordMode from "@/components/contribute/RecordMode";

const hasVariant = (overlay, id, type) => (overlay?.variants?.[id] || []).some(v => v.variant_type === type);

export default function ContributePage({ searchParams }) {
  const params = use(searchParams);
  const router = useRouter();
  const { currentUser, showToast, apiWords, overlay, loadDictionary, refreshOverlay, setXp, ready } = useApp();
  useEffect(() => { if (currentUser) loadDictionary(); }, [currentUser, loadDictionary]);

  const [view, setView] = useState(params?.type === "new_word" ? "add" : params?.mode === "record" ? "record" : "menu");

  // "Record a word" (home page) links here with ?mode=record. Open at the
  // dialect choice, not the top: at large text sizes it's screens down.
  // Signed out that's the studio's "Pick a word"; signed in, record mode.
  // Once only, so going back to the menu later doesn't jump.
  const scrolledToRecord = useRef(false);
  // A task replaces the whole page: go to its title, or on a phone it opens
  // screens away from the button that was pressed.
  const [opened, setOpened] = useState(0);
  const openTask = task => { setView(task); setOpened(n => n + 1); };
  const openRecord = () => openTask("record");
  const backToMenu = () => { setView("menu"); window.scrollTo({ top: 0, behavior: "instant" }); };
  useEffect(() => {
    if (!opened) return;
    const title = document.getElementById("record-title") || document.getElementById("add-word-title");
    if (!title) return;
    title.scrollIntoView({ block: "start", behavior: "instant" });
    // The button that was pressed is gone, so focus would fall back to the page.
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }, [opened]);
  useEffect(() => {
    if (!ready || params?.mode !== "record" || scrolledToRecord.current) return;
    const target = document.getElementById(currentUser ? "record-title" : "pick-title");
    if (!target) return;
    scrolledToRecord.current = true;
    // Jump, not glide: the page has smooth scrolling on, and gliding past
    // several screens on arrival is slow and can make people feel sick.
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }, [ready, currentUser, view, params?.mode]);
  const [version, setVersion] = useState(0); // bump to reload after a submission
  const [mine, setMine] = useState({ submissions: null, stats: null });
  const [exampleWord, setExampleWord] = useState(null);

  useEffect(() => {
    const token = currentUser && localStorage.getItem("auth_token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    let cancelled = false;
    Promise.all([
      fetch("/api/contributions", { headers }).then(r => (r.ok ? r.json() : null)).catch(() => null),
      fetch("/api/contributions/stats", { headers }).then(r => r.ok ? r.json() : null).catch(() => null),
    ]).then(([submissions, stats]) => {
      // If loading again fails, keep what was already there.
      if (!cancelled) setMine(old => ({ submissions: Array.isArray(submissions) ? submissions : Array.isArray(old.submissions) ? old.submissions : "failed", stats }));
    });
    return () => { cancelled = true; };
  }, [currentUser, version]);

  const refresh = () => setVersion(v => v + 1);
  const wordName = useMemo(() => Object.fromEntries(apiWords.map(w => [w.id, w.headword?.romanized || w.headword?.traditional])), [apiWords]);
  const meanings = useMemo(() => Object.fromEntries(apiWords.map(w => [w.id, w.definitions?.[0]?.english])), [apiWords]);

  // A word in the member's dialect that has no example sentence yet, for
  // the "Add an example" task.
  const myDialect = dialects.find(d => d.name === currentUser?.languageInterest)?.id;
  function suggestExampleWord() {
    const pool = apiWords.filter(w => w.headword?.romanized && w.definitions?.[0]?.english && !hasVariant(overlay, w.id, "usage_example"));
    const mineFirst = pool.filter(w => w.dialect === myDialect);
    const list = mineFirst.length ? mineFirst : pool;
    if (list.length === 0) { router.push("/dictionary"); return; }
    const w = list[((Array.isArray(mine.submissions) && mine.submissions.length) || 0) % list.length];
    setExampleWord({
      wordId: w.id, dialect: w.dialect, phrase: w.headword.romanized, chinese: w.headword?.traditional || "",
      meaning: w.definitions[0].english, romanisation: w.headword.romanized,
    });
  }

  // This address with its ?type=, ?q= or ?mode=, to come back to after signing in.
  const kept = new URLSearchParams(["type", "q", "mode"].filter(k => typeof params?.[k] === "string").map(k => [k, params[k]])).toString();
  const here = kept ? `/contribute?${kept}` : "/contribute";

  const tasks = [
    { id: "add", photo: "to-eat-congee", title: "Add a missing word", blurb: "A word your family uses that isn't here yet", xp: CONTRIB_XP.new_word, when: "approved", onClick: () => openTask("add") },
    { id: "example", photo: "read", title: "Add an example sentence", blurb: "Show how a word is really used. We'll pick a word for you", xp: CONTRIB_XP.usage_example, when: "upvoted", onClick: suggestExampleWord },
    { id: "fix", photo: "write", title: "Fix or explain a word", blurb: "Spotted a mistake? Open any word and tap More", xp: CONTRIB_XP.correction, when: "upvoted", href: "/dictionary" },
  ];

  return (
    <div className={`contribute-page${currentUser ? "" : " contribute-page--guest"}`}>
      <Masthead title="Contribute" chinese="一字一音" className="contribute-title" />

      {!currentUser ? (
        <>
          <MemberStudio>
            <SignedOutSteps next={here} />
          </MemberStudio>
          <SignedOutStudio next={here} />
        </>
      ) : view === "add" ? (
        <AddWordFlow initialQuery={params?.q || ""} onCancel={backToMenu} onDone={refresh} onRecordMode={openRecord} />
      ) : view === "record" ? (
        <RecordMode onExit={() => { backToMenu(); refresh(); }} />
      ) : (
        <>
          <MemberStudio onOtherWords={openRecord}>
            <Standing stats={mine.stats} />
          </MemberStudio>

          <section className="home-block" aria-labelledby="ways-title">
            <h2 id="ways-title">More ways to help</h2>
            <div className="home-grid ways-grid">
              {tasks.map(t => {
                const inner = (
                  <>
                    <span className="ways-photo"><Image src={`/images/words/${t.photo}.webp`} alt="" fill sizes="(max-width: 767px) 112px, 360px" /></span>
                    <span className="ways-text">
                      <strong>{t.title}</strong>
                      <span>{t.blurb}</span>
                      <span className="ways-points">+{t.xp.now} now, +{t.xp.confirmed} when {t.when}</span>
                    </span>
                  </>
                );
                return t.href
                  ? <Link key={t.id} href={t.href} className="home-card ways-card">{inner}</Link>
                  : <button key={t.id} type="button" className="home-card ways-card" onClick={t.onClick}>{inner}</button>;
              })}
            </div>
            <Link href="/check" className="check-banner">
              <span className="check-banner-cn" lang="zh-Hans" aria-hidden>看字</span>
              <span className="check-banner-text"><strong><span lang="zh-Hans">帮忙看字</span> Check words</strong>Speak a dialect? Tell us if a word is right, ten at a time.</span>
              <span className="check-banner-go">Start checking →</span>
            </Link>
          </section>

          <WhatYouAdded rows={mine.submissions} wordName={wordName} meanings={meanings} onRecord={openRecord}
            retry={() => { setMine(m => ({ ...m, submissions: null })); refresh(); }}
            onDeleted={s => {
              if (s.xp_earned > 0) setXp(x => Math.max(0, x - s.xp_earned));
              showToast("Deleted", "success");
              refresh(); refreshOverlay();
            }} />
          <PointsAddUp />
          <CustodianApply />
        </>
      )}

      {exampleWord && (
        <ContributionModal word={exampleWord} type="usage_example" onClose={() => { setExampleWord(null); refresh(); }} />
      )}
    </div>
  );
}
