'use client';

import { useEffect } from "react";
import { cleanReferralLabel, REFERRAL_SESSION_KEY, REFERRAL_RECORDING_KEY } from "@/lib/referralLabels";

// When someone arrives on one of our own links (tiagongsg.com/?from=ig),
// count the visit once, keep the label in this tab only so a sign-up in the
// same visit can be counted too, and take ?from= out of the address bar so
// a link they copy or forward doesn't carry it. Nothing is sent anywhere
// but our own server, and only the label.
export default function ReferralCounter() {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("from")) return;
    const label = cleanReferralLabel(url.searchParams.get("from"));
    url.searchParams.delete("from");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    if (!label) return;
    try { sessionStorage.setItem(REFERRAL_SESSION_KEY, label); sessionStorage.setItem(REFERRAL_RECORDING_KEY, label); } catch { /* private mode */ }
    fetch("/api/referral", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label }),
      keepalive: true,
    }).catch(() => {});
  }, []);
  return null;
}
