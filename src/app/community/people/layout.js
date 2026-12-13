import { buildMetadata } from "@/lib/pageMetadata";

export const metadata = buildMetadata({
  title: "People",
  description: "Find a Sin Seh (a dialect mentor) or a fellow learner of Hokkien, Cantonese, Teochew, Hakka or Hainanese in Singapore.",
  path: "/community/people",
});

export default function PeopleLayout({ children }) {
  return children;
}
