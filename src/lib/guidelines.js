'use client';

// The one-time "community guidelines and staying safe" step before a
// member's first comment, contribution, connection request or message
// (Google Play user-generated content policy and the Families "be safe
// online" reminder). The server enforces it too (428 guidelines_required);
// this asks first so nobody loses what they typed.
//
//   if (!(await ensureGuidelines(currentUser?.id))) return;
//
// Resolves true once the member has agreed (cached per account on this
// device), false if they close the panel. <GuidelinesPrompt /> in the root
// layout shows the panel.

import { TERMS_VERSION } from "@/lib/terms";

export const GUIDELINES_EVENT = "tg:guidelines";
// Per account and terms version, so a new version asks again.
const key = (userId) => `tg_terms_ok_${userId}_${TERMS_VERSION}`;

export function markGuidelinesAccepted(userId) {
  try { localStorage.setItem(key(userId), "1"); } catch { /* private mode */ }
}

// The signed-in member's id, read from the session token (its payload is
// not secret; the server still checks the signature on every request).
function userIdFromToken() {
  try {
    const t = localStorage.getItem("auth_token");
    const part = t?.split(".")[1];
    if (!part) return null;
    return JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))).userId ?? null;
  } catch {
    return null;
  }
}

export async function ensureGuidelines(givenUserId) {
  const userId = givenUserId ?? userIdFromToken();
  if (!userId) return false;
  try { if (localStorage.getItem(key(userId)) === "1") return true; } catch { /* private mode */ }

  // Agreed on another device?
  const token = localStorage.getItem("auth_token");
  try {
    const res = await fetch("/api/users/guidelines", { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.accepted) { markGuidelinesAccepted(userId); return true; }
  } catch { /* offline: ask anyway */ }

  return new Promise(resolve => {
    window.dispatchEvent(new CustomEvent(GUIDELINES_EVENT, {
      detail: {
        userId,
        resolve: (ok) => { if (ok) markGuidelinesAccepted(userId); resolve(ok); },
      },
    }));
  });
}
