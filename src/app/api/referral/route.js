import { countReferral } from "@/lib/referral";
import { cleanReferralLabel } from "@/lib/referralLabels";

// POST {label, kind?}: one visit arrived with ?from=<label>, or (kind
// "recording") one recording was saved in such a visit. Counted as a daily
// total only; nothing about the visitor is read or kept. Sign-ups are
// counted by /api/auth/google when the account is created.
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|headless/i;

export async function POST(req) {
  let label = null;
  let kind = "visit";
  try {
    const body = await req.json();
    label = cleanReferralLabel(body?.label);
    if (body?.kind === "recording") kind = "recording";
  } catch {
    // empty or malformed body: nothing to count
  }
  if (label && !BOT.test(req.headers.get("user-agent") || "")) {
    await countReferral(label, kind);
  }
  return new Response(null, { status: 204 });
}
