// "This is how your name shows": whether this member has answered it. The
// database can't tell "chose first name" from "never chose", so that is
// remembered on this device. Shown in Profile and by components/NameCard.js.
const key = userId => `tg_name_note_seen_${userId}`;

export function nameNoteSeen(userId) {
  try { return localStorage.getItem(key(userId)) === "1"; } catch { return true; }
}
export function markNameNoteSeen(userId) {
  try { localStorage.setItem(key(userId), "1"); } catch { /* private mode */ }
}

// The card's words. English: Engineer, from the Profile note. Chinese: CLO.
export const NAME_NOTE = {
  now: { en: "This is how your name shows to others:", zh: "别人看到您的名字是：" },
  change: { en: "Change", zh: "更改" },
  right: { en: "Looks right", zh: "没有错" },
  save: { en: "Save", zh: "保存" },
  failed: { en: "We couldn't save this. Please try again.", zh: "没能保存，请再试一次。" },
  saved: "已保存。Saved.",
};
