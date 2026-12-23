import { buildMetadata } from "@/lib/pageMetadata";
import Signboard from "@/components/Signboard";
import CommunityTabs from "@/components/community/CommunityTabs";

export const metadata = buildMetadata({
  title: "Community: Record and Fix Dialect Words",
  description: "See what Singaporeans are adding and recording in Hokkien, Teochew, Cantonese, Hakka and Hainanese, and add your own family's words.",
  path: "/community",
});

export default function CommunityLayout({ children }) {
  return (
    <div className="community-page">
      <Signboard className="page-signboard signboard--compact" chinese="社群" eyebrow="Community" title="The tiagongSG kampung">
        See what everyone is recording, find a Sin Seh or a fellow learner, and keep the dialects alive together.
      </Signboard>
      <CommunityTabs />
      {children}
    </div>
  );
}
