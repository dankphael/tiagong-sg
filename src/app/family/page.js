import { dialects } from "@/data/staticData";
import { chosenWords, wordCards } from "@/lib/familyLink";
import FamilyStart from "@/components/family/FamilyStart";

// /family?dialect=hokkien&words=id1,id2,id3 (design prescription 3.2 A3): a
// member makes a short family link, ready with the dialect and words. The
// words are checked here; if any is wrong, we pick instead and say so.
const image = { url: "/images/family-whatsapp-invite.webp", width: 1344, height: 756, alt: "Two generations' hands resting across a kopitiam table connected by warm golden soundwaves" };
const title = "Record with your family — tiagongSG";
const description = "Make a short link for an older relative. They tap it and say a few words in dialect, without signing in.";
export const metadata = {
  title, description,
  openGraph: { title, description, type: "website", url: "/family", siteName: "tiagongSG", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image.url] },
};

export default async function FamilyPage({ searchParams }) {
  const q = await searchParams;
  const dialect = dialects.some(d => d.id === q.dialect) ? q.dialect : null;
  const asked = typeof q.words === "string" ? q.words.split(",").map(s => s.trim()).filter(Boolean) : [];
  const ids = dialect && asked.length ? chosenWords(asked, dialect) : null;
  const words = ids ? wordCards(ids, dialect).map(({ id, characters, english }) => ({ id, characters, english })) : [];
  return <FamilyStart dialect={dialect} words={words} wordsFailed={asked.length > 0 && !ids} together={q.how === "together"} />;
}
