'use client';

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { REPORT_REASONS } from "@/lib/reportReasons";
import { relativeTime } from "@/lib/time";

const REASON_LABEL = Object.fromEntries(REPORT_REASONS.map(r => [r.id, r.label]));
const TARGET_LABEL = { comment: "Comment", variant: "Contribution", chat: "Chat", user: "Member" };

const btn = (bg, color, border) => ({
  minHeight: 44, padding: "0 14px", borderRadius: "var(--radius-sharp)", background: bg, color, border: `1px solid ${border}`,
  fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
});

// Admin Reports tab: open reports, child safety first. Actions: Dismiss,
// Remove (the comment, the contribution, or one message of a chat) and
// Deactivate the reported member. See api/admin/reports.
export default function ReportsTab({ onCount }) {
  const { showToast } = useApp();
  const [reports, setReports] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [chat, setChat] = useState({}); // reportId → messages
  const [confirmDeactivate, setConfirmDeactivate] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/reports${showAll ? "?status=all" : ""}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      setReports(list);
      onCount?.(list.filter(r => r.status === "open").length);
    } catch {
      setReports([]);
    }
  }, [showAll, onCount]);

  useEffect(() => { load(); }, [load]);

  async function openChat(r) {
    const res = await fetch(`/api/admin/reports/${r.id}`, { headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { showToast(data.error || "Couldn't load the chat", "error"); return; }
    setChat(c => ({ ...c, [r.id]: data.messages || [] }));
  }

  async function act(r, action, extra = {}) {
    const res = await fetch(`/api/admin/reports/${r.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      body: JSON.stringify({ action, ...extra }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { showToast(data.error || "That didn't work", "error"); return; }
    setConfirmDeactivate(null);
    showToast(action === "dismiss" ? "Report dismissed" : action === "deactivate" ? "Member deactivated" : "Removed", "success");
    if (action === "remove" && r.targetType === "chat") await openChat(r);
    load();
  }

  if (reports === null) return <div style={{ color: "#6E5B46", fontSize: "0.875rem" }}>Loading reports…</div>;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
        <p style={{ fontSize: "0.875rem", color: "#6E5B46", margin: 0, lineHeight: 1.5, flex: "1 1 260px" }}>
          Check at least twice a day. Child-safety reports come first: deal with those the same day.
        </p>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "0.875rem", color: "#5E4F3E", minHeight: 44, cursor: "pointer" }}>
          <input type="checkbox" checked={showAll} onChange={e => setShowAll(e.target.checked)} style={{ width: 20, height: 20 }} />
          Show closed reports too
        </label>
      </div>

      {reports.length === 0 ? (
        <div className="card" style={{ padding: 24, textAlign: "center", color: "#6E5B46", fontSize: "0.9375rem" }}>No open reports.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {reports.map(r => {
            const child = r.reason === "child_safety";
            const open = r.status === "open";
            return (
              <div key={r.id} className="card" style={{ padding: 18, borderLeft: `4px solid ${child ? "#A3271F" : "#E3D7C3"}`, opacity: open ? 1 : 0.7 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                  <div style={{ fontWeight: 700, fontSize: "0.9375rem", color: child ? "#A3271F" : "#1B1511" }}>
                    {REASON_LABEL[r.reason] || r.reason} · {TARGET_LABEL[r.targetType] || r.targetType}
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "#6E5B46" }}>
                    {relativeTime(r.createdAt)}{!open && ` · ${r.status}`}
                  </div>
                </div>
                <div style={{ fontSize: "0.875rem", color: "#5E4F3E", marginBottom: 8, lineHeight: 1.5 }}>
                  From {r.reporterName}
                  {r.targetUserId && (
                    <> about <Link href={`/member/${r.targetUserId}`} style={{ color: "#A3271F", fontWeight: 600 }}>{r.targetName || `member ${r.targetUserId}`}</Link>
                      {r.reportsAboutUser > 1 && <> ({r.reportsAboutUser} reports in all)</>}
                      {r.targetDeactivated && <> · already deactivated</>}
                    </>
                  )}
                </div>
                {r.note && <div style={{ fontSize: "0.875rem", color: "#1B1511", marginBottom: 8 }}><strong>Note:</strong> {r.note}</div>}
                {r.snapshot && (
                  <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "inherit", fontSize: "0.875rem", color: "#1B1511", background: "#F4EDE1", borderRadius: "var(--radius-sharp)", padding: 12, margin: "0 0 10px", maxHeight: 240, overflowY: "auto" }}>
                    {r.snapshot}
                  </pre>
                )}

                {chat[r.id] && (
                  <div style={{ marginBottom: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                    {chat[r.id].map(m => (
                      <div key={m.id} style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", fontSize: "0.875rem", padding: "6px 10px", borderRadius: "var(--radius-sharp)", background: m.removed ? "#FDEDEC" : "white", border: "1px solid #EBE1CF" }}>
                        <span style={{ minWidth: 0, wordBreak: "break-word" }}>
                          <strong>{m.senderName}:</strong>{" "}
                          {m.type === "meetup_proposal" ? `[meetup: ${m.metadata?.date || ""} at ${m.metadata?.place || ""}]` : m.body}
                          {m.removed && <em> (removed)</em>}
                        </span>
                        {open && !m.removed && (
                          <button onClick={() => act(r, "remove", { messageId: m.id })} style={{ ...btn("white", "#A3271F", "#A3271F40"), minHeight: 36, flexShrink: 0 }}>Remove</button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {open && (
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button onClick={() => act(r, "dismiss")} style={btn("white", "#5E4F3E", "#E3D7C3")}>Dismiss</button>
                    {r.targetType === "chat" ? (
                      !chat[r.id] && <button onClick={() => openChat(r)} style={btn("white", "#A3271F", "#A3271F40")}>Open chat to remove a message</button>
                    ) : r.targetType !== "user" && (
                      <button onClick={() => act(r, "remove")} style={btn("white", "#A3271F", "#A3271F40")}>Remove {r.targetType === "comment" ? "comment" : "contribution"}</button>
                    )}
                    {r.targetUserId && !r.targetDeactivated && (
                      confirmDeactivate === r.id ? (
                        <button onClick={() => act(r, "deactivate")} style={btn("#A3271F", "white", "#A3271F")}>Yes, deactivate {r.targetName || "member"}</button>
                      ) : (
                        <button onClick={() => setConfirmDeactivate(r.id)} style={btn("white", "#A3271F", "#A3271F40")}>Deactivate member</button>
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
