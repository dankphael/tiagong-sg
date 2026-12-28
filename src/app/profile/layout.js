import { NOINDEX } from "@/lib/pageMetadata";

export const metadata = { title: "Your profile — tiagongSG", ...NOINDEX };

export default function ProfileLayout({ children }) {
  return children;
}
