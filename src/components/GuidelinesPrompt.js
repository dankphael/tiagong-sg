'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useModalA11y } from "@/lib/useModalA11y";
import { GUIDELINES_EVENT } from "@/lib/guidelines";

// The panel behind ensureGuidelines(): community guidelines plus the "stay
// safe online" reminder, shown once per account before the first comment,
// contribution, connection request or message. Text follows Community's
// draft guidelines (ops/community/guidelines.md) and child-safety.md; the
// Chinese is the CLO's.
const zh = { fontFamily: "var(--font-chinese)", display: "block" };
const link = { color: "#A3271F", fontWeight: 600 };
const RULES = [
  [<><strong>待人友善。</strong> 纠正别人时要温和。不要骂人，也不要取笑口音。</>,
    <><strong>Be kind.</strong> Correct gently. No insults or mocking of accents.</>],
  [<><strong>保护个人资料。</strong> 留言或发信息时，千万不要写电话号码、住址、学校、身份证号码（NRIC）、银行资料或密码。</>,
    <><strong>Keep your details private.</strong> Never share your phone number, address, school, NRIC, bank details or passwords, in comments or messages.</>],
  [<><strong>千万不要汇钱</strong>给在这里认识的人。</>,
    <><strong>Never send money</strong> to anyone you met here.</>],
  [<><strong>要见面吗？</strong> 请约在公共场所，并告诉家人您要去哪里。未满18岁，必须先让父母知道并同意。</>,
    <><strong>Meeting up?</strong> Meet in a public place and tell your family where you&apos;re going. Under 18? A parent must know and agree first.</>],
  [<><strong>只录同意录音的人</strong>，绝对不可以录未满13岁的孩子。大多数录音是公开的，请先告诉对方。</>,
    <><strong>Record only people who agree</strong>, and never a child under 13. Most recordings are public, so tell them that first.</>],
  [<><strong>觉得不对劲？</strong> 请按 <strong>Report</strong>（举报）或 <strong>Block</strong>（屏蔽）。每个举报我们都会看，有关孩子的先看。</>,
    <><strong>Something feels wrong?</strong> Use <strong>Report</strong> or <strong>Block</strong>. We read every report, and reports about children first.</>],
];

export default function GuidelinesPrompt() {
  const [pending, setPending] = useState(null); // { userId, resolve }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    function onAsk(e) {
      setPending(prev => {
        // Already showing: the earlier caller's answer counts for both.
        if (prev) {
          const first = prev.resolve;
          return { ...prev, resolve: ok => { first(ok); e.detail.resolve(ok); } };
        }
        return e.detail;
      });
      setError(null);
    }
    window.addEventListener(GUIDELINES_EVENT, onAsk);
    return () => window.removeEventListener(GUIDELINES_EVENT, onAsk);
  }, []);

  function close(ok) {
    pending?.resolve(ok);
    setPending(null);
    setSaving(false);
  }

  const { containerRef, titleId } = useModalA11y(() => close(false), { active: !!pending, focusPanel: true });

  async function agree() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/users/guidelines", {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      if (!res.ok) throw new Error();
      close(true);
    } catch {
      setSaving(false);
      setError(true);
    }
  }

  if (!pending) return null;

  const item = { margin: "0 0 14px", fontSize: "1rem", lineHeight: 1.55, color: "#1B1511" };
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 110, display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(12px, 4vw, 24px)" }}
      onClick={() => close(false)}>
      <div ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        style={{ background: "var(--folio)", borderRadius: "var(--radius-sharp)", padding: "clamp(20px, 5vw, 28px)", maxWidth: 480, width: "100%", maxHeight: "88vh", overflowY: "auto", outline: "none" }}
        onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <ShieldCheck size={24} color="#2F6B5A" aria-hidden="true" />
          <h2 id={titleId} style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", color: "#1B1511", margin: 0 }}><span lang="zh-Hans" style={zh}>开始之前，请先看一看</span>Before you start</h2>
        </div>
        <p style={{ fontSize: "1rem", color: "#5E4F3E", margin: "0 0 14px", lineHeight: 1.5 }}>
          <span lang="zh-Hans" style={zh}>tiagongSG 是给祖孙三代一起用的。请帮我们让这里温暖又安全。</span>
          tiagongSG is for grandparents, parents and grandchildren. Please help keep it warm and safe.
        </p>

        <ul style={{ paddingLeft: 20, margin: "0 0 14px" }}>
          {RULES.map(([cn, en], i) => (
            <li key={i} style={item}><span lang="zh-Hans" style={zh}>{cn}</span>{en}</li>
          ))}
        </ul>

        <p style={{ fontSize: "1rem", color: "#5E4F3E", margin: "0 0 14px", lineHeight: 1.5 }}>
          <span lang="zh-Hans" style={zh}>
            按“我同意”，就表示您接受<Link href="/terms" target="_blank" style={link}>使用条款</Link>（您加的内容仍然是您的；您允许我们展示出来，让大家学习）。<Link href="/privacy" target="_blank" style={link}>隐私说明</Link>写明我们保存哪些资料。这两页目前只有英文。
          </span>
          By tapping <strong>I agree</strong> you accept our{" "}
          <Link href="/terms" target="_blank" style={link}>terms of use</Link>{" "}
          (what you add stays yours; you let us show it so learners can learn). Our{" "}
          <Link href="/privacy" target="_blank" style={link}>privacy policy</Link> says what we keep.
        </p>

        {error && <div role="alert" style={{ fontSize: "0.875rem", color: "#A3271F", marginBottom: 10 }}><span lang="zh-Hans" style={zh}>没有保存。请检查网络，再试一次。</span>Couldn&apos;t save. Please check your connection and try again.</div>}

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button onClick={() => close(false)}
            style={{ flex: "1 1 120px", minHeight: 48, borderRadius: "var(--radius-sharp)", background: "var(--folio)", border: "1px solid #E3D7C3", fontSize: "0.9375rem", color: "#5E4F3E", cursor: "pointer", fontFamily: "inherit" }}>
            <span lang="zh-Hans" style={zh}>以后再说</span>Not now
          </button>
          <button onClick={agree} disabled={saving}
            style={{ flex: "2 1 180px", minHeight: 48, borderRadius: "var(--radius-sharp)", background: "var(--vermilion)", color: "var(--folio)", border: "none", fontSize: "0.9375rem", fontWeight: 700, cursor: saving ? "default" : "pointer", fontFamily: "inherit", opacity: saving ? 0.6 : 1 }}>
            <span lang="zh-Hans" style={zh}>{saving ? "正在保存…" : "我同意"}</span>{saving ? "Saving…" : "I agree"}
          </button>
        </div>
      </div>
    </div>
  );
}
