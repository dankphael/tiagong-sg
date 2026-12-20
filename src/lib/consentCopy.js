// The short consent note shown on /signin and beside every Record button
// (elder-first plan, 2026-12-21): how recordings are used, which name
// shows, and how to delete.
//
// PLACEHOLDERS:
// - English: DRAFT by the CTO, for the CMO to replace. It describes only
//   what the app does today; keep it that way.
// - 中文: empty until the CLO supplies it. An empty string shows nothing.
// When the alias / no-name option or review-only recordings go live,
// update both to match.
export const CONSENT_COPY = {
  record: {
    en: "Recordings are public: anyone on tiagongSG can hear yours, with your profile name (change it to a nickname any time). You can delete a recording whenever you like: tap Delete on it.",
    zh: "", // CLO
  },
  signin: {
    en: "If you record your voice, it's shared on tiagongSG for learners, with your profile name or a nickname. You can delete your recordings, or your whole account, any time.",
    zh: "", // CLO
  },
};
