import { buildMetadata } from "@/lib/pageMetadata";

export const metadata = buildMetadata({
  title: "Leaderboard",
  description: "This week's top dialect learners and archive builders on tiagongSG, with a champion for each dialect.",
  path: "/community/leaderboard",
});

export default function LeaderboardLayout({ children }) {
  return children;
}
