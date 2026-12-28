import { buildMetadata } from "@/lib/pageMetadata";

export const metadata = buildMetadata({
  title: "About: Why We Built tiagongSG",
  description: "A free, non-commercial project to keep Singapore's Chinese dialects spoken. How words are drafted, checked by speakers and recorded.",
  path: "/about",
});

export default function AboutLayout({ children }) {
  return children;
}
