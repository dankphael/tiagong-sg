import Image from "next/image";

// Shown by the service worker (public/sw.js) when there's no connection and
// the page asked for hasn't been visited before. Static, so it can be cached.
export const metadata = { title: "You're offline — tiagongSG", robots: { index: false } };

export default function OfflinePage() {
  return (
    <div style={{ maxWidth: 520, margin: "0 auto", padding: "64px 24px", textAlign: "center" }}>
      <Image src="/icons/icon-192.png" alt="" width={88} height={88} style={{ borderRadius: "var(--radius-sharp)", marginBottom: 20 }} />
      <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "1.875rem", margin: "0 0 12px" }}>No internet connection</h1>
      <p style={{ fontSize: "1.0625rem", lineHeight: 1.6, color: "var(--color-text-secondary)", margin: "0 0 24px" }}>
        This page hasn&apos;t been saved on your phone yet. Pages you&apos;ve opened before still work,
        and everything will be back once you&apos;re connected again.
      </p>
      {/* A plain <a>, not <Link>: a full reload is what we want once back online. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="btn-primary" style={{ display: "inline-flex", alignItems: "center", minHeight: 48, padding: "0 24px", textDecoration: "none", fontSize: "1rem" }}>
        Try again
      </a>
    </div>
  );
}
