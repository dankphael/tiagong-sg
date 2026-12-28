import { dialects } from "@/data/staticData";
import { allWordIds, dictionaryUpdatedAt } from "@/lib/wordEntry";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tiagongsg.com";

export default function sitemap() {
  const staticRoutes = [
    { path: "/", priority: 1 },
    { path: "/dictionary", priority: 0.9 },
    { path: "/learn", priority: 0.9 },
    { path: "/singlish", priority: 0.8 },
    { path: "/community", priority: 0.7 },
    { path: "/community/leaderboard", priority: 0.5 },
    { path: "/associations", priority: 0.7 },
    { path: "/about", priority: 0.6 },
    { path: "/how-we-write", priority: 0.5 },
    { path: "/contribute", priority: 0.6 },
    { path: "/family", priority: 0.5 },
    { path: "/welcome", priority: 0.5 },
    { path: "/privacy", priority: 0.3 },
    { path: "/delete-account", priority: 0.2 },
    { path: "/terms", priority: 0.3 },
  ];

  const dialectRoutes = dialects.map(d => ({ path: `/learn/${d.id}`, priority: 0.8 }));

  const pages = [...staticRoutes, ...dialectRoutes].map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    priority,
  }));

  // One page per dictionary word (src/app/word/[id]). Withdrawn words are
  // no longer in dictionary.json, so they drop out on the next deploy.
  const updated = dictionaryUpdatedAt();
  const words = allWordIds().map(id => ({ url: `${SITE_URL}/word/${id}`, lastModified: updated, priority: 0.4 }));

  return [...pages, ...words];
}
