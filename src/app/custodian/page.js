'use client';

import { guestRecordingOn } from "@/lib/guestRecording";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import SubmissionReviewCard from "@/components/SubmissionReviewCard";
import Signboard from "@/components/Signboard";
import CheckWordsCard from "@/components/check/CheckWordsCard";
import Image from "next/image";

export default function CustodianPage() {
  const { currentUser, ready, apiWords, showToast, loadDictionary } = useApp();
  useEffect(() => { loadDictionary(); }, [loadDictionary]);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = currentUser?.accountType === 'admin';
  const isCustodian = currentUser?.custodianDialects?.length > 0 || isAdmin;

  async function loadQueue() {
    const token = localStorage.getItem("auth_token");
    if (!token) { setLoading(false); return; }
    try {
      const res = await fetch("/api/contributions/queue", { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setQueue(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Failed to load review queue:", e);
      setQueue([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isCustodian) loadQueue();
    else setLoading(false);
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
      showToast(action === "accept" ? "Accepted — variant added and points awarded" : "Rejected", "success");
    } catch (e) {
      console.error("Failed to review submission:", e);
      showToast("Network error — please try again", "error");
    }
  }

  if (!ready || loading) {
    return (
      <div style={{ maxWidth: 780, margin: "0 auto", padding: "48px 24px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[0, 1, 2].map(i => <div key={i} className="card shimmer" style={{ padding: 20, height: 120, background: "#EBE1CF" }} />)}
        </div>
      </div>
    );
  }

  if (!isCustodian) {
    return (
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 20px 0" }} className="fade-up">
        <div className="art-panel">
          <div className="art-panel-img">
            <Image src="/images/page-custodian.webp" alt="" fill sizes="(max-width: 640px) 100vw, 450px" />
          </div>
          <div className="art-panel-body">
            <div className="eyebrow">Language Custodians</div>
            <h1 style={{ fontFamily: "var(--font-serif)", fontWeight: 600, fontSize: "1.75rem", lineHeight: 1.15 }}>Custodian access required</h1>
            <p>
              Custodians are fluent speakers who approve new words and handle flagged problems for their dialect. If that&apos;s you, apply on the Contribute page.
            </p>
            <div><Link href="/contribute" className="btn-primary" style={{ textDecoration: "none" }}>Apply to be a custodian</Link></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 780, margin: "0 auto", padding: "48px 24px" }} className="fade-up">
      <CheckWordsCard style={{ marginTop: 0 }} />
      <Link href="/custodian/listen" className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 56, padding: "14px 18px", margin: "0 0 20px", textDecoration: "none", color: "var(--color-ink, #1B1511)", fontSize: "1.0625rem", fontWeight: 600 }}>
        <span>Listen to new recordings: {guestRecordingOn() ? "family links and guests" : "family links"}, one at a time</span><span aria-hidden="true">→</span>
      </Link>

      <Signboard className="page-signboard" chinese="审核" eyebrow="Custodian console" title="Review queue" align="left">
        Reviewing {currentUser.custodianDialects?.length > 0 ? currentUser.custodianDialects.join(", ") : "all dialects (admin)"} · <strong>{queue.length} pending</strong>
        <div style={{ fontSize: "0.875rem", marginTop: 6, color: "var(--color-on-dark-muted)" }}>
          Pronunciations, meanings, examples and corrections publish instantly and are settled by community votes. This queue is just new-word submissions (which create a new dictionary card) and flagged problems. You can also remove any published contribution from its entry in the Dictionary.
        </div>
      </Signboard>

      {queue.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 24px", color: "var(--color-text-muted)" }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.5rem", color: "#1B1511", marginBottom: 8 }}>All caught up</div>
          <p style={{ fontSize: "0.875rem" }}>No new words or flagged issues waiting for your dialects right now.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {queue.map(submission => {
            const rawWord = submission.word_id && Array.isArray(apiWords) ? apiWords.find(w => w.id === submission.word_id) : null;
            const currentWord = rawWord ? {
              phrase: rawWord.headword?.romanized || "",
              chinese: rawWord.headword?.traditional || "",
              meaning: rawWord.definitions?.[0]?.english || "",
            } : null;
            return (
              <SubmissionReviewCard key={submission.id} submission={submission} currentWord={currentWord} onReview={handleReview} />
            );
          })}
        </div>
      )}
    </div>
  );
}
