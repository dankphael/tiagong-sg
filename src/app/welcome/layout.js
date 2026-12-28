import { buildMetadata } from "@/lib/pageMetadata";

export const metadata = buildMetadata({
  title: "Start Here: a 2-minute Tour",
  description: "New to tiagongSG? Pick your family's dialect and learn your first words in two minutes.",
  path: "/welcome",
});

export default function WelcomeLayout({ children }) {
  return children;
}
