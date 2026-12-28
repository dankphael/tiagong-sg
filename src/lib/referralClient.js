import { cleanReferralLabel, REFERRAL_RECORDING_KEY } from "@/lib/referralLabels";

// The label this tab arrived with, or the one a family link carries in
// ?via= (the speaker's phone never had the maker's label).
function currentLabel() {
  const via = cleanReferralLabel(new URLSearchParams(window.location.search).get("via"));
  if (via) return via;
  try { return cleanReferralLabel(sessionStorage.getItem(REFERRAL_RECORDING_KEY)); } catch { return null; }
}

// Call after a recording is saved. Sends only the label, separately from
// the recording, so the server can't tie the two together. Never throws.
export function countRecording() {
  const label = currentLabel();
  if (!label) return;
  fetch("/api/referral", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ label, kind: "recording" }),
    keepalive: true,
  }).catch(() => {});
}

// A family link made in a tab that came from ?from=ig gets ?via=ig, so the
// speaker's recordings count too (and aren't counted as a new visit).
export function withVia(url) {
  const label = currentLabel();
  return label ? `${url}?via=${label}` : url;
}
