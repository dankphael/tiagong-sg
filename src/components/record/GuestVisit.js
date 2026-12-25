'use client';

import { useEffect, useRef, useState } from "react";
import { bigButton } from "@/components/check/BigRecorder";

// Parts of a guest's visit on /record. Wording: the CMO's and CLO's,
// ops/marketing/ux-handoff-copy.md sections 11 and 14.
const INK = "#1B1511";
const RED = "#A3271F";
const outline = { ...bigButton, background: "var(--folio)", color: INK, border: "2px solid #CDBFA8" };

function Two({ zh, en, block = true }) {
  return <><span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)", display: block ? "block" : "inline" }}>{zh}</span>{block ? "" : " "}{en}</>;
}

// A question that opens in place, with two big answers. Moves focus to
// itself and into view.
export function Ask({ title, children, yes, no, onYes, onNo, busy, danger, scale }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);
  const text = { fontSize: 18 * scale, color: INK, lineHeight: 1.45, margin: "0 0 12px" };
  return (
    <div ref={ref} tabIndex={-1} role="group" aria-label={title[1]} style={{ scrollMarginTop: 16, marginTop: 14, padding: 16, borderRadius: "var(--radius-sharp)", background: "var(--folio)", border: "2px solid #2F6B5A" }}>
      <p style={{ ...text, fontWeight: 700 }}><Two zh={title[0]} en={title[1]} /></p>
      {children && <div style={text}>{children}</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <button type="button" onClick={onYes} disabled={busy} style={{ ...bigButton, minHeight: 60, background: danger ? RED : "#2F6B5A", color: "white", fontSize: 20 * scale }}><span><Two zh={yes[0]} en={yes[1]} block={false} /></span></button>
        <button type="button" onClick={onNo} disabled={busy} style={{ ...outline, minHeight: 60, fontSize: 20 * scale }}><span><Two zh={no[0]} en={no[1]} block={false} /></span></button>
      </div>
    </div>
  );
}

// Who will hear this word, with a way to change it for this word only.
export function WhoHears({ yes, onChange, disabled, scale }) {
  const [asking, setAsking] = useState(false);
  const pick = v => { onChange(v); setAsking(false); };
  if (asking) {
    return (
      <Ask scale={scale} title={["可以让大家听到这个录音吗？", "Can everyone hear this word?"]}
        yes={["可以", "Yes"]} no={["不可以", "No"]} busy={disabled} onYes={() => pick(true)} onNo={() => pick(false)}>
        <Two zh="只改这一个词。后面的词还是用您原来的回答。" en="This changes only this word. Your next words keep your first answer." />
      </Ask>
    );
  }
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, background: "var(--folio)", border: "2px solid #EBE1CF", borderRadius: "var(--radius-sharp)", padding: "8px 8px 8px 14px" }}>
      <p role="status" style={{ fontSize: 16 * scale, color: INK, lineHeight: 1.35, margin: 0 }}>
        {yes
          ? <Two zh="检查的人通过后，大家就能听到这个录音。" en="Once it's checked, everyone can hear this word." />
          : <Two zh="只有检查的人能听到这个录音。" en="Only the people checking words can hear this one." />}
      </p>
      <button type="button" disabled={disabled} onClick={() => setAsking(true)} style={{ ...outline, width: "auto", flexShrink: 0, minHeight: 56, padding: "6px 12px", fontSize: 16 * scale }}>
        <span><Two zh="更改" en="Change" /></span>
      </button>
    </div>
  );
}

// The phone changes hands: asks first, and shows the first person's code.
export function SomeoneElse({ code, onYes, disabled, scale }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" disabled={disabled} onClick={() => setAsking(true)}
        style={{ background: "none", border: "none", padding: "8px 4px", minHeight: 48, marginTop: 10, width: "100%", fontSize: 18 * scale, lineHeight: 1.4, color: "#5E4F3E", textDecoration: "underline", textUnderlineOffset: 3, cursor: "pointer", fontFamily: "inherit", textAlign: "center" }}>
        <Two zh="换别人录音？请重新开始" en="Someone else recording? Start again" />
      </button>
    );
  }
  return (
    <Ask scale={scale} title={["现在换别人录音了吗？", "Is someone else recording now?"]} yes={["是，重新开始", "Yes, start again"]} no={["不是，还是我", "No, it's still me"]}
      busy={disabled} onYes={() => { setAsking(false); onYes(); }} onNo={() => setAsking(false)}>
      <Two zh="新来的人要自己同意。我们会再问一次这些问题，也会给一个新的删除码。" en="They need to agree for themselves. We'll ask them the questions again, and they'll get their own delete code." />
      {code && (
        <div style={{ marginTop: 12 }}>
          <Two zh="请先抄下您的删除码：" en="Write down your delete code first:" />
          <strong style={{ display: "block", fontFamily: "monospace", fontSize: "1.25rem", wordBreak: "break-all" }}>{code}</strong>
        </div>
      )}
    </Ask>
  );
}
