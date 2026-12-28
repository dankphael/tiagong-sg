import { buildMetadata } from "@/lib/pageMetadata";
import Masthead from "@/components/Masthead";
import CommunityTabs from "@/components/community/CommunityTabs";

export const metadata = buildMetadata({
  title: "Community: Record and Fix Dialect Words",
  description: "See what Singaporeans are adding and recording in Hokkien, Teochew, Cantonese, Hakka and Hainanese, and add your own family's words.",
  path: "/community",
});

export default function CommunityLayout({ children }) {
  return (
    <div className="page-sheet community">
      <Masthead title="The tiagongSG kampung" chinese="社群">
        See what everyone is recording, find a Sin Seh or a fellow learner, and keep the dialects alive together.
      </Masthead>
      <CommunityTabs />
      {children}
    </div>
  );
}
