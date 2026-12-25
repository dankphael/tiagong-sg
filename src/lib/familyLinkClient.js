import { withVia } from "@/lib/referralClient";

// Family links in the browser: shared by /family and Profile. The server
// shows a link's token once; this browser keeps a copy so its maker can copy
// it again while the link is open.
const TOKENS_KEY = "tg_family_tokens";
export const NEUTRAL_CREDIT = "A tiagongSG family";

export const whatsappHref = (url, dialectName) => "https://wa.me/?text=" + encodeURIComponent(
  `Can you help me? Tap this link and say a few words in ${dialectName} for tiagongSG. It only takes a few minutes: ${url}`);

export function readTokens() {
  try { return JSON.parse(localStorage.getItem(TOKENS_KEY) || "{}") || {}; } catch { return {}; }
}
export function authHeaders(json) {
  const h = { Authorization: `Bearer ${localStorage.getItem("auth_token")}` };
  if (json) h["Content-Type"] = "application/json";
  return h;
}

// Makes a link. Returns { link, url } or { error }.
export async function makeFamilyLink(body) {
  try {
    const res = await fetch("/api/family-links", { method: "POST", headers: authHeaders(true), body: JSON.stringify(body) });
    const link = await res.json().catch(() => ({}));
    if (!res.ok) return { error: link.error || "Couldn't make the link. Please try again." };
    try { localStorage.setItem(TOKENS_KEY, JSON.stringify({ ...readTokens(), [link.id]: link.token })); } catch {}
    return { link, url: withVia(`${window.location.origin}${link.path}`) };
  } catch {
    return { error: "Network error. Please try again." };
  }
}
