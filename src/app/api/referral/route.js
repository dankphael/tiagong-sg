import { countReferral } from "@/lib/referral";
import { cleanReferralLabel } from "@/lib/referralLabels";

// POST {label}: one visit arrived with ?from=<label>. Counted as a daily
// total only; nothing about the visitor is read or kept. Sign-ups are
// counted by /api/auth/google when the account is created.
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|headless/i;

export async function POST(req) {
  let label = null;
  try {
    label = cleanReferralLabel((await req.json())?.label);
  } catch {
    // empty or malformed body: nothing to count
  }
  if (label && !BOT.test(req.headers.get("user-agent") || "")) {
    await countReferral(label, "visit");
  }
  return new Response(null, { status: 204 });
}
