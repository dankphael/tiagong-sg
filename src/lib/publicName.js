// The name a member chooses to show in public credits: their full name, a
// nickname, or no name. Used everywhere a member's name is shown publicly
// (activity feed, leaderboards, Founding Contributors, recording and
// comment credits, member page). See the 20261221 migration.

export const CREDIT_MODES = ["full", "alias", "none"];
export const ALIAS_MAX = 40;

// Selects the two columns through to_jsonb(), so a query still works on a
// database where the migration hasn't been applied yet (they read as NULL,
// which means "full", today's behaviour). `t` is the users table alias.
// In a GROUP BY query pass { grouped: true }: the values are wrapped in
// MAX() (one value per member anyway) so no grouping rule can reject them.
export function creditColumns(t = "u", { grouped = false } = {}) {
  const col = name => grouped ? `MAX(to_jsonb(${t}) ->> '${name}')` : `to_jsonb(${t}) ->> '${name}'`;
  return `${col("credit_name_mode")} AS credit_name_mode, ${col("credit_alias")} AS credit_alias`;
}

export function creditMode(row) {
  const m = row?.credit_name_mode;
  if (m === "none") return "none";
  if (m === "alias" && (row.credit_alias || "").trim()) return "alias";
  return "full";
}

export function publicName(row, fallback = "A community member") {
  if (!row) return fallback;
  const mode = creditMode(row);
  if (mode === "none") return fallback;
  if (mode === "alias") return row.credit_alias.trim();
  return `${row.first_name || ""} ${row.last_name || ""}`.trim() || fallback;
}

// A member page would show the real name, so only link a credit to it when
// the member shows their full name.
export function linksToProfile(row) {
  return creditMode(row) === "full";
}

// Tidy a nickname from the profile form; null if it's unusable.
export function cleanAlias(s) {
  const t = String(s || "").replace(/\s+/g, " ").trim().slice(0, ALIAS_MAX);
  return t.length >= 2 ? t : null;
}
