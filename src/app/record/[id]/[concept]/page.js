import { notFound } from "next/navigation";
import { sprintCard } from "@/lib/sprint";
import { sprintPicture } from "@/lib/sprintPicture";
import { getSprintCardWithCustodianFixes } from "@/lib/custodianFixesServer";
import { dialects } from "@/data/staticData";
import RecordWord from "@/components/record/RecordWord";

// /record/<dialect>/<sprint word id>: record one word from the 100-word
// sprint (CLO list, src/data/sprint/first-100.json), shown with that
// dialect's own characters. Same signed-in and guest rules as
// /record/<word id>.
export const dynamicParams = true;
export function generateStaticParams() { return []; }

export const metadata = {
  title: "录音 Record a word — tiagongSG",
  robots: { index: false, follow: false },
};

export default async function RecordSprintWordPage({ params }) {
  const { id: dialectId, concept } = await params;
  const rawCard = sprintCard(dialectId, concept);
  if (!rawCard) notFound();
  const card = await getSprintCardWithCustodianFixes(dialectId, rawCard);
  const d = dialects.find(x => x.id === dialectId);
  return (
    <RecordWord
      word={{ ...card, picture: sprintPicture(dialectId, card) }}
      dialect={{ id: dialectId, name: d?.name || dialectId, chinese: d?.chinese || "", color: d?.color, seal: d?.seal }}
    />
  );
}
