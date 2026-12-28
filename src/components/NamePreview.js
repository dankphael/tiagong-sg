import { publicName } from "@/lib/publicName";

// Under the name fields at sign-up and in Edit Profile: how the name will
// show next to this member's recordings, as they type it.
export default function NamePreview({ firstName, lastName, mode = "first", alias = "", bilingual = false }) {
  const name = publicName({
    first_name: (firstName || "").trim(), last_name: (lastName || "").trim(),
    credit_name_mode: mode, credit_alias: alias,
  }, mode === "none" ? "A community member" : "", { signedIn: true });
  return (
    <div className="name-preview">
      {bilingual && <p lang="zh-Hans" className="signup-zh">您的录音旁边会显示：<strong>{name || "…"}</strong></p>}
      <p>Next to your recordings, {mode === "full" ? "signed-in members" : "people"} see: <strong>{name || "…"}</strong></p>
      {mode === "full" && <p>Anyone who isn&apos;t signed in sees only: <strong>{(firstName || "").trim() || "…"}</strong></p>}
      {bilingual && mode === "first" && <p lang="zh-Hans" className="signup-zh">只有已登入的会员，才能在会员名单里看到您的姓氏。</p>}
      {mode === "first" && <p>Your family name shows only to signed-in members, in the People list.</p>}
    </div>
  );
}
