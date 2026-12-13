import { buildMetadata } from "@/lib/pageMetadata";

export const metadata = {
  ...buildMetadata({
    title: "Messages",
    description: "Your chats, connection requests and mentorships on tiagongSG.",
    path: "/messages",
  }),
  robots: { index: false },
};

export default function MessagesLayout({ children }) {
  return children;
}
