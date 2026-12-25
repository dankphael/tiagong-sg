// The labels we put on our own links, e.g. tiagongsg.com/?from=ig.
// Only these are counted; anything else in ?from= is ignored.
// To add a partner, add a short lowercase label here (letters, digits, -).
// Spec: ops/marketing/channels.md, "A private referral count".
// "share" marks links members send with "Send to family" on a word.
export const REFERRAL_LABELS = ["ig", "fb", "tiktok", "yt", "wa", "reddit", "poster", "share"];

export function cleanReferralLabel(value) {
  const label = typeof value === "string" ? value.trim().toLowerCase() : "";
  return REFERRAL_LABELS.includes(label) ? label : null;
}

// Where the label waits, in this browser tab only, until the visitor signs
// up (then it's dropped) or closes the tab (then the browser drops it).
export const REFERRAL_SESSION_KEY = "tg_from";

// A second copy that stays after sign-up, so recordings made later in the
// same tab still count. The browser drops it when the tab closes.
export const REFERRAL_RECORDING_KEY = "tg_from_rec";
