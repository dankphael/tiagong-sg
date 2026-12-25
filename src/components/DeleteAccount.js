'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "./AppProvider";

// Profile card: delete my account and everything in it. Two plain steps
// (no typing, so it works for everyone): open, then confirm.
export default function DeleteAccount() {
  const { handleLogout, showToast } = useApp();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function confirmDelete() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/users/me", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: JSON.stringify({ confirm: "delete" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not delete the account. Please try again.");
      handleLogout();
      showToast("Your account and everything in it has been deleted.", "success", { keep: true });
      router.replace("/");
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ fontSize: "0.875rem", letterSpacing: 2, color: "#A3271F", textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>
        Delete my account
      </div>
      {!open ? (
        <>
          <p style={{ fontSize: "0.9375rem", lineHeight: 1.6, margin: "0 0 14px" }}>
            Remove your account and everything in it from tiagongSG.
          </p>
          <button type="button" className="btn-secondary" onClick={() => setOpen(true)}
            style={{ width: "100%", minHeight: 48, fontSize: "1rem" }}>
            Delete my account…
          </button>
        </>
      ) : (
        <>
          <p style={{ fontSize: "0.9375rem", lineHeight: 1.6, margin: "0 0 10px" }}><strong>This can&apos;t be undone.</strong> We will delete:</p>
          <ul style={{ fontSize: "0.9375rem", lineHeight: 1.6, margin: "0 0 14px", paddingLeft: 20 }}>
            <li>your profile, points, streak and saved words;</li>
            <li>the words, corrections, examples and recordings you added;</li>
            <li>recordings your family or others made through your links;</li>
            <li>your comments and votes;</li>
            <li>your chats, for you and the people you talked to.</li>
          </ul>
          <p style={{ fontSize: "0.875rem", lineHeight: 1.6, margin: "0 0 14px", color: "var(--color-text-muted)" }}>
            Copies in our encrypted backups disappear within 30 days.
          </p>
          {error && <p role="alert" style={{ fontSize: "0.9375rem", color: "#A3271F", margin: "0 0 12px" }}>{error}</p>}
          <button type="button" onClick={confirmDelete} disabled={busy}
            style={{ width: "100%", minHeight: 48, fontSize: "1rem", fontWeight: 700, color: "white", background: "#A3271F", border: "none", borderRadius: "var(--radius-sharp)", cursor: "pointer", marginBottom: 10 }}>
            {busy ? "Deleting…" : "Yes, delete everything"}
          </button>
          <button type="button" className="btn-secondary" onClick={() => setOpen(false)} disabled={busy}
            style={{ width: "100%", minHeight: 48, fontSize: "1rem" }}>
            Cancel
          </button>
        </>
      )}
    </div>
  );
}
