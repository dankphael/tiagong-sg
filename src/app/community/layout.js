import { buildMetadata } from "@/lib/pageMetadata";
import Signboard from "@/components/Signboard";
import CommunityTabs from "@/components/community/CommunityTabs";

export const metadata = buildMetadata({
  title: "Community",
  description: "See what the tiagongSG community is recording, find a Sin Seh or a fellow learner, and check the weekly leaderboard.",
  path: "/community",
});

export default function CommunityLayout({ children }) {
  return (
    <div className="community-page fade-up">
      <Signboard className="page-signboard" chinese="社群" eyebrow="Community" title="The tiagongSG kampung">
        See what everyone is recording, find a Sin Seh or a fellow learner, and keep the dialects alive together.
      </Signboard>
      <CommunityTabs />
      {children}
    </div>
  );
}
