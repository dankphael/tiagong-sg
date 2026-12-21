import { buildMetadata } from "@/lib/pageMetadata";
import { preloadDictionary } from "@/lib/dictionaryUrl";

export const metadata = buildMetadata({
  title: "Search the Dictionary",
  description: "Search Hokkien, Cantonese, Teochew, Hakka, and Hainanese words, meanings, and pronunciations — community-sourced and always growing.",
  path: "/dictionary",
});

export default function DictionaryLayout({ children }) {
  preloadDictionary();
  return children;
}
