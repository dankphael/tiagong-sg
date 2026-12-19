import { query } from "@/lib/db";
import { SG_TODAY } from "@/lib/streak";
import { cleanReferralLabel } from "@/lib/referralLabels";

// Adds one to today's total (Singapore date) for a referral label. Only
// totals are stored: no person, account, IP, cookie or device. Never
// throws: a counting failure must not break a visit or a sign-up.
export async function countReferral(rawLabel, kind) {
  const label = cleanReferralLabel(rawLabel);
  if (!label || (kind !== "visit" && kind !== "signup")) return;
  const column = kind === "visit" ? "visits" : "signups";
  try {
    await query(
      `INSERT INTO referral_daily (day, label, ${column}) VALUES (${SG_TODAY}, $1, 1)
       ON CONFLICT (day, label) DO UPDATE SET ${column} = referral_daily.${column} + 1`,
      [label]
    );
  } catch (error) {
    console.error("Referral count failed:", error.message);
  }
}
