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

// The card's words, for components/NameCard.js.
export const NAME_NOTE = {
  now: { en: "This is how your name shows to others:", zh: "别人会看到这个名字：" },
  change: { en: "Change", zh: "更改" },
  right: { en: "Looks right", zh: "没错，不用改" },
  first: { en: "Name people will see", zh: "别人会看到的名字" },
  save: { en: "Save", zh: "保存" },
  failed: { en: "We couldn't save this. Please try again.", zh: "没有保存。请再试一次。" },
  saved: "已经保存。Saved.",
};
