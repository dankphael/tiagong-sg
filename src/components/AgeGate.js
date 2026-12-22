'use client';

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ageFromBirth, validBirth, sgNow, MIN_ACCOUNT_AGE, AGE_ANSWER_KEY, UNDER13_KEY, readAgeAnswer,
} from "@/lib/age";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Google's "neutral age screen": both fields start empty, nothing hints at
// an age limit, and the answer isn't pre-filled. The Google button (passed
// as children) appears only after a 13+ answer. Under 13: a friendly note
// that everything in Learn and the Dictionary works without an account,
// remembered on this device.
export function AgeGatedSignIn({ children }) {
  const [, rerender] = useState(0);
  const under13 = useSyncExternalStore(noop, () => localStorage.getItem(UNDER13_KEY) === "1", () => false);
  const answered = useSyncExternalStore(noop, () => !!readAgeAnswer(), () => false);

  if (under13) return <Under13Note />;
  if (answered) return children;
  return (
    <AgeQuestion
      onAnswer={({ birthYear, birthMonth }) => {
        const age = ageFromBirth(birthYear, birthMonth);
        if (age < MIN_ACCOUNT_AGE) {
          try { localStorage.setItem(UNDER13_KEY, "1"); } catch { /* private mode */ }
        } else {
          try { sessionStorage.setItem(AGE_ANSWER_KEY, JSON.stringify({ birthYear, birthMonth })); } catch { /* private mode */ }
        }
        rerender(n => n + 1);
      }}
    />
  );
}

function noop() { return () => {}; }

export function AgeQuestion({ onAnswer, title = "Before you sign in", busy = false }) {
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const { year: thisYear } = sgNow();
  const years = Array.from({ length: 111 }, (_, i) => thisYear - i);
  const ok = validBirth(Number(year), Number(month));

  const selectStyle = { width: "100%", minHeight: 48, fontSize: "1rem", padding: "0 12px", borderRadius: 10, border: "2px solid #E3D7C3", background: "white", fontFamily: "inherit" };
  return (
    <form
      onSubmit={e => { e.preventDefault(); if (ok) onAnswer({ birthYear: Number(year), birthMonth: Number(month) }); }}
      style={{ textAlign: "left" }}
    >
      <div style={{ fontSize: "1.0625rem", fontWeight: 700, marginBottom: 6, color: "#1B1511" }}>{title}</div>
      <p style={{ fontSize: "0.9375rem", color: "#5E4F3E", margin: "0 0 14px" }}>What&apos;s your month and year of birth?</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
        <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#5E4F3E" }}>
          Month
          <select value={month} onChange={e => setMonth(e.target.value)} style={{ ...selectStyle, marginTop: 6 }}>
            <option value="">Month</option>
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
        </label>
        <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#5E4F3E" }}>
          Year
          <select value={year} onChange={e => setYear(e.target.value)} style={{ ...selectStyle, marginTop: 6 }}>
            <option value="">Year</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
      </div>
      <button type="submit" className="btn-primary" disabled={!ok || busy} style={{ width: "100%", minHeight: 48, opacity: ok && !busy ? 1 : 0.6 }}>
        {busy ? "Saving…" : "Continue"}
      </button>
      <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", margin: "10px 0 0" }}>
        We keep only the month and year, and never show them to other members. We use them to keep younger learners safe.
        If you&apos;re 18 or over, signed-in members see an age group, such as 25–34.{" "}
        <Link href="/privacy">Privacy</Link>
      </p>
    </form>
  );
}

export function Under13Note() {
  return (
    <div style={{ textAlign: "left" }}>
      <div style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: 8, color: "#1B1511" }}>You don&apos;t need an account</div>
      <p style={{ fontSize: "0.9375rem", lineHeight: 1.6, color: "#5E4F3E", margin: "0 0 16px" }}>
        You can use everything in Learn and the Dictionary without signing in. Your progress is saved on this device.
        When you&apos;re older, ask a parent about making an account to record your voice.
      </p>
      <div style={{ display: "grid", gap: 10 }}>
        <Link href="/learn" className="btn-primary" style={{ textDecoration: "none", minHeight: 48, display: "flex", alignItems: "center", justifyContent: "center" }}>Start learning</Link>
        <Link href="/dictionary" className="btn-secondary" style={{ textDecoration: "none", minHeight: 48, display: "flex", alignItems: "center", justifyContent: "center" }}>Open the dictionary</Link>
      </div>
    </div>
  );
}
