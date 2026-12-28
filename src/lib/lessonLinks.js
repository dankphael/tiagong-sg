import { lessons } from "@/data/staticData";
import { staticPhraseId } from "@/lib/wordId";

// Lesson phrases (ids starting "s_") are no longer cards in the dictionary,
// but links to them were shared. Finds the dictionary entry for the same
// word: same dialect, same spelling (capitals, spaces and hyphens ignored).
const plain = (s) => (s || "").toLowerCase().replace(/[\s\-?!.,]/g, "").normalize("NFC");

export function entryForLessonId(id, entries) {
  if (!id?.startsWith("s_")) return null;
  for (const [dialect, topics] of Object.entries(lessons)) {
    for (const [topic, phrases] of Object.entries(topics)) {
      const phrase = phrases.find(p => staticPhraseId(dialect, topic, p.phrase) === id);
      if (!phrase) continue;
      const same = entries.filter(e => e.dialect === dialect && plain(e.phrase) === plain(phrase.phrase));
      return same.find(e => e.chinese === phrase.chinese) || same[0] || null;
    }
  }
  return null;
}
