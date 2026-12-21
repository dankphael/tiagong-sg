import { query } from "@/lib/db";
import { SG_TODAY } from "@/lib/streak";
import { cleanReferralLabel } from "@/lib/referralLabels";

// Adds one to today's total (Singapore date) for a referral label. Only
// totals are stored: no person, account, IP, cookie or device. Never
// throws: a counting failure must not break a visit or a sign-up.
const COLUMNS = { visit: "visits", signup: "signups", recording: "recordings" };

export async function countReferral(rawLabel, kind) {
  const label = cleanReferralLabel(rawLabel);
  const column = Object.hasOwn(COLUMNS, kind) ? COLUMNS[kind] : null;
  if (!label || !column) return;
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
