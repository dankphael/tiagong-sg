import { notFound } from "next/navigation";
import { sprintDialects, sprintData } from "@/lib/sprint";
import { dialects } from "@/data/staticData";
import SprintList from "@/components/sprint/SprintList";

// /sprint/<dialect>: the 100-word sprint for one dialect, with a progress
// bar and every word (tap one to record it). Elder-first plan item 4.
export const dynamicParams = true;
export function generateStaticParams() { return []; }

export async function generateMetadata({ params }) {
  const { dialect } = await params;
  const d = dialects.find(x => x.id === dialect);
  return { title: `${sprintData()?.title || "First 100 words"}: ${d?.name || dialect} — tiagongSG` };
}

export default async function SprintPage({ params }) {
  const { dialect } = await params;
  if (!sprintDialects().includes(dialect)) notFound();
  const d = dialects.find(x => x.id === dialect);
  return <SprintList dialect={{ id: dialect, name: d?.name || dialect, chinese: d?.chinese || "" }} title={sprintData()?.title || ""} categories={sprintData()?.categories || {}} />;
}
