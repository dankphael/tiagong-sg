import { buildMetadata } from "@/lib/pageMetadata";

export const metadata = buildMetadata({
  title: "Singlish Words from Hokkien and Cantonese",
  description: "Walao, paiseh, bojio: everyday Singlish comes from Hokkien, Teochew and Cantonese. See where each phrase comes from and what it means.",
  path: "/singlish",
});

export default function SinglishLayout({ children }) {
  return children;
}
