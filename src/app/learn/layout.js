import { buildMetadata } from "@/lib/pageMetadata";

export const metadata = buildMetadata({
  title: "Learn a Dialect: Games and Flashcards",
  description: "Daily 10-question challenges, flashcards and fill-in-the-blank in Hokkien, Teochew, Cantonese, Hakka and Hainanese. Free, no ads, made in Singapore.",
  path: "/learn",
});

export default function LearnLayout({ children }) {
  return children;
}
