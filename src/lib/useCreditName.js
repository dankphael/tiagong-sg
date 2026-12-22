'use client';

import { useEffect, useState } from "react";

// The signed-in member's saved choice of public name (see lib/publicName.js).
// `ok` is false until it has loaded, and stays false if it couldn't be read,
// so nothing tells a member how their name shows on a guess.
export function useCreditName(userId) {
  const [credit, setCredit] = useState({ mode: "first", alias: "", ok: false });

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!userId || !token) return;
    let cancelled = false;
    fetch("/api/users/credit-name", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (!cancelled && d) setCredit({ mode: d.mode || "first", alias: d.alias || "", ok: true }); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [userId]);

  return [credit, setCredit];
}
