const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tiagongsg.com";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin", "/custodian", "/messages", "/r/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
