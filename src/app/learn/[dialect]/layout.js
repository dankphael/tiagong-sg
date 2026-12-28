import { buildMetadata } from "@/lib/pageMetadata";
import { dialects } from "@/data/staticData";
import { preloadDictionary } from "@/lib/dictionaryUrl";

export async function generateMetadata({ params }) {
  const { dialect: dialectId } = await params;
  const dialect = dialects.find(d => d.id === dialectId);
  if (!dialect) {
    return buildMetadata({
      title: "Learn a Dialect",
      description: "Pick a dialect to begin flashcards, fill-in-the-blank exercises and a daily challenge.",
      path: "/learn",
    });
  }
  return buildMetadata({
    title: `Learn ${dialect.name}`,
    description: `Learn ${dialect.name} the way Singapore speaks it: greetings, family, food and hawker words, with flashcards, quizzes and a daily challenge. Free.`,
    path: `/learn/${dialect.id}`,
  });
}

export default function LearnDialectLayout({ children }) {
  preloadDictionary();
  return children;
}
