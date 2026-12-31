import { CONTACT_EMAIL } from '@/lib/contact';

// The consent note (elder-first plan, 2026-12-21): how recordings are used,
// which name shows, and how to delete.
// - short: one line beside every Record button.
// - full: on /signin, and once before a member's first recording.
//
// English: the CMO's text (PR #97, ops/marketing/elder-first-copy.md §2),
// changed only where it promised something the app doesn't do yet:
//   - recordings go public straight away today (a checker can remove
//     them); "a checker listens first" comes with the review queue;
//   - the name shown is the first name unless the member chose otherwise
//     (#142; ops/marketing/ux-handoff-copy.md section 8);
//   - delete is "tap Delete on it" (#93), not "from your profile";
//   - "We never" keeps only what /privacy says: no selling, no adverts.
//     Vercel and Supabase host the data, so "never share it with other
//     companies" is not used.
// Update each line when its feature goes live.
//
// 中文: the CLO's (2026-12-21), matching the English above. Ask the CLO
// for the matching 中文 whenever an English line changes.
// For members whose recordings only the checkers hear (lib/voice.js). 'age'
// is the CLO's and CMO's /check text (#179) without its Yes/No part.
export const PRIVATE_VOICE = {
  age: {
    en: "Your account doesn't show that you're 18 or over, so only the people checking words can hear the recordings you make now. They won't become public later.",
    zh: "您的账户没有写明您已满18岁，所以您现在录的音，只有检查的人能听到，以后也不会公开。",
    // Profile only.
    more: {
      en: "Any that are already public stay public until you make them private here, or delete them under \"Your contributions\" in Contribute.",
      zh: "以前已经公开的录音会继续公开。如果不想公开，可以按下面的“不再公开我以前的录音”，也可以打开“Contribute”页面，在“Your contributions”下面删除。",
    },
  },
  said_no: {
    en: "You said No to everyone hearing your voice, so only the people checking words can hear your recordings. Recordings you send now won't become public later.",
    zh: "您选了不让大家听到您的声音，所以只有检查的人能听到您的录音。现在发送的录音，以后也不会公开。",
  },
};

export const CONSENT_COPY = {
  short: {
    en: "Your recording helps teach the dialect. It shows your first name, unless you choose another name or no name in your profile. You can delete it any time.",
    zh: "您的录音会用来教大家说方言。录音会显示您的名字，不显示姓氏。您可以在个人资料里改用别的名字，或者不显示名字。您随时可以删除录音。",
  },
  full: {
    title: { en: "Before you record", zh: "录音之前，请先看一看" },
    items: [
      {
        publicOnly: true,
        label: { en: "What we do with it:", zh: "录音做什么用：" },
        text: { en: "we keep your voice recording so people can hear how the word is really said. It's public: anyone using tiagongSG can hear it. A checker can take it down if something is wrong, so it's no longer public.", zh: "我们会保存您的录音，让大家听到这个词真正怎么说。录音是公开的：所有用 tiagongSG 的人都可以听到。如果有问题，检查的人可以把它撤下，不再公开。" },
      },
      {
        publicOnly: true,
        label: { en: "Your name:", zh: "您的名字：" },
        text: { en: "we show your first name. In your profile, you can choose a nickname, no name, or your full name instead. Only signed-in members see a full name. You can change this any time.", zh: "我们会显示您的名字，不显示姓氏。您可以在个人资料里选化名、全名，或者不显示名字，随时都可以改。就算您选了全名，也只有已登入的会员才看得到全名。" },
      },
      {
        label: { en: "Deleting:", zh: "删除：" },
        text: { en: `you can delete any of your recordings yourself, any time: tap Delete on it. Or email ${CONTACT_EMAIL} and we'll do it for you.`, zh: `您随时可以自己删除任何一个录音：在录音上按“删除”就可以。也可以写电邮到 ${CONTACT_EMAIL}，我们帮您删除。` },
      },
      {
        label: { en: "We never", zh: "我们绝不" },
        text: { en: "sell your voice or use it for adverts. Recordings are used only for non-commercial Singapore dialect preservation and community language tools (such as speech-to-text and pronunciation aids for seniors).", zh: "出售您的声音或拿来做广告。录音只用于非商业的新加坡方言传承与公益语言工具（如帮助长辈的语音识别与发音辅助）。" },
      },
      {
        label: { en: "Under 18?", zh: "未满 18 岁？" },
        text: { en: "Ask a parent first.", zh: "请先问父母。" },
      },
    ],
    button: { en: "I understand, start recording", zh: "我明白了，开始录音" },
  },
};
