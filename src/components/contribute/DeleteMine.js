'use client';

import { useState } from "react";

// Delete on each row of "Your contributions": asks first, then removes the
// contribution for good, whatever its status (DELETE /api/contributions/[id]).
const zh = { fontFamily: "var(--font-chinese)", marginRight: 6 };
const button = { minHeight: 48, padding: "0 16px", borderRadius: "var(--radius-sharp)", fontSize: "1rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" };
const red = { background: "var(--folio)", color: "#A3271F", border: "1px solid #A3271F80" };

export default function DeleteMine({ id, what, isRecording, earned, onDeleted }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function remove() {
    setBusy(true); setFailed(false);
    try {
      const res = await fetch(`/api/contributions/${id}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      if (!res.ok && res.status !== 404) throw new Error(); // 404: already gone
      onDeleted();
    } catch {
      setFailed(true); setBusy(false);
    }
  }

  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} aria-label={`Delete: ${what}`} style={{ ...button, ...red }}>
        <span lang="zh-Hans" style={zh}>删除</span>Delete
      </button>
    );
  }
  return (
    <div role="alertdialog" aria-labelledby={`del-${id}`} style={{ flex: "1 1 100%", padding: 14, borderRadius: "var(--radius-sharp)", background: "#FDF1EF", border: "2px solid #A3271F" }}>
      <p id={`del-${id}`} style={{ margin: "0 0 12px", fontSize: "1.0625rem", lineHeight: 1.5, color: "#1B1511" }}>
        <strong lang="zh-Hans" style={{ ...zh, display: "block" }}>{isRecording ? "确定要删除这个录音吗？" : "确定要删除吗？"}删除以后不能恢复。</strong>
        <strong>Delete this {isRecording ? "recording" : "contribution"}?</strong>{" "}You can&apos;t get it back.
        {earned > 0 && <> The {earned} points it earned go too.</>}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <button type="button" autoFocus disabled={busy} onClick={() => { setAsking(false); setFailed(false); }}
          style={{ ...button, flex: "1 1 130px", background: "#2F6B5A", color: "white", border: "none" }}>
          <span lang="zh-Hans" style={zh}>不删除</span>Keep it
        </button>
        <button type="button" disabled={busy} onClick={remove} style={{ ...button, ...red, flex: "1 1 130px" }}>
          <span lang="zh-Hans" style={zh}>删除</span>{busy ? "Deleting…" : "Delete"}
        </button>
      </div>
      {failed && <p role="alert" style={{ margin: "10px 0 0", fontSize: "1rem", color: "#A3271F" }}><span lang="zh-Hans" style={zh}>没有删除。请再试一次。</span>Not deleted. Please try again.</p>}
    </div>
  );
}
