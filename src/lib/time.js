// Short relative-time label ("2h ago", "3d ago") for activity feeds and
// comment threads — falls back to a plain date once it's more than a week.
export function relativeTime(iso) {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diffSec = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (diffSec < 60) return "just now";
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// Calendar dates for the daily challenge, in Singapore time ("YYYY-MM-DD").
// toISOString() is UTC, which rolled the day over at 8 am in Singapore.
const SG_DATE = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Singapore", year: "numeric", month: "2-digit", day: "2-digit",
});

export function sgDate(ms = Date.now()) {
  return SG_DATE.format(new Date(ms));
}

export function sgToday() {
  return sgDate();
}

export function sgYesterday() {
  return sgDate(Date.now() - 86_400_000);
}

// "9 Dec", in Singapore time.
export function shortDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-SG", { timeZone: "Asia/Singapore", day: "numeric", month: "short" });
}
