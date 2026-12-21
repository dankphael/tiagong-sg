import Link from "next/link";
import Image from "next/image";

export const metadata = { title: "Page not found · tiagongSG" };

export default function NotFound() {
  return (
    <main className="not-found">
      <div className="not-found-img">
        <Image src="/images/404-empty-lane.webp" alt="A quiet, empty Singapore shophouse walkway in afternoon sunlight, with red paper lanterns" fill sizes="(max-width: 768px) 100vw, 480px" preload />
      </div>
      <div>
        <div className="eyebrow" style={{ marginBottom: 8 }}>404 · 找不到</div>
        <h1 className="heading" style={{ fontSize: "2.25rem", marginBottom: 12 }}>This lane is empty.</h1>
        <p className="body-text" style={{ marginBottom: 24 }}>
          The page you were looking for has moved or never existed. The words are still here, though.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/" className="btn-primary" style={{ textDecoration: "none" }}>Back to home</Link>
          <Link href="/dictionary" className="btn-secondary" style={{ textDecoration: "none" }}>Search the dictionary</Link>
        </div>
      </div>
    </main>
  );
}
