// The consent note (elder-first plan, 2026-12-21): how recordings are used,
// which name shows, and how to delete.
// - short: one line beside every Record button.
// - full: on /signin, and once before a member's first recording.
//
// English: the CMO's text (PR #97, ops/marketing/elder-first-copy.md §2),
// changed only where it promised something the app doesn't do yet:
//   - recordings go public straight away today (a checker can remove
//     them); "a checker listens first" comes with the review queue;
//   - the name shown is the profile name or a nickname; "nothing at all"
//     comes with the alias option (plan item 5);
//   - delete is "tap Delete on it" (#93), not "from your profile";
//   - "We never" keeps only what /privacy says: no selling, no adverts.
//     Vercel and Supabase host the data, so "never share it with other
//     companies" is not used.
// Update each line when its feature goes live.
//
// 中文: empty until the CLO supplies it. An empty string shows nothing.
export const CONSENT_COPY = {
  short: {
    en: "Your recording helps teach the dialect. It shows with your profile name or a nickname, and you can delete it any time.",
    zh: "", // CLO
  },
  full: {
    title: { en: "Before you record", zh: "" /* CLO */ },
    items: [
      {
        label: { en: "What we do with it:", zh: "" /* CLO */ },
        text: { en: "we keep your voice recording so people can hear how the word is really said. It's public: anyone using tiagongSG can hear it. A checker can remove it if something is wrong.", zh: "" },
      },
      {
        label: { en: "Your name:", zh: "" },
        text: { en: "we show the name on your profile. You can change it to a nickname any time.", zh: "" },
      },
      {
        label: { en: "Deleting:", zh: "" },
        text: { en: "you can delete any of your recordings yourself, any time: tap Delete on it. Or email [project email] and we'll do it for you.", zh: "" },
      },
      {
        label: { en: "We never", zh: "" },
        text: { en: "sell your voice or use it for adverts.", zh: "" },
      },
      {
        label: { en: "Under 18?", zh: "" },
        text: { en: "Ask a parent first.", zh: "" },
      },
    ],
    button: { en: "I understand, start recording", zh: "" /* CLO */ },
  },
};
