'use client';

import { useState } from "react";
import { useApp } from "./AppProvider";
import { AgeQuestion, Under13Note } from "./AgeGate";
import { UNDER13_KEY } from "@/lib/age";

// Members who signed up before the age screen existed are asked once, on
// their next visit. Until they answer, the people list, connection
// requests and meetups treat them as "age unknown" (not an adult).
export default function BirthdatePrompt() {
  const { currentUser, setCurrentUser, handleLogout } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [tooYoung, setTooYoung] = useState(false);

  if (tooYoung) {
    return (
      <Sheet>
        <Under13Note />
      </Sheet>
    );
  }
  if (!currentUser || currentUser.birthYear) return null;

  async function save({ birthYear, birthMonth }) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/users/birthdate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
        body: JSON.stringify({ birthYear, birthMonth }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403 && data.error === "too_young") {
        try { localStorage.setItem(UNDER13_KEY, "1"); } catch { /* private mode */ }
        handleLogout();
        setTooYoung(true);
        return;
      }
      if (!res.ok) throw new Error(data.error || "Couldn't save. Please try again.");
      setCurrentUser(u => ({ ...u, birthYear, voicePrivate: data.voicePrivate ?? null }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet>
      <AgeQuestion title="One quick question" titleZh="请回答一个问题" onAnswer={save} busy={busy} />
      {error && <p role="alert" style={{ color: "#A3271F", fontSize: "1rem", margin: "10px 0 0" }}>{error}</p>}
      <button type="button" onClick={handleLogout} className="btn-ghost" style={{ marginTop: 8, width: "100%", minHeight: 48, fontSize: "1rem" }}>
        <span lang="zh-Hans">先登出</span> Sign out instead
      </button>
    </Sheet>
  );
}

function Sheet({ children }) {
  return (
    <div role="dialog" aria-modal="true" aria-label="您的出生年月 Your month and year of birth"
      style={{ position: "fixed", inset: 0, background: "rgba(27,21,17,0.55)", zIndex: 1000, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div className="card" style={{ width: "100%", maxWidth: 460, margin: 12, padding: 24, maxHeight: "90vh", overflowY: "auto" }}>
        {children}
      </div>
    </div>
  );
}
