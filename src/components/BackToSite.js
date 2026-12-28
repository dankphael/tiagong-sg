import Link from "next/link";

// The way back on the full-screen recording and checking pages, which cover
// the site's header and footer.
export default function BackToSite() {
  return (
    <div style={{ borderBottom: "1px solid var(--rule)", marginBottom: 8 }}>
      <Link href="/" className="btn-text-rule"><span aria-hidden>←</span> <span lang="zh-Hans">返回</span> Back to tiagongSG</Link>
    </div>
  );
}
