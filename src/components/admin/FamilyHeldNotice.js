'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";

// /admin: family-link recordings waiting for review, against the site-wide
// cap (ops/tech/family-link.md). Warns at 80%; at the cap, speakers are
// asked to try again in a few days.
export default function FamilyHeldNotice({ status: propStatus, warnOnly = false }) {
  const [fetched, setFetched] = useState(null);

  useEffect(() => {
    if (propStatus !== undefined) return;
    let live = true;
    fetch("/api/admin/family-held", { headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (live) setFetched(d); })
      .catch(() => {});
    return () => { live = false; };
  }, [propStatus]);

  const s = propStatus !== undefined ? propStatus : fetched;
  if (!s) return null;
  const warn = s.held >= s.cap * 0.8;
  if (warnOnly && !warn) return null;

  return (
    <div role={warn ? "alert" : undefined} className={`adm-held-alert${warn ? " is-warn" : ""}`}>
      <div className="adm-held-alert-body">
        {warn && <AlertTriangle size={18} aria-hidden className="adm-held-alert-icon" />}
        <div>
          <strong>Held recordings queue: {s.held} of {s.cap}.</strong>{" "}
          {s.held >= s.cap
            ? "The queue is full — new guest and private family clips are paused until slots open."
            : warn
              ? "Queue is nearly full. Please review held clips soon."
              : "Family-link and guest recordings waiting for review."}
        </div>
      </div>
      <Link href="/custodian/listen" className="adm-held-alert-link">
        Listen &amp; approve <ArrowRight size={15} aria-hidden />
      </Link>
    </div>
  );
}
