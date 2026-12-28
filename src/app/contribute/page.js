'use client';

import { use, useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import {
  CONTRIB_XP, DAILY_SUBMIT_XP_CAP, CONTRIB_RANKS,
} from "@/data/contribRules";
import Masthead from "@/components/Masthead";
import ContributionModal from "@/components/ContributionModal";
import AddWordFlow from "@/components/contribute/AddWordFlow";
import SignedOutStudio from "@/components/contribute/SignedOutStudio";
import WordBoard, { MemberStudio } from "@/components/contribute/WordBoard";
import Standing from "@/components/contribute/Standing";
import PointsTable from "@/components/contribute/PointsTable";
import RecordMode from "@/components/contribute/RecordMode";
import DeleteMine from "@/components/contribute/DeleteMine";

const TYPE_LABELS = {
  correction: "Correction",
  new_word: "New word",
  usage_example: "Example sentence",
  error_flag: "Reported problem",
  pronunciation_audio: "Recording",
  interpretation: "Meaning",
};

const REWARD_ROWS = [
  ["pronunciation_audio", "Record a word", "when someone upvotes it"],
  ["new_word", "Add a missing word", "when a custodian approves it"],
  ["usage_example", "Add an example sentence", "when someone upvotes it"],
  ["interpretation", "Add what a word means to you", "when someone upvotes it"],
  ["correction", "Suggest a correction", "when someone upvotes it"],
  ["error_flag", "Report a problem", "when a custodian confirms it"],
];

const hasVariant = (overlay, id, type) => (overlay?.variants?.[id] || []).some(v => v.variant_type === type);

// Plain-words status for one of the member's own submissions, and what it
// can still earn.
function describe(s) {
  const rules = CONTRIB_XP[s.type] || { confirmed: 0 };
  const more = rules.confirmed + (s.type === "new_word" && s.payload?.audioClipId && rules.audioBonus ? rules.audioBonus : 0);
  switch (s.status) {
    case "pending": return { label: "Waiting for a custodian", tone: "wait", more, when: "when it's approved" };
    case "accepted": return { label: "Approved", tone: "ok" };
    case "published": return s.xp_awarded
      ? { label: "Live · the community upvoted it", tone: "ok" }
      : { label: `Live${s.score ? ` · score ${s.score > 0 ? "+" : ""}${s.score}` : ""}`, tone: "live", more, when: "with its first upvote" };
    case "rejected": return { label: "Not added", tone: "no" };
    case "removed": return { label: "Taken down by a checker (not public)", tone: "no" };
    case "review_only": return { label: "Kept for checking only (not public)", tone: "ok" };
    default: return { label: s.status, tone: "wait" };
  }
}

function summary(s) {
  const p = s.payload || {};
  if (s.type === "new_word") return [p.romanized || p.traditional, p.english].filter(Boolean).join(" · ");
  if (s.type === "pronunciation_audio") return `Recording${s.duration_ms ? ` (${(s.duration_ms / 1000).toFixed(1)}s)` : ""}${p.snapshot?.phrase ? ` of ${p.snapshot.phrase}` : ""}`;
  return p.proposedValue || p.exampleText || p.meaning || p.description || "";
}

const STATUS_COLORS = {
  pending: { color: "#7A5718" },
  accepted: { color: "#2F6B5A" },
  rejected: { color: "#A3271F" },
};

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
  const [showAll, setShowAll] = useState(false);
  const [exampleWord, setExampleWord] = useState(null);

  const [applicationForm, setApplicationForm] = useState({ dialects: [], background: "", credentials: "", huayKuan: "" });
  const [application, setApplication] = useState(null);
  const [applicationLoading, setApplicationLoading] = useState(true);
  const [submittingApplication, setSubmittingApplication] = useState(false);
  const [lastHuayKuan, setLastHuayKuan] = useState(null);
  if (currentUser?.huayKuan && currentUser.huayKuan !== lastHuayKuan) {
    setLastHuayKuan(currentUser.huayKuan);
    setApplicationForm(f => ({ ...f, huayKuan: currentUser.huayKuan }));
  }

  useEffect(() => {
    const token = currentUser && localStorage.getItem("auth_token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    let cancelled = false;
    Promise.all([
      fetch("/api/contributions", { headers }).then(r => r.json()).catch(() => []),
      fetch("/api/contributions/stats", { headers }).then(r => r.ok ? r.json() : null).catch(() => null),
    ]).then(([submissions, stats]) => {
      if (!cancelled) setMine({ submissions: Array.isArray(submissions) ? submissions : [], stats });
    });
    return () => { cancelled = true; };
  }, [currentUser, version]);

  useEffect(() => {
    const token = currentUser && localStorage.getItem("auth_token");
    if (!token) return;
    fetch("/api/custodian/apply", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => setApplication(data || null))
      .catch(err => console.error("Failed to load application:", err))
      .finally(() => setApplicationLoading(false));
  }, [currentUser]);

  const refresh = () => setVersion(v => v + 1);
  const wordName = useMemo(() => Object.fromEntries(apiWords.map(w => [w.id, w.headword?.romanized || w.headword?.traditional])), [apiWords]);

  // A word in the member's dialect that has no example sentence yet, for
  // the "Add an example" task.
  const myDialect = dialects.find(d => d.name === currentUser?.languageInterest)?.id;
  function suggestExampleWord() {
    const pool = apiWords.filter(w => w.headword?.romanized && w.definitions?.[0]?.english && !hasVariant(overlay, w.id, "usage_example"));
    const mineFirst = pool.filter(w => w.dialect === myDialect);
    const list = mineFirst.length ? mineFirst : pool;
    if (list.length === 0) { router.push("/dictionary"); return; }
    const w = list[(mine.submissions?.length || 0) % list.length];
    setExampleWord({
      wordId: w.id, dialect: w.dialect, phrase: w.headword.romanized, chinese: w.headword?.traditional || "",
      meaning: w.definitions[0].english, romanisation: w.headword.romanized,
    });
  }

  async function submitApplication() {
    if (!currentUser) { showToast("Sign in to apply", "error"); router.push("/signin?next=" + encodeURIComponent("/contribute")); return; }
    if (applicationForm.dialects.length === 0) { showToast("Select at least one dialect", "error"); return; }
    if (!applicationForm.background.trim()) { showToast("Please share your dialect background", "error"); return; }
    setSubmittingApplication(true);
    const token = localStorage.getItem("auth_token");
    try {
      const res = await fetch("/api/custodian/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(applicationForm),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to submit application", "error");
      } else {
        showToast("Application submitted!", "success");
        setApplication(data);
      }
    } catch (e) {
      console.error("Failed to submit application:", e);
      showToast("Network error. Please try again.", "error");
    } finally {
      setSubmittingApplication(false);
    }
  }

  // This address with its ?type=, ?q= or ?mode=, to come back to after signing in.
  const kept = new URLSearchParams(["type", "q", "mode"].filter(k => typeof params?.[k] === "string").map(k => [k, params[k]])).toString();
  const here = kept ? `/contribute?${kept}` : "/contribute";
  const isCustodian = currentUser?.custodianDialects?.length > 0;
  const submissions = mine.submissions || [];

  const tasks = [
    { id: "add", photo: "to-eat-congee", title: "Add a missing word", blurb: "A word your family uses that isn't here yet", xp: CONTRIB_XP.new_word, when: "approved", onClick: () => openTask("add") },
    { id: "example", photo: "read", title: "Add an example sentence", blurb: "Show how a word is really used. We'll pick a word for you", xp: CONTRIB_XP.usage_example, when: "upvoted", onClick: suggestExampleWord },
    { id: "fix", photo: "write", title: "Fix or explain a word", blurb: "Spotted a mistake? Open any word and tap More", xp: CONTRIB_XP.correction, when: "upvoted", href: "/dictionary" },
  ];

  return (
    <div className={`contribute-page${currentUser ? "" : " contribute-page--guest"}`}>
      {currentUser && <Masthead title="Contribute" chinese="一字一音" className="contribute-title" />}

      {!currentUser ? (
        <>
          <SignedOutStudio next={here} />
          <WordBoard />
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

          <PointsTable />

          <details className="card rewards-details">
            <summary>More about Builder points</summary>
            <table>
              <thead><tr><th scope="col">You</th><th scope="col">Right away</th><th scope="col">Later</th></tr></thead>
              <tbody>
                {REWARD_ROWS.map(([type, label, when]) => (
                  <tr key={type}>
                    <th scope="row">{label}</th>
                    <td>{CONTRIB_XP[type].now ? `+${CONTRIB_XP[type].now}` : "–"}</td>
                    <td>+{CONTRIB_XP[type].confirmed} {when}{CONTRIB_XP[type].audioBonus ? ` (+${CONTRIB_XP[type].audioBonus} more if you record it)` : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul>
              <li>Right-away points are capped at {DAILY_SUBMIT_XP_CAP} a day. Points for confirmed work have no cap.</li>
              <li>If a custodian removes something, or turns a new word down, the points it earned are taken back.</li>
              <li>Contributing anything keeps your daily streak going, just like the daily challenge. The challenge&apos;s own points are still there to earn.</li>
              <li>Builder points reset every Monday. Last week&apos;s top builder in each dialect becomes its <Link href="/community/leaderboard">Voice</Link>.</li>
              <li>Ranks: {CONTRIB_RANKS.map(r => `${r.name} (${r.minXp} points)`).join(", ")}.</li>
            </ul>
          </details>

          <section className="card" style={{ marginBottom: 28 }} aria-labelledby="mine-title">
            <h2 id="mine-title" className="contribute-heading" style={{ margin: "0 0 14px" }}>Your contributions</h2>
            {mine.submissions === null ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[0, 1].map(i => <div key={i} className="shimmer" style={{ background: "#EBE1CF", borderRadius: "var(--radius-sharp)", height: 56 }} />)}
              </div>
            ) : submissions.length === 0 ? (
              <p style={{ fontSize: "1rem", color: "var(--color-text-muted)", margin: 0 }}>Nothing yet. Pick a task above: recording a word takes about 30 seconds.</p>
            ) : (
              <>
                <ul className="mine-list">
                  {(showAll ? submissions : submissions.slice(0, 8)).map(s => {
                    const d = describe(s);
                    const name = s.word_label || wordName[s.word_id];
                    const text = s.type === "pronunciation_audio" && name ? `Recording of ${name}` : summary(s);
                    return (
                      <li key={s.id}>
                        <div className="mine-main">
                          <span className="mine-type">{TYPE_LABELS[s.type] || s.type}</span>
                          <span className="mine-text">{text}</span>
                          {s.status === "rejected" && s.review_note && <span className="mine-note">Custodian&apos;s note: {s.review_note}</span>}
                        </div>
                        <div className="mine-side">
                          <span className={`mine-status mine-status--${d.tone}`}>{d.label}</span>
                          <span className="mine-xp">
                            {s.xp_earned > 0 ? `+${s.xp_earned} points` : s.xp_earned < 0 ? `${s.xp_earned} points` : ""}
                            {d.more ? <span>{s.xp_earned ? " · " : ""}+{d.more} points {d.when}</span> : null}
                          </span>
                        </div>
                        <DeleteMine id={s.id} what={text || TYPE_LABELS[s.type]} isRecording={s.type === "pronunciation_audio"} earned={s.xp_earned || 0}
                          onDeleted={() => {
                            if (s.xp_earned > 0) setXp(x => Math.max(0, x - s.xp_earned));
                            showToast("Deleted", "success");
                            refresh(); refreshOverlay();
                          }} />
                      </li>
                    );
                  })}
                </ul>
                {submissions.length > 8 && !showAll && (
                  <button type="button" className="btn-secondary" style={{ marginTop: 12, fontSize: "1rem" }} onClick={() => setShowAll(true)}>Show all {submissions.length}</button>
                )}
              </>
            )}
          </section>

          {/* Become a custodian */}
          <div className="card">
            <h2 className="contribute-heading" style={{ margin: "0 0 8px" }}>Become a Language Custodian</h2>
            <p style={{ fontSize: "1rem", color: "#6E5B46", marginBottom: 20 }}>
              Custodians are trusted dialect experts who approve new-word submissions for their dialect(s), handle flagged issues, and can remove any published contribution that shouldn&apos;t be up.
            </p>

            {applicationLoading ? (
              <div className="shimmer" style={{ background: "#EBE1CF", borderRadius: "var(--radius-sharp)", height: 56 }} />
            ) : isCustodian ? (
              <div style={{ fontSize: "1rem", color: "#2F6B5A", fontWeight: 600 }}>
                You&apos;re a Language Custodian for {currentUser.custodianDialects.join(", ")}. Visit the Custodian console to review new words and flagged issues.
              </div>
            ) : application ? (
              <div style={{ fontSize: "1rem", color: STATUS_COLORS[application.status]?.color || "#7A5718", fontWeight: 600 }}>
                Your application is {application.status}.
              </div>
            ) : (
              <>
                <div style={{ marginBottom: 16 }}>
                  <div id="ca-dialects-label" style={{ fontSize: "1rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 10 }}>Dialects you&apos;re an expert in</div>
                  <div role="group" aria-labelledby="ca-dialects-label" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {dialects.map(d => {
                      const checked = applicationForm.dialects.includes(d.id);
                      return (
                        <button key={d.id} type="button"
                          onClick={() => setApplicationForm(f => ({ ...f, dialects: checked ? f.dialects.filter(x => x !== d.id) : [...f.dialects, d.id] }))}
                          aria-pressed={checked} className="filter-chip">
                          {d.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label htmlFor="ca-background" style={{ display: "block", fontSize: "1rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 6 }}>Your dialect background</label>
                  <textarea id="ca-background" value={applicationForm.background} onChange={e => setApplicationForm(f => ({ ...f, background: e.target.value }))} rows={3}
                    placeholder="e.g. native speaker, grew up speaking this at home, studied linguistics..."
                    className="input" style={{ resize: "vertical", padding: 12 }} />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label htmlFor="ca-credentials" style={{ display: "block", fontSize: "1rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 6 }}>Credentials (optional)</label>
                  <input id="ca-credentials" type="text" value={applicationForm.credentials} onChange={e => setApplicationForm(f => ({ ...f, credentials: e.target.value }))} className="input" />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label htmlFor="ca-huay-kuan" style={{ display: "block", fontSize: "1rem", color: "#5E4F3E", fontWeight: 600, marginBottom: 6 }}>Huay kuan affiliation (optional)</label>
                  <input id="ca-huay-kuan" type="text" value={applicationForm.huayKuan} onChange={e => setApplicationForm(f => ({ ...f, huayKuan: e.target.value }))} className="input" />
                </div>
                <button className="btn-primary" onClick={submitApplication} disabled={submittingApplication} style={{ width: "100%", fontSize: "1rem" }}>
                  {submittingApplication ? "Submitting..." : "Apply to Become a Custodian"}
                </button>
              </>
            )}
          </div>
        </>
      )}

      {exampleWord && (
        <ContributionModal word={exampleWord} type="usage_example" onClose={() => { setExampleWord(null); refresh(); }} />
      )}
    </div>
  );
}
