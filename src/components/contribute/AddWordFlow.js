'use client';

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Camera, Check, Mic, X } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import { CONTRIB_XP } from "@/data/contribRules";
import { postContribution, useContribXpFeedback, foldText } from "@/lib/contribute";
import AudioRecorder from "@/components/AudioRecorder";
import DialectSeal from "@/components/DialectSeal";

const DIALECT_KEY = "tiagong_contrib_dialect";
const STEPS = ["Find it", "Describe it", "Say it"];
const hasCjk = s => /[㐀-鿿]/.test(s);
const XP = CONTRIB_XP.new_word;

// "Add a word" in three short steps:
//   1. Type it: existing entries appear as you type, so nobody re-adds a
//      word that's already there (and can record it instead).
//   2. The three essentials: spelling, characters, meaning. Everything else
//      is tucked under "More details".
//   3. Optionally record it, so the word arrives with its sound.
// Ends on a thank-you screen that says what it earned and what to do next.
export default function AddWordFlow({ initialQuery = "", onCancel, onDone, onRecordMode }) {
  const { apiWords, overlay, loadDictionary, refreshOverlay } = useApp();
  useEffect(() => { loadDictionary(); }, [loadDictionary]);
  const giveXp = useContribXpFeedback();

  const [step, setStep] = useState(0);
  const [dialect, setDialect] = useState(() => (typeof window !== "undefined" && localStorage.getItem(DIALECT_KEY)) || "hokkien");
  const [query, setQuery] = useState(initialQuery);
  const [form, setForm] = useState({ romanized: "", traditional: "", english: "", partOfSpeech: "", contextNote: "" });
  const [clip, setClip] = useState(null);
  const [photo, setPhoto] = useState(null); // { base64, mimeType, previewUrl }
  const [photoError, setPhotoError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null); // the server's reply once sent

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const chooseDialect = id => { setDialect(id); localStorage.setItem(DIALECT_KEY, id); };
  const dialectInfo = dialects.find(d => d.id === dialect);

  // Every entry we already have in this dialect: the dictionary plus
  // community-added words.
  const entries = useMemo(() => [
    ...apiWords.filter(w => w.dialect === dialect).map(w => ({
      id: w.id, romanized: w.headword?.romanized || "", chinese: w.headword?.traditional || "", meaning: w.definitions?.[0]?.english || "",
    })),
    ...(overlay?.newWords || []).filter(n => n.dialect === dialect).map(n => ({
      id: `n_${n.id}`, romanized: n.payload?.romanized || "", chinese: n.payload?.traditional || "", meaning: n.payload?.english || "",
    })),
  ], [apiWords, overlay, dialect]);

  const matches = useMemo(() => {
    const q = foldText(query);
    if (q.length < 2) return [];
    return entries.filter(e =>
      foldText(e.romanized).includes(q) || (e.chinese && e.chinese.includes(query.trim())) || foldText(e.meaning).includes(q)
    ).slice(0, 5);
  }, [entries, query]);

  const example = entries.find(e => e.romanized && e.meaning && e.romanized.length < 16);

  function goDescribe() {
    const q = query.trim();
    setForm(f => ({
      ...f,
      romanized: f.romanized || (q && !hasCjk(q) ? q : ""),
      traditional: f.traditional || (q && hasCjk(q) ? q : ""),
    }));
    setStep(1);
  }

  const describeReady = (form.romanized.trim() || form.traditional.trim()) && form.english.trim();

  async function handlePhotoPick(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoError(null);
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose an image file (JPEG, PNG, or WebP).");
      return;
    }
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read image"));
        reader.readAsDataURL(file);
      });
      const img = await new Promise((resolve, reject) => {
        const el = new window.Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Could not decode image"));
        el.src = dataUrl;
      });
      const maxDim = 800;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      const outUrl = canvas.toDataURL("image/jpeg", 0.82);
      const base64 = outUrl.split(",")[1];
      if (!base64 || base64.length > 1_250_000) {
        setPhotoError("Photo is too large even after resizing. Please try a smaller image.");
        return;
      }
      setPhoto({ base64, mimeType: "image/jpeg", previewUrl: outUrl });
    } catch {
      setPhotoError("Could not process that photo. Please try another image.");
    }
  }

  async function submit(withAudio) {
    setSubmitting(true);
    setError(null);
    const audio = withAudio && clip ? { audioData: clip.base64, audioMimeType: clip.mimeType, durationMs: clip.durationMs } : {};
    const photoFields = photo ? { photoData: photo.base64, photoMimeType: photo.mimeType } : {};
    const res = await postContribution({
      type: "new_word",
      dialect,
      payload: {
        romanized: form.romanized.trim(),
        traditional: form.traditional.trim(),
        english: form.english.trim(),
        partOfSpeech: form.partOfSpeech.trim(),
        contextNote: form.contextNote.trim(),
      },
      ...audio,
      ...photoFields,
    });
    setSubmitting(false);
    if (!res.ok) { setError(res.error); return; }
    giveXp(res.data, "new word sent for review");
    setResult({ ...res.data, withAudio: !!audio.audioData });
    refreshOverlay();
    onDone?.(res.data);
  }

  function startOver() {
    setStep(0); setQuery(""); setClip(null); setPhoto(null); setPhotoError(null); setResult(null); setError(null);
    setForm({ romanized: "", traditional: "", english: "", partOfSpeech: "", contextNote: "" });
  }

  if (result) {
    return (
      <section className="card flow-card flow-done" aria-live="polite">
        <div className="flow-done-mark" aria-hidden><Check size={28} /></div>
        <h2>Thank you. Your word is in.</h2>
        <p>
          A {dialectInfo?.name} custodian will check <strong>{form.romanized || form.traditional}</strong> and publish it.
          {result.xpAwarded > 0 ? <> You&apos;ve earned <strong>+{result.xpAwarded} points</strong> already,</> : <> You&apos;ve reached today&apos;s limit for right-away points,</>}
          {" "}and you&apos;ll get <strong>+{result.xpOnConfirm} points</strong>{" "}more when it&apos;s approved.
        </p>
        <div className="flow-actions">
          <button type="button" className="btn-primary" onClick={onRecordMode}><Mic size={16} aria-hidden /> Record words that need a voice</button>
          <button type="button" className="btn-secondary" onClick={startOver}>Add another word</button>
        </div>
      </section>
    );
  }

  return (
    <section className="card flow-card" aria-labelledby="add-word-title">
      <div className="flow-head">
        <button type="button" className="flow-back" onClick={step === 0 ? onCancel : () => setStep(s => s - 1)}>
          <ArrowLeft size={16} aria-hidden /> {step === 0 ? "All tasks" : "Back"}
        </button>
        <ol className="flow-steps" aria-label="Progress">
          {STEPS.map((label, i) => (
            <li key={label} className={i === step ? "current" : i < step ? "done" : ""} aria-current={i === step ? "step" : undefined}>
              <span aria-hidden>{i < step ? "✓" : i + 1}</span> {label}
            </li>
          ))}
        </ol>
      </div>

      {step === 0 && (
        <>
          <h2 id="add-word-title" className="flow-title">Which word is missing?</h2>
          <div className="chip-row" role="group" aria-label="Dialect" style={{ justifyContent: "flex-start", marginBottom: 14 }}>
            {dialects.map(d => (
              <button key={d.id} type="button" className="filter-chip" aria-pressed={dialect === d.id} onClick={() => chooseDialect(d.id)}>
                {d.name}
              </button>
            ))}
          </div>
          <label htmlFor="aw-query" className="flow-label">Type it the way you&apos;d spell it, or in Chinese characters</label>
          <input id="aw-query" className="input flow-input" value={query} onChange={e => setQuery(e.target.value)} autoFocus
            placeholder={example ? `e.g. ${example.romanized}` : "e.g. how it sounds"} autoComplete="off" />

          {matches.length > 0 && (
            <div className="flow-matches" aria-live="polite">
              <div className="flow-label" style={{ marginBottom: 6 }}>Already in the dictionary. Is it one of these?</div>
              <ul>
                {matches.map(m => (
                  <li key={m.id}>
                    <DialectSeal dialect={dialect} size={22} />
                    <span className="flow-match-text">
                      <span className="romanized">{m.romanized}</span> {m.chinese && <span lang="zh">{m.chinese}</span>}
                      <span className="flow-match-meaning">{m.meaning}</span>
                    </span>
                    <Link href={`/dictionary?word=${encodeURIComponent(m.id)}`}>Open, or record it</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flow-actions">
            <button type="button" className="btn-primary" onClick={goDescribe} disabled={foldText(query).length < 1}>
              {matches.length > 0 ? "None of these. Add it" : "Add this word"} <ArrowRight size={16} aria-hidden />
            </button>
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <h2 id="add-word-title" className="flow-title">Tell us about it</h2>
          <div className="flow-grid">
            <div>
              <label htmlFor="aw-romanized" className="flow-label">How it&apos;s spelled</label>
              <input id="aw-romanized" className="input" value={form.romanized} onChange={e => set("romanized", e.target.value)}
                placeholder={example?.romanized || "Romanised spelling"} />
            </div>
            <div>
              <label htmlFor="aw-traditional" className="flow-label">Chinese characters <span className="flow-optional">if you know them</span></label>
              <input id="aw-traditional" className="input" lang="zh" value={form.traditional} onChange={e => set("traditional", e.target.value)}
                placeholder={example?.chinese || "汉字"} />
            </div>
          </div>
          <label htmlFor="aw-english" className="flow-label">What it means in English</label>
          <input id="aw-english" className="input" value={form.english} onChange={e => set("english", e.target.value)}
            placeholder={example?.meaning ? `e.g. ${example.meaning}` : "e.g. to eat"} />

          <div style={{ marginTop: 14 }}>
            <span className="flow-label">Photo <span className="flow-optional">optional — reviewed before publishing</span></span>
            {photo ? (
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6 }}>
                <img src={photo.previewUrl} alt="Selected word preview" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 10, border: "1px solid var(--rule)" }} />
                <button type="button" className="btn-secondary" onClick={() => setPhoto(null)} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <X size={14} aria-hidden /> Remove photo
                </button>
              </div>
            ) : (
              <label className="btn-secondary" style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", marginTop: 4 }}>
                <Camera size={16} aria-hidden /> Upload a photo
                <input type="file" accept="image/*" onChange={handlePhotoPick} style={{ display: "none" }} />
              </label>
            )}
            {photoError && <p role="alert" className="flow-error" style={{ marginTop: 6 }}>{photoError}</p>}
          </div>

          <details className="flow-more">
            <summary>More details (optional)</summary>
            <label htmlFor="aw-context" className="flow-label">When or where do you hear it?</label>
            <input id="aw-context" className="input" value={form.contextNote} onChange={e => set("contextNote", e.target.value)}
              placeholder='e.g. "My grandma says this at dinner"' />
            <label htmlFor="aw-pos" className="flow-label" style={{ marginTop: 12 }}>Kind of word</label>
            <input id="aw-pos" className="input" value={form.partOfSpeech} onChange={e => set("partOfSpeech", e.target.value)} placeholder="e.g. verb, noun, phrase" />
          </details>

          <div className="flow-actions">
            <button type="button" className="btn-primary" onClick={() => setStep(2)} disabled={!describeReady}>
              Next: say it <ArrowRight size={16} aria-hidden />
            </button>
          </div>
          {!describeReady && <p className="flow-hint">Add a spelling or the characters, plus the meaning.</p>}
        </>
      )}

      {step === 2 && (
        <>
          <h2 id="add-word-title" className="flow-title">Say <span className="romanized">{form.romanized || form.traditional}</span> out loud?</h2>
          <p className="flow-hint" style={{ marginTop: 0 }}>
            A word with its sound is far more useful to learners. Recording it earns <strong>+{XP.audioBonus} points</strong>{" "}extra when it&apos;s approved.
          </p>
          <AudioRecorder onAudioReady={setClip} onClear={() => setClip(null)} />
          {error && <div role="alert" className="flow-error">{error}</div>}
          <div className="flow-actions">
            <button type="button" className="btn-primary" onClick={() => submit(true)} disabled={!clip || submitting}>
              {submitting ? "Sending…" : "Send with my recording"}
            </button>
            <button type="button" className="btn-secondary" onClick={() => submit(false)} disabled={submitting}>
              Skip and send
            </button>
          </div>
        </>
      )}

      <p className="flow-xp">
        Earns <strong>+{XP.now} points</strong> now and <strong>+{XP.confirmed}</strong> when a custodian approves it{step === 2 ? <>, plus <strong>+{XP.audioBonus}</strong> with a recording</> : null}.
      </p>
    </section>
  );
}
