'use client';

import { useState } from "react";
import { bigButton } from "@/components/check/BigRecorder";

// Family link, when the microphone doesn't work: how to turn it on (menu
// names from Apple's and Google's help pages, Dec 2026) and a Copy link
// button. The link carries the private token, so it only ever goes to the
// clipboard or onto this screen: never log it or send it anywhere.
// kind: "blocked" (permission refused) | "unsupported" (can't record here).
const zh = { display: "block", fontFamily: "var(--font-chinese)" };
const REOPEN = ["关掉这个网页，再打开链接。", "Close this page and open the link again."];
const STEPS = {
  ios: ["iPhone", [
    ["打开“设置”，按“App”，再按“Safari 浏览器”，再按“麦克风”，选“允许”。", "Open Settings, then Apps, then Safari, then Microphone. Choose Allow."],
    REOPEN,
  ]],
  android: ["Android (Chrome)", [
    ["按右上角的 ⋮，按“设置”，再按“网站设置”，再按“麦克风”。在“已屏蔽”下面按 tiagongsg.com，选“允许”。", "Tap ⋮, then Settings, then Site settings, then Microphone. Under Blocked, tap tiagongsg.com and choose Allow."],
    REOPEN,
  ]],
};

// Only this phone's steps when we can tell; otherwise both.
function phones() {
  const ua = navigator.userAgent || "";
  if (/Android/i.test(ua)) return ["android"];
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return ["ios"];
  return ["ios", "android"];
}

export default function MicHelp({ kind, scale = 1 }) {
  const [copied, setCopied] = useState(null); // true | false (couldn't copy)
  const text = { fontSize: 18 * scale, lineHeight: 1.5, color: "#1B1511", margin: 0 };
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div role="alert" style={{ background: "white", border: "2px solid #CDBFA8", borderRadius: 16, padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
      {kind === "blocked" ? (
        <>
          <p style={{ ...text, fontWeight: 700 }}><span style={zh}>这个网页还不能使用麦克风。请这样打开：</span>The microphone is off for this page. Here&apos;s how to turn it on:</p>
          {phones().map(p => (
            <div key={p}>
              <p style={{ ...text, fontWeight: 700 }}>{STEPS[p][0]}</p>
              <ol style={{ ...text, paddingLeft: 26, display: "flex", flexDirection: "column", gap: 8 }}>
                {STEPS[p][1].map(([c, e]) => <li key={e}><span style={zh}>{c}</span>{e}</li>)}
              </ol>
            </div>
          ))}
        </>
      ) : (
        <p style={{ ...text, fontWeight: 700 }}><span style={zh}>这里不能录音。请复制链接，用 Safari 或 Chrome 打开。</span>This phone can&apos;t record here. Copy the link and open it in Safari or Chrome.</p>
      )}
      <button type="button" onClick={copy} style={{ ...bigButton, minHeight: 56, fontSize: "1.25rem", background: "white", color: "#1B1511", border: "2px solid #CDBFA8" }}>
        {copied ? "✓ 已复制 Copied" : "复制链接 Copy link"}
      </button>
      {copied === false && (
        <input readOnly value={window.location.href} aria-label="Link" onFocus={e => e.target.select()}
          style={{ fontSize: "1rem", minHeight: 48, width: "100%", padding: "8px 10px", border: "1px solid #CDBFA8", borderRadius: 10 }} />
      )}
    </div>
  );
}
