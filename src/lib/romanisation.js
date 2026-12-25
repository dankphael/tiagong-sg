// Readable names for the romanisation systems stored in dictionary.json
// (pronunciations[].romanization_system). Unknown values are shown as stored.
const SYSTEM_NAMES = {
  "tai-lo": "Tâi-lô",
  poj: "POJ",
  jyutping: "Jyutping",
  "peng'im": "Peng'im",
  hakka_pinyin: "Hakka Pinyin",
  hainan_pinyin: "Hainanese Pinyin",
  ipa: "IPA",
};

export function romanisationSystemName(system) {
  if (!system) return "";
  return SYSTEM_NAMES[String(system).toLowerCase()] || system;
}
