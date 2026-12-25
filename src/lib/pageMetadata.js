// Shared shape for per-route metadata exports. Client pages ('use client')
// can't export `metadata` themselves, so each public route that wants its
// own title/description/social-preview gets a thin server layout.js that
// calls this and renders {children} — see src/app/dictionary/layout.js for
// the pattern. Copy: ops/marketing/seo-and-sharing.md (CMO).
const OG_IMAGE = { url: "/images/og-image.jpg", width: 1200, height: 630, alt: "A Singapore shophouse street with clan-association signboards" };

export function buildMetadata({ title, description, path }) {
  const fullTitle = `${title} — tiagongSG`;
  return {
    title: fullTitle,
    description,
    openGraph: {
      title: fullTitle,
      description,
      type: "website",
      url: path,
      siteName: "tiagongSG",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

// Pages that search engines shouldn't list (sign-in, personal pages, member
// profiles: the Families policy argues against listing members).
export const NOINDEX = { robots: { index: false, follow: false } };
