'use client';

import { useCallback } from "react";
import { useApp } from "@/components/AppProvider";
import { ensureGuidelines } from "@/lib/guidelines";
import { countRecording } from "@/lib/referralClient";

// POSTs a contribution. Resolves to { ok, data } or { ok: false, error }.
export async function postContribution(body) {
  if (body?.type !== "error_flag" && !(await ensureGuidelines())) {
    return { ok: false, error: "Please agree to the community guidelines to share this." };
  }
  const token = localStorage.getItem("auth_token");
  try {
    const res = await fetch("/api/contributions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || `Couldn't submit (${res.status})` };
    if (body.audioData) countRecording();
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}

// Shows the XP a submission paid right away (the server decides the amount,
// see src/lib/contribXp.js) and adds it to the member's running total. The
// first contribution of the day also keeps the streak going. Only one toast
// shows at a time, so `lead` (what just happened) goes in the same message.
export function useContribXpFeedback() {
  const { setXp, showToast, noteStreakDay } = useApp();
  return useCallback((data, label, lead) => {
    const parts = lead ? [lead] : [];
    const xp = data?.xpAwarded || 0;
    if (xp > 0) {
      setXp(x => x + xp);
      parts.push(`+${xp} ${xp === 1 ? "point" : "points"}${label ? `: ${label}` : ""}`);
    }
    if (data?.streak) {
      noteStreakDay(data.streak);
      if (data.streak.extended) {
        const n = data.streak.streak;
        parts.push(`Streak kept: ${n} day${n === 1 ? "" : "s"}`);
      }
    }
    if (parts.length) showToast(parts.join(" · "), "success");
  }, [setXp, showToast, noteStreakDay]);
}

// Lower-case, tone marks and spacing removed, so "Tsia̍h-pá", "tsiah pa"
// and "tsiahpa" all compare equal.
export function foldText(s) {
  return (s || "").normalize("NFD").replace(/[̀-ͯ̍͘]/g, "").toLowerCase().replace(/[\s\-'’.]/g, "");
}
