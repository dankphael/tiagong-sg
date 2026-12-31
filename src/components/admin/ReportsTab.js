'use client';

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { CheckCircle2, MessageSquare, ShieldAlert, Trash2, UserX } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { REPORT_REASONS } from "@/lib/reportReasons";
import { relativeTime } from "@/lib/time";

const REASON_LABEL = Object.fromEntries(REPORT_REASONS.map(r => [r.id, r.label]));
const TARGET_LABEL = { comment: "Comment", variant: "Contribution", chat: "Chat", user: "Member" };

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
    const res = await fetch(`/api/admin/reports/${r.id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
    });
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

  if (reports === null) {
    return (
      <div className="adm-list">
        <div className="adm-skeleton-card shimmer" />
        <div className="adm-skeleton-card shimmer" />
      </div>
    );
  }

  return (
    <div className="adm-reports-wrap">
      <div className="adm-reports-bar">
        <div className="adm-safety-note">
          <ShieldAlert size={16} aria-hidden />
          <span>Check twice daily. Child-safety reports come first and are handled the same day.</span>
        </div>
        <label className="adm-toggle-label">
          <input
            type="checkbox"
            checked={showAll}
            onChange={e => setShowAll(e.target.checked)}
            className="adm-toggle-input"
          />
          <span>Show closed reports</span>
        </label>
      </div>

      {reports.length === 0 ? (
        <div className="cust-empty">
          <div className="cust-empty-icon" aria-hidden>
            <CheckCircle2 size={28} />
          </div>
          <h3 className="cust-empty-title">No open reports</h3>
          <p className="cust-empty-desc">
            {showAll ? "No safety reports have been filed." : "The kampung is quiet — no open safety reports right now."}
          </p>
        </div>
      ) : (
        <div className="adm-list">
          {reports.map(r => {
            const child = r.reason === "child_safety";
            const open = r.status === "open";
            return (
              <article
                key={r.id}
                className={`adm-report-card${child ? " is-urgent" : ""}${!open ? " is-closed" : ""}`}
              >
                <div className="adm-report-head">
                  <div className="sub-card-badges">
                    <span className={`sub-type-pill ${child ? "sub-type-pill--vermilion" : "sub-type-pill--ochre"}`}>
                      {REASON_LABEL[r.reason] || r.reason}
                    </span>
                    <span className="adm-target-pill">
                      {TARGET_LABEL[r.targetType] || r.targetType}
                    </span>
                    {!open && <span className="adm-status-pill">{r.status}</span>}
                  </div>
                  <span className="adm-date">{relativeTime(r.createdAt)}</span>
                </div>

                <div className="adm-report-parties">
                  From <strong>{r.reporterName}</strong>
                  {r.targetUserId && (
                    <>
                      {" "}about{" "}
                      <Link href={`/member/${r.targetUserId}`} className="adm-report-link">
                        {r.targetName || `member ${r.targetUserId}`}
                      </Link>
                      {r.reportsAboutUser > 1 && (
                        <span className="adm-repeat-pill">{r.reportsAboutUser} reports total</span>
                      )}
                      {r.targetDeactivated && <span className="adm-tag adm-tag--danger">Deactivated</span>}
                    </>
                  )}
                </div>

                {r.note && (
                  <p className="adm-report-note"><strong>Reporter note:</strong> {r.note}</p>
                )}

                {r.snapshot && (
                  <pre className="adm-snapshot">{r.snapshot}</pre>
                )}

                {chat[r.id] && (
                  <div className="adm-chat-log">
                    {chat[r.id].map(m => (
                      <div key={m.id} className={`adm-chat-msg${m.removed ? " is-removed" : ""}`}>
                        <span className="adm-chat-body">
                          <strong>{m.senderName}:</strong>{" "}
                          {m.type === "meetup_proposal"
                            ? `[meetup: ${m.metadata?.date || ""} at ${m.metadata?.place || ""}]`
                            : m.body}
                          {m.removed && <em> (removed)</em>}
                        </span>
                        {open && !m.removed && (
                          <button
                            type="button"
                            onClick={() => act(r, "remove", { messageId: m.id })}
                            className="adm-mini-btn adm-mini-btn--danger"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {open && (
                  <div className="adm-report-actions">
                    <button type="button" onClick={() => act(r, "dismiss")} className="adm-mini-btn adm-mini-btn--ghost">
                      Dismiss
                    </button>
                    {r.targetType === "chat" ? (
                      !chat[r.id] && (
                        <button type="button" onClick={() => openChat(r)} className="adm-mini-btn adm-mini-btn--danger">
                          <MessageSquare size={15} aria-hidden /> Inspect chat
                        </button>
                      )
                    ) : r.targetType !== "user" && (
                      <button type="button" onClick={() => act(r, "remove")} className="adm-mini-btn adm-mini-btn--danger">
                        <Trash2 size={15} aria-hidden /> Remove {r.targetType === "comment" ? "comment" : "contribution"}
                      </button>
                    )}
                    {r.targetUserId && !r.targetDeactivated && (
                      confirmDeactivate === r.id ? (
                        <div className="adm-confirm-group">
                          <button type="button" onClick={() => setConfirmDeactivate(null)} className="adm-mini-btn adm-mini-btn--ghost">
                            Cancel
                          </button>
                          <button type="button" onClick={() => act(r, "deactivate")} className="adm-mini-btn adm-mini-btn--danger-solid">
                            <UserX size={15} aria-hidden /> Confirm deactivate {r.targetName || "member"}
                          </button>
                        </div>
                      ) : (
                        <button type="button" onClick={() => setConfirmDeactivate(r.id)} className="adm-mini-btn adm-mini-btn--danger">
                          <UserX size={15} aria-hidden /> Deactivate member
                        </button>
                      )
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
