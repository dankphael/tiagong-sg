import { buildMetadata } from "@/lib/pageMetadata";

export const metadata = buildMetadata({
  title: "Start Learning",
  description: "Pick a dialect to begin flashcards, fill-in-the-blank exercises and a daily challenge.",
  path: "/learn",
});

export default function LearnLayout({ children }) {
  return children;
}
