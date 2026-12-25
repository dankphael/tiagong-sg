'use client';

import { useEffect, useState } from "react";
import Link from "next/link";

// /admin: family-link recordings waiting for review, against the site-wide
// cap (ops/tech/family-link.md). Warns at 80%; at the cap, speakers are
// asked to try again in a few days.
export default function FamilyHeldNotice() {
  const [s, setS] = useState(null);
  useEffect(() => {
    let live = true;
    fetch("/api/admin/family-held", { headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (live) setS(d); })
      .catch(() => {});
    return () => { live = false; };
  }, []);
  if (!s) return null;
  const warn = s.held >= s.cap * 0.8;
  return (
    <div role={warn ? "alert" : undefined} style={{
      margin: "0 0 16px", padding: "12px 16px", borderRadius: "var(--radius-sharp)", fontSize: "0.9375rem", lineHeight: 1.5,
      background: warn ? "#FDEDEC" : "#F4EDE1", color: warn ? "#A3271F" : "#5E4F3E", border: `1px solid ${warn ? "#A3271F55" : "#EBE1CF"}`,
    }}>
      <strong>Recordings waiting for review (guests, and family clips for checking only): {s.held} of {s.cap}.</strong>{" "}
      {s.held >= s.cap
        ? "The queue is full: guests, and family speakers who said No to being public, are asked to try again in a few days."
        : warn ? "Nearly full. Please review some soon." : ""}
      {" "}<Link href="/custodian/listen" style={{ color: "inherit", fontWeight: 700, display: "inline-flex", alignItems: "center", minHeight: 44 }}>Listen and approve →</Link>
    </div>
  );
}
