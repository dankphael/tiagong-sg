import { redirect } from "next/navigation";
import { dialects } from "@/data/staticData";

// /sprint/<dialect> has been absorbed into /contribute's First 100 Words board.
export const dynamicParams = true;
export function generateStaticParams() { return []; }

export default async function SprintPage({ params }) {
  const { dialect } = await params;
  if (dialects.some(d => d.id === dialect)) {
    redirect(`/contribute?dialect=${encodeURIComponent(dialect)}`);
  }
  redirect("/contribute");
}
