'use client';

import { useState } from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { relativeTime } from "@/lib/time";
import { ensureGuidelines } from "@/lib/guidelines";
import { ReportButton } from "@/components/SafetyActions";

// Collapsed "💬 N" button that expands into an inline comment thread for one
// dictionary word. `count` is the bulk-fetched count from the parent
// (dictionary page); the full list is only fetched once expanded.
export default function WordComments({ wordId, dialect, count = 0 }) {
  const { currentUser, showToast } = useApp();
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState(null);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [localCount, setLocalCount] = useState(count);

  function toggleOpen() {
    const next = !open;
    setOpen(next);
    if (next && comments === null) {
      setLoading(true);
      const token = localStorage.getItem("auth_token");
      fetch(`/api/comments?wordId=${encodeURIComponent(wordId)}`, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(data => setComments(Array.isArray(data) ? data : []))
        .catch(() => setComments([]))
        .finally(() => setLoading(false));
    }
  }

  async function post() {
    const trimmed = draft.trim();
    if (trimmed.length < 3) { showToast("Comment is too short", "error"); return; }
    if (!currentUser) { showToast("Sign in to leave a comment", "error"); return; }
    if (!(await ensureGuidelines(currentUser.id))) return;
    const token = localStorage.getItem("auth_token");
    setPosting(true);
    fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ wordId, dialect, body: trimmed }),
    })
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) { showToast(data.error || "Failed to post comment", "error"); return; }
        setComments(prev => [...(prev || []), data]);
        setLocalCount(c => c + 1);
        setDraft("");
      })
      .catch(() => showToast("Network error — please try again", "error"))
      .finally(() => setPosting(false));
  }

  function remove(id) {
    const token = localStorage.getItem("auth_token");
    fetch(`/api/comments/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) { showToast(data.error || "Failed to delete comment", "error"); return; }
        setComments(prev => prev.filter(c => c.id !== id));
        setLocalCount(c => Math.max(0, c - 1));
      })
      .catch(() => showToast("Network error — please try again", "error"));
  }

  const isCustodian = currentUser?.custodianDialects?.includes(dialect) || currentUser?.accountType === 'admin';

  return (
    <div>
      <button type="button" onClick={toggleOpen} aria-expanded={open}
        style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.875rem", color: "#6E5B46", fontWeight: 600, padding: "0 8px", minHeight: 48, fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: 4 }}>
        <MessageSquare size={16} aria-hidden /> {localCount > 0 ? `${localCount} comment${localCount === 1 ? '' : 's'}` : 'Comment'}
      </button>

      {open && (
        <div style={{ marginTop: 8, padding: "12px 14px", background: "#F4EDE1", borderRadius: "var(--radius-sharp)", border: "1px solid #EBE1CF" }}>
          {loading ? (
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>Loading…</div>
          ) : comments && comments.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 10 }}>
              {comments.map(c => (
                <div key={c.id} style={{ fontSize: "0.875rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                    <div>
                      {c.authorLinkable === false
                        ? <span style={{ fontWeight: 700, color: "#1B1511" }}>{c.authorName}</span>
                        : <Link prefetch={false} href={`/member/${c.authorId}`} style={{ fontWeight: 700, color: "#1B1511", textDecoration: "none" }}>{c.authorName}</Link>}
                      <span style={{ color: "var(--color-text-muted)", marginLeft: 6 }}>{relativeTime(c.createdAt)}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                      {currentUser?.id !== c.authorId && (
                        <ReportButton targetType="comment" targetId={c.id} what="this comment" style={{ minHeight: 44 }} />
                      )}
                      {(currentUser?.id === c.authorId || isCustodian) && (
                        <button onClick={() => remove(c.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#A3271F", fontSize: "0.875rem", fontFamily: "inherit", padding: "0 8px", minHeight: 44 }}>
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                  <div style={{ color: "#1B1511", marginTop: 3, lineHeight: 1.5 }}>{c.body}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: 10 }}>No comments yet.</div>
          )}

          {currentUser ? (
            <div style={{ display: "flex", gap: 8 }}>
              <input value={draft} onChange={e => setDraft(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !posting) post(); }}
                placeholder="Share a memory, correction, or usage note…" aria-label="Your comment" className="input" style={{ flex: 1, minWidth: 0, minHeight: 44, fontSize: "1rem" }} />
              <button onClick={post} disabled={posting}
                style={{ padding: "0 14px", minHeight: 44, borderRadius: "var(--radius-sharp)", background: "#1B1511", color: "#F4EDE1", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: posting ? "default" : "pointer", fontFamily: "inherit", opacity: posting ? 0.6 : 1 }}>
                Post
              </button>
            </div>
          ) : (
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
              <Link href={`/signin?next=${encodeURIComponent(`/dictionary?word=${encodeURIComponent(wordId)}`)}`} style={{ color: "#A3271F", fontWeight: 600, display: "inline-flex", alignItems: "center", minHeight: 44 }}>
                Sign in to leave a comment
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
