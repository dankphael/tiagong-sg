'use client';

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, CheckCircle2, Headphones, ShieldCheck } from "lucide-react";
import { guestRecordingOn } from "@/lib/guestRecording";
import { useApp } from "@/components/AppProvider";
import SubmissionReviewCard from "@/components/SubmissionReviewCard";
import { dialects } from "@/data/staticData";

const TYPE_FILTERS = [
  { id: "all", label: "All" },
  { id: "new_word", label: "New words" },
  { id: "error_flag", label: "Flagged issues" },
];

export default function CustodianPage() {
  const { currentUser, ready, apiWords, showToast, loadDictionary } = useApp();
  useEffect(() => { loadDictionary(); }, [loadDictionary]);

  const [queue, setQueue] = useState([]);
  const [heldCount, setHeldCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("all");
  const [dialectFilter, setDialectFilter] = useState("all");

  const isAdmin = currentUser?.accountType === "admin";
  const isCustodian = currentUser?.custodianDialects?.length > 0 || isAdmin;

  useEffect(() => {
    if (!isCustodian) {
      setLoading(false);
      return;
    }
    const token = localStorage.getItem("auth_token");
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    const headers = { Authorization: `Bearer ${token}` };

    Promise.all([
      fetch("/api/contributions/queue", { headers })
        .then(r => (r.ok ? r.json() : []))
        .catch(() => []),
      fetch("/api/review/held", { headers })
        .then(r => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([queueData, heldData]) => {
      if (!active) return;
      setQueue(Array.isArray(queueData) ? queueData : []);
      setHeldCount(Array.isArray(heldData?.items) ? heldData.items.length : 0);
      setLoading(false);
    });

    return () => { active = false; };
  }, [currentUser?.id, isCustodian]);

  async function handleReview(id, action, note) {
    const token = localStorage.getItem("auth_token");
    try {
      const res = await fetch(`/api/contributions/${id}/review`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action, note }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to review", "error");
        return;
      }
      setQueue(q => q.filter(s => s.id !== id));
      showToast(action === "accept" ? "Accepted — added to the dictionary and points awarded" : "Rejected", "success");
    } catch (e) {
      console.error("Failed to review submission:", e);
      showToast("Network error — please try again", "error");
    }
  }

  const myDialects = useMemo(() => {
    if (isAdmin) return dialects;
    const mine = new Set(currentUser?.custodianDialects || []);
    return dialects.filter(d => mine.has(d.id));
  }, [isAdmin, currentUser?.custodianDialects]);

  const queueDialects = useMemo(() => {
    const ids = new Set(queue.map(s => s.dialect).filter(Boolean));
    return dialects.filter(d => ids.has(d.id));
  }, [queue]);

  const counts = useMemo(() => {
    let newWords = 0;
    let flags = 0;
    for (const s of queue) {
      if (s.type === "new_word") newWords += 1;
      else if (s.type === "error_flag") flags += 1;
    }
    return { all: queue.length, new_word: newWords, error_flag: flags };
  }, [queue]);

  const filteredQueue = useMemo(() => {
    return queue.filter(s => {
      if (typeFilter !== "all" && s.type !== typeFilter) return false;
      if (dialectFilter !== "all" && s.dialect !== dialectFilter) return false;
      return true;
    });
  }, [queue, typeFilter, dialectFilter]);

  if (!ready || loading) {
    return (
      <div className="cust-page">
        <div className="cust-skeleton-hero shimmer" />
        <div className="cust-tools-grid">
          <div className="cust-skeleton-card shimmer" />
          <div className="cust-skeleton-card shimmer" />
        </div>
      </div>
    );
  }

  if (!isCustodian) {
    return (
      <div className="cust-page">
        <section className="cust-hero cust-hero--gate" aria-labelledby="cust-gate-title">
          <div className="cust-hero-body">
            <div className="cust-eyebrow">
              <span className="cust-seal" lang="zh-Hans" aria-hidden>审</span>
              <span>Language Custodians</span>
            </div>
            <h1 id="cust-gate-title" className="cust-title">
              Custodian access required
            </h1>
            <p className="cust-lead">
              Language Custodians are fluent dialect speakers who approve new word submissions, review family recordings, verify AI drafts, and keep every dialect accurate.
            </p>
            <div className="cust-gate-actions">
              <Link href="/contribute" className="cust-cta cust-cta--primary">
                Apply on Contribute <ArrowRight size={17} aria-hidden />
              </Link>
              <Link href="/dictionary" className="cust-cta cust-cta--ghost">
                Browse Dictionary
              </Link>
            </div>
          </div>
          <div className="cust-hero-art" aria-hidden="true">
            <Image
              src="/images/page-custodian.webp"
              alt=""
              fill
              sizes="(max-width: 767px) 100vw, 420px"
              priority
            />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="cust-page">
      {/* Hero Banner */}
      <section className="cust-hero" aria-labelledby="cust-desk-title">
        <div className="cust-hero-body">
          <div className="cust-eyebrow">
            <span className="cust-seal" lang="zh-Hans" aria-hidden>审</span>
            <span>Custodian Desk · 审核室</span>
          </div>
          <h1 id="cust-desk-title" className="cust-title">
            Language Custodian Desk <span lang="zh-Hans" className="cust-title-zh">审核</span>
          </h1>
          <p className="cust-lead">
            New word submissions and flagged issues wait here. Pronunciations, examples, and fixes publish straight to the Dictionary — open any entry there to verify AI drafts or edit directly.
          </p>

          <div className="cust-dialects" aria-label="Dialects you steward">
            {isAdmin && (
              <span className="cust-role-pill">
                <ShieldCheck size={14} aria-hidden /> Admin · All dialects
              </span>
            )}
            {myDialects.map(d => (
              <span
                key={d.id}
                className="cust-dialect-pill"
                style={{ "--d-color": d.color, "--d-bg": d.bg }}
              >
                <span className="cust-dialect-seal" lang="zh-Hans" aria-hidden>{d.seal}</span>
                {d.name}
              </span>
            ))}
          </div>

          <div className="cust-kpis">
            <div className="cust-kpi">
              <span className={`cust-kpi-dot ${queue.length > 0 ? "cust-kpi-dot--alert" : "cust-kpi-dot--ok"}`} aria-hidden />
              <strong className="cust-kpi-num">{queue.length}</strong>
              <span className="cust-kpi-label">{queue.length === 1 ? "pending review" : "pending reviews"}</span>
            </div>
            <div className="cust-kpi">
              <span className={`cust-kpi-dot ${(heldCount || 0) > 0 ? "cust-kpi-dot--warn" : "cust-kpi-dot--ok"}`} aria-hidden />
              <strong className="cust-kpi-num">{heldCount ?? "—"}</strong>
              <span className="cust-kpi-label">{heldCount === 1 ? "held recording" : "held recordings"}</span>
            </div>
          </div>
        </div>

        <div className="cust-hero-art" aria-hidden="true">
          <Image
            src="/images/page-custodian.webp"
            alt=""
            fill
            sizes="(max-width: 767px) 100vw, 380px"
            priority
          />
        </div>
      </section>

      {/* 2-Card Custodian Action Strip */}
      <section className="cust-tools-grid" aria-label="Custodian workspaces">
        <Link href="/custodian/listen" className="cust-action-card cust-action-card--dark">
          <div className="cust-action-top">
            <span className="cust-action-icon cust-action-icon--dark" aria-hidden>
              <Headphones size={20} />
            </span>
            {heldCount !== null && (
              <span className={`cust-action-badge ${heldCount > 0 ? "cust-action-badge--gold" : "cust-action-badge--clear"}`}>
                {heldCount > 0 ? `${heldCount} waiting` : "All clear"}
              </span>
            )}
          </div>
          <h2 className="cust-action-title">Listen to held recordings</h2>
          <p className="cust-action-desc">
            Review {guestRecordingOn() ? "family-link and guest" : "family-link"} voice clips one at a time before they go public.
          </p>
          <span className="cust-action-go">
            Start listening <ArrowRight size={16} aria-hidden />
          </span>
        </Link>

        <Link href="/dictionary" className="cust-action-card cust-action-card--light">
          <div className="cust-action-top">
            <span className="cust-action-icon cust-action-icon--light" aria-hidden>
              <BookOpen size={20} />
            </span>
            <span className="cust-action-badge cust-action-badge--jade">
              Instant publish
            </span>
          </div>
          <h2 className="cust-action-title">Verify &amp; fix in Dictionary</h2>
          <p className="cust-action-desc">
            Open any word card to remove its AI draft label when accurate, supersede spelling immediately, or remove bad clips.
          </p>
          <span className="cust-action-go">
            Open Dictionary <ArrowRight size={16} aria-hidden />
          </span>
        </Link>
      </section>

      {/* Review Queue Section */}
      <section className="cust-queue-section" aria-labelledby="cust-queue-heading">
        <div className="cust-queue-head">
          <div className="cust-queue-title-wrap">
            <h2 id="cust-queue-heading" className="cust-queue-title">Review queue</h2>
            <span className="cust-queue-count">{filteredQueue.length}</span>
          </div>

          {queue.length > 0 && (
            <div className="cust-filters" role="group" aria-label="Filter review queue">
              <div className="cust-filter-pills">
                {TYPE_FILTERS.map(f => {
                  const n = counts[f.id] ?? 0;
                  if (f.id !== "all" && n === 0) return null;
                  const active = typeFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTypeFilter(f.id)}
                      className={`cust-pill${active ? " is-active" : ""}`}
                    >
                      {f.label} <span className="cust-pill-n">{n}</span>
                    </button>
                  );
                })}
              </div>

              {queueDialects.length > 1 && (
                <div className="cust-filter-pills">
                  <button
                    type="button"
                    aria-pressed={dialectFilter === "all"}
                    onClick={() => setDialectFilter("all")}
                    className={`cust-pill${dialectFilter === "all" ? " is-active" : ""}`}
                  >
                    All dialects
                  </button>
                  {queueDialects.map(d => (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={dialectFilter === d.id}
                      onClick={() => setDialectFilter(d.id)}
                      className={`cust-pill${dialectFilter === d.id ? " is-active" : ""}`}
                    >
                      <span className="cust-pill-dot" style={{ background: d.color }} aria-hidden />
                      {d.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {queue.length === 0 ? (
          <div className="cust-empty">
            <div className="cust-empty-icon" aria-hidden>
              <CheckCircle2 size={28} />
            </div>
            <h3 className="cust-empty-title">All caught up</h3>
            <p className="cust-empty-desc">
              No new words or flagged issues are waiting in your queue right now. You can browse the Dictionary anytime to verify AI drafts or refine entries.
            </p>
            <Link href="/dictionary" className="cust-cta cust-cta--ghost">
              Browse Dictionary <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        ) : filteredQueue.length === 0 ? (
          <div className="cust-empty">
            <h3 className="cust-empty-title">Nothing matches this filter</h3>
            <p className="cust-empty-desc">
              There are {queue.length} other {queue.length === 1 ? "item" : "items"} waiting in your review queue.
            </p>
            <button
              type="button"
              onClick={() => { setTypeFilter("all"); setDialectFilter("all"); }}
              className="cust-cta cust-cta--ghost"
            >
              Show all pending items
            </button>
          </div>
        ) : (
          <div className="cust-queue-list">
            {filteredQueue.map(submission => {
              const rawWord = submission.word_id && Array.isArray(apiWords)
                ? apiWords.find(w => w.id === submission.word_id)
                : null;
              const currentWord = rawWord ? {
                phrase: rawWord.headword?.romanized || "",
                chinese: rawWord.headword?.traditional || "",
                meaning: rawWord.definitions?.[0]?.english || "",
              } : null;
              return (
                <SubmissionReviewCard
                  key={submission.id}
                  submission={submission}
                  currentWord={currentWord}
                  onReview={handleReview}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
