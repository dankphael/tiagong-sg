import { buildMetadata, NOINDEX } from "@/lib/pageMetadata";

export const metadata = {
  ...buildMetadata({
    title: "Messages",
    description: "Your chats, connection requests and mentorships on tiagongSG.",
    path: "/messages",
  }),
  ...NOINDEX,
};

export default function MessagesLayout({ children }) {
  return children;
}
