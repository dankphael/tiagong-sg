import { notFound } from "next/navigation";
import { entryCard } from "@/lib/review";
import { recordableEntry } from "@/lib/recordable";
import { getEntryWithCustodianFixes } from "@/lib/custodianFixesServer";
import { wordPicture } from "@/lib/wordPictures.mjs";
import { dialects } from "@/data/staticData";
import RecordWord from "@/components/record/RecordWord";

// /record/<word id>: open straight to recording one word (elder-first plan
// item 3). Posts and the printed QR sheet link here. Signed-in members
// record as usual; anyone else can record this one word as a guest, held
// for review (ops/tech/family-link.md "Guest recordings").
export const dynamicParams = true;
export function generateStaticParams() { return []; }

export const metadata = {
  title: "录音 Record a word — tiagongSG",
  robots: { index: false, follow: false },
};

export default async function RecordWordPage({ params }) {
  const { id } = await params;
  const rawEntry = recordableEntry(id);
  if (!rawEntry || !(rawEntry.headword?.traditional || rawEntry.headword?.simplified)) notFound();
  const entry = await getEntryWithCustodianFixes(rawEntry);
  const d = dialects.find(x => x.id === entry.dialect);
  const pic = wordPicture(entry.id, entry.definitions?.[0]?.english)?.src || null;
  return (
    <RecordWord
      word={{ ...entryCard(entry), picture: pic }}
      dialect={{ id: entry.dialect, name: d?.name || entry.dialect, chinese: d?.chinese || "", color: d?.color, seal: d?.seal }}
    />
  );
}
