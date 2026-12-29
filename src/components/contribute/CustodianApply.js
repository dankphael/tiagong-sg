'use client';

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Check } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";

const JOBS = [
  ["Say yes to new words", "Check each one before it goes in"],
  ["Sort out problems", "Look at anything people report"],
  ["Take down mistakes", "Remove what shouldn't be up"],
];

// "Know a dialect really well?" on /contribute, signed in: pick the dialects,
// then "Apply to help" opens the form (POST /api/custodian/apply).
export default function CustodianApply() {
  const { currentUser, showToast } = useApp();
  const router = useRouter();
  const [form, setForm] = useState({ dialects: [], background: "", credentials: "", huayKuan: currentUser?.huayKuan || "" });
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastHuayKuan, setLastHuayKuan] = useState(currentUser?.huayKuan || null);
  if (currentUser?.huayKuan && currentUser.huayKuan !== lastHuayKuan) {
    setLastHuayKuan(currentUser.huayKuan);
    setForm(f => ({ ...f, huayKuan: currentUser.huayKuan }));
  }
  const first = useRef(null), result = useRef(null);
  const isCustodian = currentUser?.custodianDialects?.length > 0;
  const set = (field, value) => setForm(f => ({ ...f, [field]: value }));

  useEffect(() => {
    const token = currentUser && localStorage.getItem("auth_token");
    if (!token) return;
    fetch("/api/custodian/apply", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => setApplication(data || null))
      .catch(err => console.error("Failed to load application:", err))
      .finally(() => setLoading(false));
  }, [currentUser]);

  function openForm() {
    setOpen(true);
    // The button goes, so the focus moves to the first field.
    requestAnimationFrame(() => first.current?.focus());
  }

  async function submit(e) {
    e.preventDefault();
    if (!currentUser) { showToast("Sign in to apply", "error"); router.push("/signin?next=" + encodeURIComponent("/contribute")); return; }
    if (form.dialects.length === 0) { showToast("Select at least one dialect", "error"); return; }
    if (!form.background.trim()) { showToast("Please share your dialect background", "error"); return; }
    setSubmitting(true);
    const token = localStorage.getItem("auth_token");
    try {
      const res = await fetch("/api/custodian/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to submit application", "error");
      } else {
        showToast("Application submitted!", "success");
        setApplication(data);
        requestAnimationFrame(() => result.current?.focus());
      }
    } catch (err) {
      console.error("Failed to submit application:", err);
      showToast("Network error. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  const asking = !isCustodian && !application;
  return (
    <section className="custodian on-lacquer" aria-labelledby="custodian-title" aria-busy={loading && !isCustodian}>
      <h2 id="custodian-title">Know a dialect really well?</h2>
      <p id="custodian-ask">Help look after it as a Language Custodian.{asking && !loading && " Which ones do you know best?"}</p>
      {isCustodian ? (
        <p className="custodian-now">You&apos;re a Language Custodian for {currentUser.custodianDialects.join(", ")}. Visit the Custodian console to review new words and flagged issues.</p>
      ) : loading ? <div className="custodian-wait" aria-hidden /> : application ? (
        <p ref={result} tabIndex={-1} className="custodian-now">Your application is {application.status}.</p>
      ) : (
        <div role="group" aria-labelledby="custodian-ask" className="custodian-dishes">
          {dialects.map(d => {
            const chosen = form.dialects.includes(d.id);
            return (
              <button key={d.id} type="button" aria-pressed={chosen} style={{ "--tile": d.color }}
                onClick={() => set("dialects", chosen ? form.dialects.filter(x => x !== d.id) : [...form.dialects, d.id])}>
                <Image src={`/images/dialect-${d.id}.webp`} alt="" width={160} height={160} sizes="160px" />
                <span>{chosen && <Check size={20} strokeWidth={3} aria-hidden />}{d.name}</span>
              </button>
            );
          })}
        </div>
      )}
      <ul className="custodian-jobs">
        {JOBS.map(([what, how]) => <li key={what}><strong>{what}</strong>{how}</li>)}
      </ul>
      {asking && !loading && (open ? (
        <form className="custodian-form" onSubmit={submit} noValidate>
          <label htmlFor="ca-background">Your dialect background</label>
          <textarea ref={first} id="ca-background" value={form.background} onChange={e => set("background", e.target.value)} rows={3}
            placeholder="e.g. native speaker, grew up speaking this at home, studied linguistics..." className="input" />
          <label htmlFor="ca-credentials">Credentials (optional)</label>
          <input id="ca-credentials" type="text" value={form.credentials} onChange={e => set("credentials", e.target.value)} className="input" />
          <label htmlFor="ca-huay-kuan">Huay kuan affiliation (optional)</label>
          <input id="ca-huay-kuan" type="text" value={form.huayKuan} onChange={e => set("huayKuan", e.target.value)} className="input" />
          <button type="submit" className="btn btn-ink btn-lg" disabled={submitting}>{submitting ? "Submitting..." : "Apply to Become a Custodian"}</button>
        </form>
      ) : <button type="button" className="btn btn-ink btn-lg" onClick={openForm}>Apply to help</button>)}
    </section>
  );
}
