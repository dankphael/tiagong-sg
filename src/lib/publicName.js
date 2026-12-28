// The name a member chooses to show in public credits: their first name
// (the default for anyone who hasn't chosen), full name, a nickname, or no
// name. Used everywhere a member's name is shown publicly
// (activity feed, leaderboards, Founding Contributors, recording and
// comment credits, member page). See the 20261221 migration.
// The family name is only ever for signed-in members, even in a full name
// (owner's rule, 2026-12-23): pass { signedIn: true } to get it. Everyone
// else, and anything saved or cached for everyone, gets the first name.

export const CREDIT_MODES = ["first", "full", "alias", "none"];
export const ALIAS_MAX = 40;

// Selects the two columns through to_jsonb(), so a query still works on a
// database where the migration hasn't been applied yet (they read as NULL,
// which means "first", the default). `t` is the users table alias.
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
  return m === "full" ? "full" : "first";
}

export function publicName(row, fallback = "A community member", { signedIn = false } = {}) {
  if (!row) return fallback;
  const mode = creditMode(row);
  if (mode === "none") return fallback;
  if (mode === "alias") return row.credit_alias.trim();
  const last = mode === "full" && signedIn ? row.last_name || "" : "";
  return `${row.first_name || ""} ${last}`.trim() || fallback;
}

// Credits link to the member page for a first or full name. The page itself
// follows the same choice; a nickname or no name isn't linked at all.
export function linksToProfile(row) {
  return ["first", "full"].includes(creditMode(row));
}

// Tidy a nickname from the profile form; null if it's unusable.
export function cleanAlias(s) {
  const t = String(s || "").replace(/\s+/g, " ").trim().slice(0, ALIAS_MAX);
  return t.length >= 2 ? t : null;
}
