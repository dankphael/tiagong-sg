'use client';

import InAppNotice from "@/components/InAppNotice";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ageFromBirth, validBirth, sgNow, MIN_ACCOUNT_AGE, AGE_ANSWER_KEY, UNDER13_KEY, readAgeAnswer,
} from "@/lib/age";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Chinese first, then English, as on the other screens older people use.
const zh = { fontFamily: "var(--font-chinese)", display: "block" };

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
  if (answered) return <><InAppNotice />{children}</>;
  return (
    <>
    <InAppNotice />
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
    </>
  );
}

function noop() { return () => {}; }

export function AgeQuestion({ onAnswer, title = "Before you sign in", titleZh = "登入之前", busy = false }) {
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const { year: thisYear } = sgNow();
  const years = Array.from({ length: 111 }, (_, i) => thisYear - i);
  const ok = validBirth(Number(year), Number(month));

  const selectStyle = { width: "100%", minHeight: 56, fontSize: "1.125rem", padding: "0 10px", borderRadius: "var(--radius-sharp)", border: "2px solid #E3D7C3", background: "var(--folio)", fontFamily: "inherit" };
  return (
    <form
      onSubmit={e => { e.preventDefault(); if (ok) onAnswer({ birthYear: Number(year), birthMonth: Number(month) }); }}
      style={{ textAlign: "left" }}
    >
      <div style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: 8, color: "#1B1511", lineHeight: 1.4 }}><span lang="zh-Hans" style={zh}>{titleZh}</span>{title}</div>
      <p style={{ fontSize: "1.125rem", color: "#1B1511", margin: "0 0 14px", lineHeight: 1.5 }}><span lang="zh-Hans" style={zh}>您是哪年哪月出生的？</span>What&apos;s your month and year of birth?</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
        <label style={{ fontSize: "1rem", fontWeight: 600, color: "#5E4F3E" }}>
          <span><span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)" }}>月份</span> Month</span>
          <select value={month} onChange={e => setMonth(e.target.value)} style={{ ...selectStyle, marginTop: 6 }}>
            <option value="">月份 Month</option>
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{i + 1}月 {m}</option>)}
          </select>
        </label>
        <label style={{ fontSize: "1rem", fontWeight: 600, color: "#5E4F3E" }}>
          <span><span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)" }}>年份</span> Year</span>
          <select value={year} onChange={e => setYear(e.target.value)} style={{ ...selectStyle, marginTop: 6 }}>
            <option value="">年份 Year</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
      </div>
      <button type="submit" className="btn-primary" disabled={!ok || busy} style={{ width: "100%", minHeight: 56, fontSize: "1.125rem", opacity: ok && !busy ? 1 : 0.6 }}>
        {busy ? <><span lang="zh-Hans">正在保存…</span> Saving…</> : <><span lang="zh-Hans">继续</span> Continue</>}
      </button>
      <p style={{ fontSize: "1rem", lineHeight: 1.5, color: "#5E4F3E", margin: "14px 0 0" }}>
        <span lang="zh-Hans" style={{ ...zh, marginBottom: 6 }}>我们只保存出生的年份和月份，不会给其他会员看。我们用它来保护年纪小的学习者。如果您已满18岁，登入的会员会看到您的年龄段，例如 25–34 岁。</span>
        We keep only the month and year, and never show them to other members. We use them to keep younger learners safe.
        If you&apos;re 18 or over, signed-in members see an age group, such as 25–34.{" "}
        <Link href="/privacy"><span lang="zh-Hans">隐私说明</span> Privacy</Link>
      </p>
    </form>
  );
}

export function Under13Note() {
  return (
    <div style={{ textAlign: "left" }}>
      <div style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: 8, color: "#1B1511", lineHeight: 1.4 }}><span lang="zh-Hans" style={zh}>不用账户也可以学</span>You don&apos;t need an account</div>
      <p style={{ fontSize: "1.0625rem", lineHeight: 1.6, color: "#5E4F3E", margin: "0 0 16px" }}>
        <span lang="zh-Hans" style={{ ...zh, marginBottom: 6 }}>不用登入，就可以使用“学习”和“词典”里的所有内容。你的学习进度会保存在这个设备上。等你长大一些，可以问问爸爸妈妈，能不能开账户录下你的声音。</span>
        You can use everything in Learn and the Dictionary without signing in. Your progress is saved on this device.
        When you&apos;re older, ask a parent about making an account to record your voice.
      </p>
      <div style={{ display: "grid", gap: 10 }}>
        <Link href="/learn" className="btn-primary" style={{ textDecoration: "none", minHeight: 56, fontSize: "1.0625rem", display: "flex", alignItems: "center", justifyContent: "center" }}><span lang="zh-Hans" style={{ marginRight: 6 }}>开始学习</span>Start learning</Link>
        <Link href="/dictionary" className="btn-secondary" style={{ textDecoration: "none", minHeight: 56, fontSize: "1.0625rem", display: "flex", alignItems: "center", justifyContent: "center" }}><span lang="zh-Hans" style={{ marginRight: 6 }}>打开词典</span>Open the dictionary</Link>
      </div>
    </div>
  );
}
