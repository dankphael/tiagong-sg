import { NOINDEX } from "@/lib/pageMetadata";

export const metadata = { title: "Member — tiagongSG", ...NOINDEX };

export default function MemberLayout({ children }) {
  return children;
}
