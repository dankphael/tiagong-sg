import { buildMetadata } from "@/lib/pageMetadata";

export const metadata = buildMetadata({
  title: "Add a Word or Recording",
  description: "Grew up speaking a dialect? Add a missing word, fix one, or record how it sounds. Everything you add is credited to you.",
  path: "/contribute",
});

export default function ContributeLayout({ children }) {
  return children;
}
