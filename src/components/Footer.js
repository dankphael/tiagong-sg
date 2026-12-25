import Link from "next/link";
import Lockup from "@/components/Lockup";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";

const EXPLORE = [
  ["/learn", "Learn a dialect"],
  ["/dictionary", "Dictionary"],
  ["/contribute", "Contribute"],
  ["/community", "Community"],
  ["/community/people?show=sinsehs", "Find a Sin Seh"],
];
const MORE = [
  ["/singlish", "Dialects in Singlish"],
  ["/associations", "Clan associations"],
  ["/welcome", "2-minute intro"],
  ["/about", "About tiagongSG"],
  ["/how-we-write", "How we write dialects"],
  ["/privacy", "Privacy Policy"],
  ["/terms", "Terms of Use"],
];

function Column({ title, links, className }) {
  return (
    <nav aria-label={title} className={className}>
      <div className="footer-heading">{title}</div>
      <div className={className && `${className}-links`}>
        {links.map(([href, label]) => (
          <Link key={href} href={href} prefetch={false} className="footer-link">{label}</Link>
        ))}
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <Lockup size={34} />
          <p className="footer-blurb">
            Singapore&apos;s Chinese dialects, kept alive by the people who still speak them. Learn a word, help check it, record your own.
          </p>
        </div>
        <Column title="Explore" links={EXPLORE} />
        <Column title="More" links={MORE} className="footer-more" />
        <nav aria-label="Dialects">
          <div className="footer-heading">Dialects</div>
          {dialects.map(d => (
            <Link key={d.id} href={`/learn/${d.id}`} prefetch={false} className="footer-link" style={{ gap: 8 }}>
              <DialectSeal dialect={d} size={20} /> {d.name} <span lang="zh" style={{ fontFamily: "var(--font-chinese)", opacity: 0.75 }}>{d.chinese}</span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="footer-base">
        <span lang="zh" style={{ fontFamily: "var(--font-chinese)", letterSpacing: "0.1em" }}>乡音无改</span>
        {" · "}A language lost is a culture lost.
      </div>
    </footer>
  );
}
