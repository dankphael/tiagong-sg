import Image from "next/image";
import { buildMetadata } from "@/lib/pageMetadata";
import CommunityTabs from "@/components/community/CommunityTabs";

export const metadata = buildMetadata({
  title: "Community: Record and Fix Dialect Words",
  description: "See what Singaporeans are adding and recording in Hokkien, Teochew, Cantonese, Hakka and Hainanese, and add your own family's words.",
  path: "/community",
});

export default function CommunityLayout({ children }) {
  return (
    <div className="page-sheet community">
      <header className="kampung-hero">
        <div className="kampung-hero-copy">
          <p className="kampung-eyebrow" lang="zh">社群 · THE KAMPUNG</p>
          <h1>
            The tiagongSG kampung <span className="kampung-title-zh" lang="zh">社群</span>
          </h1>
          <p className="kampung-hero-sub">
            See what everyone is recording, find a Sin Seh or a fellow learner, and keep Singapore&apos;s dialects alive together.
          </p>
          <CommunityTabs />
        </div>
        <div className="kampung-hero-art" aria-hidden="true">
          <Image
            src="/images/community-kampung-header.webp"
            alt=""
            fill
            priority
            sizes="(max-width: 820px) 100vw, 620px"
          />
        </div>
      </header>
      {children}
    </div>
  );
}
