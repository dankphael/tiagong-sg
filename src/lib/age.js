// Age from the neutral age screen (birth month + year only; we never ask
// for the day). Used by the sign-in age screen, the server checks and the
// people list. Owner decision 2026-12-20 (via the GM): under 13 learn
// without an account; 13–17 are hidden from the people list, can't be sent
// connection requests and can't be part of meetup suggestions.
//
// With only a month, someone whose birthday month is the current month may
// or may not have had their birthday yet; we assume not, so a borderline
// answer counts as the younger age.

export const MIN_ACCOUNT_AGE = 13;
export const ADULT_AGE = 18;

export function ageFromBirth(birthYear, birthMonth, now = sgNow()) {
  const y = Number(birthYear);
  const m = Number(birthMonth);
  if (!validBirth(y, m, now)) return null;
  return now.year - y - (now.month <= m ? 1 : 0);
}

export function validBirth(birthYear, birthMonth, now = sgNow()) {
  const y = Number(birthYear);
  const m = Number(birthMonth);
  if (!Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12) return false;
  if (y < now.year - 120) return false;
  if (y > now.year || (y === now.year && m > now.month)) return false;
  return true;
}

// Today's year and month in Singapore.
export function sgNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-SG", { timeZone: "Asia/Singapore", year: "numeric", month: "numeric" })
    .formatToParts(date);
  return {
    year: Number(parts.find(p => p.type === "year").value),
    month: Number(parts.find(p => p.type === "month").value),
  };
}

// The same rule in SQL, for a users row (optionally aliased). Falls back to
// the old free-typed `age` for members who haven't answered the age screen
// yet. Nothing saves that field any more: the Age box in the profile let
// people type any number. NULL means unknown, which every check treats as "not an adult".
export function ageSql(alias = "") {
  const t = alias ? `${alias}.` : "";
  const sg = `(now() AT TIME ZONE 'Asia/Singapore')`;
  return `(CASE WHEN ${t}birth_year IS NOT NULL
      THEN EXTRACT(YEAR FROM ${sg})::int - ${t}birth_year
           - CASE WHEN EXTRACT(MONTH FROM ${sg})::int <= ${t}birth_month THEN 1 ELSE 0 END
      ELSE ${t}age END)`;
}

// Where this tab keeps the age-screen answer until sign-in sends it to the
// server (sessionStorage), and the device-wide "under 13" note
// (localStorage), so the screen doesn't simply invite a second try.
export const AGE_ANSWER_KEY = "tg_age_answer";
export const UNDER13_KEY = "tg_under13";

export function readAgeAnswer() {
  try {
    const v = JSON.parse(sessionStorage.getItem(AGE_ANSWER_KEY) || "null");
    return v && validBirth(v.birthYear, v.birthMonth) ? v : null;
  } catch {
    return null;
  }
}
