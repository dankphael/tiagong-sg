import { publicName } from "@/lib/publicName";

// Under the name fields at sign-up and in Edit Profile: how the name will
// show next to this member's recordings, as they type it.
export default function NamePreview({ firstName, lastName, mode = "first", alias = "" }) {
  const name = publicName({
    first_name: (firstName || "").trim(), last_name: (lastName || "").trim(),
    credit_name_mode: mode, credit_alias: alias,
  }, mode === "none" ? "A community member" : "");
  return (
    <div className="name-preview">
      <p>Next to your recordings, people see: <strong>{name || "…"}</strong></p>
      {mode === "first" && <p>Your last name shows only to signed-in members, in the People list.</p>}
    </div>
  );
}
