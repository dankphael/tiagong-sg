import { buildMetadata } from "@/lib/pageMetadata";

export const metadata = buildMetadata({
  title: "How we write dialects",
  description: "How tiagongSG writes Hokkien, Cantonese, Teochew, Hakka and Hainanese words: characters, one spelling system per dialect, and what AI draft, Unchecked and Checked mean.",
  path: "/how-we-write",
});

export default function HowWeWriteLayout({ children }) {
  return children;
}
