'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/community", "Happening"],
  ["/community/people", "People"],
  ["/community/leaderboard", "Leaderboard"],
];

// The three Community sections as links (each has its own URL, so a tab can
// be shared or bookmarked), styled as the site's pill toggle.
export default function CommunityTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Community sections" className="pill-toggle community-tabs">
      {TABS.map(([href, label]) => {
        const active = pathname === href;
        return (
          <Link key={href} href={href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
