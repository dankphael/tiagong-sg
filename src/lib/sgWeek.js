const SGT_OFFSET_MS = 8 * 60 * 60 * 1000;

// Monday 00:00 Singapore time, `offsetWeeks` weeks back, as a true UTC
// instant. Assumes created_at columns are stored as UTC timestamps (the
// Postgres CURRENT_TIMESTAMP default) — good enough for weekly boards and
// goals, not meant to be to-the-second precise.
export function weekStartUtc(offsetWeeks = 0) {
  const nowSgt = new Date(Date.now() + SGT_OFFSET_MS);
  const day = nowSgt.getUTCDay();
  const diffToMonday = day === 0 ? 6 : day - 1;
  const mondaySgt = Date.UTC(nowSgt.getUTCFullYear(), nowSgt.getUTCMonth(), nowSgt.getUTCDate() - diffToMonday - offsetWeeks * 7, 0, 0, 0);
  return new Date(mondaySgt - SGT_OFFSET_MS);
}
