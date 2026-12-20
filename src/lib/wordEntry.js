import dictionary from "../../public/dictionary.json";
import { dialects } from "@/data/staticData";

// Server-side lookups into the built-in dictionary for the /word/[id]
// pages, their share images and the sitemap. Words withdrawn from
// dictionary.json (e.g. PR #41's 155) simply aren't found, so their old
// links show the word page's "not in the dictionary" screen.

let byId = null;
function index() {
  if (!byId) byId = new Map((dictionary.words || []).map(w => [w.id, w]));
  return byId;
}

export function allWordIds() {
  return [...index().keys()];
}

export function dictionaryUpdatedAt() {
  const d = new Date(dictionary.metadata?.last_updated || Date.now());
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

// The fields a word page and its share card need, or null.
export function getWord(id) {
  const w = typeof id === "string" ? index().get(id) : null;
  if (!w) return null;
  const dialect = dialects.find(d => d.id === w.dialect);
  const def = w.definitions?.[0] || {};
  const traditional = w.headword?.traditional || "";
  const simplified = w.headword?.simplified || "";
  return {
    id: w.id,
    headword: traditional || simplified,
    simplified: simplified && simplified !== traditional ? simplified : null,
    romanisation: w.headword?.romanized || w.pronunciations?.[0]?.romanization || "",
    meaning: def.english || "",
    mandarin: def.mandarin || "",
    definitions: (w.definitions || []).map(d => ({ english: d.english, mandarin: d.mandarin, examples: d.examples || [] })),
    pronunciations: w.pronunciations || [],
    partOfSpeech: w.part_of_speech || null,
    tags: w.tags || [],
    dialectId: w.dialect,
    dialectName: dialect?.name || w.dialect,
    dialectColor: dialect?.color || "#A3271F",
    dialectSeal: dialect?.seal || "",
    isDraft: !w.verified_by,
  };
}

// e.g. 食飽未 tsia̍h-pá-buē: "Have you eaten yet?" in Hokkien
export function wordTitle(w) {
  return `${[w.headword, w.romanisation].filter(Boolean).join(" ")}: "${w.meaning}" in ${w.dialectName}`;
}

// Under ~155 characters (Google cuts the rest), per the CMO's brief.
export function wordDescription(w, { hasRecording }) {
  const base = hasRecording
    ? "Hear how a Singapore speaker says it, then try it on your family. Free on tiagongSG."
    : "Know how your family says it? Record it and every learner will hear your voice. Free on tiagongSG.";
  return w.isDraft ? `${base} (AI draft: help us check it)` : base;
}

// The message "Send to family" pre-fills.
export function wordShareText(w) {
  return `Do you say it like this? ${[w.headword, w.romanisation].filter(Boolean).join(" ")}: "${w.meaning}" (${w.dialectName}).`;
}
