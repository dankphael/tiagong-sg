import { publicName, linksToProfile } from "@/lib/publicName";

// The credit on one public contribution: { name, userId }. Every public
// place that names a contributor must use this.
// - Family-link and guest recordings: the speaker isn't the account the
//   clip is filed under, so the credit saved at approval is shown as it is
//   ("A tiagongSG family") and no member id is given, or it would name the
//   link maker.
// - Everything else: the member's current public-credit choice.
// Needs from the query: family_link_id, clip_source (payload->>'source' of
// the contribution), member_id, contributor_name, and the member's name and
// creditColumns().
export function publicCredit(row, fallback = "A community member", { signedIn = false } = {}) {
  if (row.family_link_id || row.clip_source === "family_link" || row.clip_source === "guest") {
    return { name: row.contributor_name || "A tiagongSG family", userId: null };
  }
  // The member's account is gone: don't show the name saved back then.
  if (!row.member_id) return { name: fallback, userId: null };
  return { name: publicName(row, fallback, { signedIn }), userId: linksToProfile(row) ? row.member_id : null };
}
