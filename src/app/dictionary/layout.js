import { buildMetadata } from "@/lib/pageMetadata";
import { preloadDictionary } from "@/lib/dictionaryUrl";

export const metadata = buildMetadata({
  title: "Hokkien, Cantonese & Teochew Dictionary",
  description: "Look up Hokkien, Teochew, Cantonese, Hakka and Hainanese words by English, Chinese or romanisation, and add how your family says them.",
  path: "/dictionary",
});

export default function DictionaryLayout({ children }) {
  preloadDictionary();
  return children;
}
