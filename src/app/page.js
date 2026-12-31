'use client';

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image, { getImageProps } from "next/image";
// Static imports give each picture a tiny blurred preview (placeholder="blur"),
// so phones show the picture's colours at once instead of a blank box.
import heroDesktopImg from "../../public/images/hero-street-desktop.webp";
import heroTabletImg from "../../public/images/hero-street.webp";
import heroMobileImg from "../../public/images/hero-street-mobile.webp";

import { Search } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import { shortDate } from "@/lib/time";
import MemberHome, { TodaysWord, CanYouSay } from "@/components/home/MemberHome";
import LazySusan from "@/components/LazySusan";
import { RecordMicIcon } from "@/components/icons";
import { recordedDictionaryWordCount, DICTIONARY_WORD_COUNT } from "@/lib/recordedCount";
import { formatCount } from "@/lib/wordCount";

const HERO_ALT = "Watercolor illustration of a sunlit Singapore heritage shophouse five-foot way and kopitiam tables";
const colour = id => ({ "--tile": dialects.find(d => d.id === id)?.color });

// One ruled line of news: the latest 3 things that happened. Renders nothing
// if the fetch fails or there's nothing yet, so it never looks broken.
function CommunityStrip() {
  const [activity, setActivity] = useState(null); // null = loading, [] = empty

  useEffect(() => {
    fetch('/api/community/activity')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => setActivity(Array.isArray(data) ? data.slice(0, 3) : []))
      .catch(() => setActivity([]));
  }, []);

  if (!activity || activity.length === 0) return null;

  return (
    <section className="colophon" aria-labelledby="news-title">
      <div className="colophon-head">
        <h2 id="news-title" className="colophon-label">
          <span className="colophon-dot" aria-hidden />
          Just happened
        </h2>
        <Link href="/community" className="colophon-more">Community ledger →</Link>
      </div>
      <ul className="colophon-list">
        {activity.map((item, i) => {
          const Row = item.userId ? Link : "span";
          return (
            <li key={i}>
              <Row className="colophon-item" {...(item.userId ? { href: `/member/${item.userId}`, prefetch: false } : {})}>
                <span className="colophon-text">
                  <strong>{item.name}</strong> {item.label.replace(" tiagongSG", "")}
                </span>
                <time className="colophon-date">{shortDate(item.at)}</time>
              </Row>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// Legacy ?screen=&dialect= query params (pre-route-split) redirect to their
// new routes so old bookmarks/links keep working.
function LegacyRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  useEffect(() => {
    const screenParam = searchParams.get('screen');
    const dialectParam = searchParams.get('dialect');

    const routeMap = {
      search: '/dictionary', singlish: '/singlish', network: '/community/people',
      profile: '/profile', associations: '/associations', about: '/about',
    };

    if (screenParam === 'lesson' || screenParam === 'quiz') {
      const id = dialectParam && dialects.find(d => d.id === dialectParam) ? dialectParam : 'hokkien';
      router.replace(`/learn/${id}`);
    } else if (screenParam && routeMap[screenParam]) {
      router.replace(routeMap[screenParam]);
    }
  }, [searchParams, router]);
  return null;
}

function DialectPlatformContent() {
  const { currentUser, ready } = useApp();
  // Takes off MEMBER_BOOT's mark (lib/textSize.js) once we know who this is.
  useEffect(() => { if (ready) delete document.documentElement.dataset.member; }, [ready]);
  if (currentUser) return <MemberHome />;
  return <GuestHome />;
}

function HeroImage() {
  const common = { alt: HERO_ALT, sizes: "100vw", placeholder: "blur" };
  const { props: { srcSet: desktop } } = getImageProps({ ...common, src: heroDesktopImg });
  const { props: { srcSet: tablet } } = getImageProps({ ...common, src: heroTabletImg });
  // The hero is the first thing on screen: load it eagerly, not lazily.
  const { props: { srcSet: mobile, ...rest } } = getImageProps({ ...common, src: heroMobileImg, fetchPriority: "high", loading: "eager" });
  return (
    <picture className="home-hero-img">
      <source media="(min-width: 1024px)" srcSet={desktop} sizes="(min-width: 1351px) 1351px, 100vw" />
      <source media="(min-width: 768px)" srcSet={tablet} sizes="100vw" />
      <img {...rest} srcSet={mobile} alt={HERO_ALT} />
    </picture>
  );
}

const HOW_STEPS = [
  ["一", "A word goes up.", "Speakers add missing words. Starting drafts stay labelled until checked."],
  ["二", "Speakers fix & record it.", "Anyone who grew up with the dialect can add their real voice."],
  ["三", "The community votes.", "The best recording rises to the top for every learner to hear."],
];

const EXPLORE_LINKS = [
  ["/dictionary", "read", "Search the dictionary", "Browse all 5 dialects with community voices and examples"],
  ["/singlish", "have-tea", "Singlish roots & Huay Kuan", "Trace everyday Singaporean slang back to its dialect origins"],
];

function GuestHome() {
  const { overlay } = useApp();
  const recorded = recordedDictionaryWordCount(overlay);
  const [data, setData] = useState(null);
  const [waited, setWaited] = useState(false);

  useEffect(() => {
    fetch("/api/word-of-the-day?photos=1")
      .then(r => (r.ok ? r.json() : {}))
      .then(setData)
      .catch(() => setData({}));
    const timer = setTimeout(() => setWaited(true), 5000);
    return () => clearTimeout(timer);
  }, []);
  const known = overlay.recorded !== undefined || waited;

  return (
    <div className="home-guest">
      <section className="home-hero" aria-labelledby="home-title">
        <HeroImage />
        <div className="home-hero-inner">
          <div className="home-hero-cn" lang="zh">乡音无改 · 方言长存</div>
          <h1 id="home-title" className="home-hero-title">Our dialects, in real Singaporean voices</h1>
          <p className="home-hero-lede">
            Learn Hokkien, Teochew, Cantonese, Hakka and Hainanese — and help replace computer voices with real Singaporean ones{" "}
            <span style={recorded === null ? { visibility: "hidden" } : undefined}>(<strong>{recorded === null ? "…" : formatCount(recorded)} of {formatCount(DICTIONARY_WORD_COUNT)}</strong> recorded so far)</span>.
          </p>
          <div className="home-hero-ctas">
            <Link href="/learn" className="btn btn-ink btn-lg">Start learning →</Link>
            <Link href="/contribute" className="btn btn-rule btn-lg"><RecordMicIcon /> <span className="home-hero-record-words"><span lang="zh-Hans" className="home-hero-record-zh">录一个词</span> <span>Record a word</span></span></Link>
          </div>
          <div className="home-hero-links">
            <Link href="/dictionary" className="btn-text-rule home-hero-search"><Search size={18} aria-hidden /> Search dictionary</Link>
            <Link href="/welcome" className="btn-text-rule">New here? 2-minute intro →</Link>
          </div>
        </div>
      </section>

      <div className="home-member">
        {/* Interactive Lazy Susan on desktop, dialect tiles on phones/tablets */}
        <section className="home-block home-susan" aria-labelledby="dialects-title" style={{ marginTop: 12 }}>
          <div className="words-head">
            <div>
              <h2 id="dialects-title">Pick a dialect <span lang="zh" style={{ fontFamily: "var(--font-chinese)", fontWeight: 400, color: "var(--vermilion)", marginLeft: 8 }}>五种方言</span></h2>
              <p>Each one came with a different wave of migrants and still lives in Singapore&apos;s kitchens, markets and temples.</p>
            </div>
          </div>

          <LazySusan
            dialect={dialects[0]}
            hrefFor={d => `/learn/${d.id}`}
            labelFor={d => `Learn ${d.name}`}
          />

          <div className="learn-list">
            <div className="home-grid home-tiles">
              {dialects.map(d => (
                <Link key={d.id} href={`/learn/${d.id}`} className="home-tile" style={colour(d.id)}>
                  <span lang="zh-Hans" aria-hidden>{d.seal || [...d.chinese][0]}</span>{d.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Today's Word — exact signed-in .today split photo card (recorded audio only) */}
        {(!data || data.word) && (
          <div className="home-block">
            <TodaysWord word={data?.word} known={known && !!data} />
          </div>
        )}

        {/* Everyday words waiting for a voice — exact signed-in .home-say photo cards */}
        <CanYouSay data={data} known={known} dialect={null} />

        {/* How speakers make it real — exact .you-row 3-card strip + Explore photo cards */}
        <section className="home-block" aria-labelledby="record-title">
          <div className="words-head">
            <div>
              <h2 id="record-title">Words start as drafts. Speakers make them real.</h2>
              <p>Every recording helps replace synthetic audio with living Singaporean voices.</p>
            </div>
            <Link href="/contribute" className="btn-text-rule">Contribute a voice →</Link>
          </div>
          <div className="you-row you-row--equal">
            {HOW_STEPS.map(([num, title, text]) => (
              <div key={num} className="you-box">
                <span className="you-seal" lang="zh-Hans" aria-hidden>{num}</span>
                <div className="you-rank">
                  <strong>{title}</strong>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="home-grid home-carry" style={{ marginTop: 14 }}>
            {EXPLORE_LINKS.map(([href, photo, title, note]) => (
              <Link key={href} href={href} className="home-card carry-card">
                <span className="carry-photo"><Image src={`/images/words/${photo}.webp`} alt="" fill sizes="84px" /></span>
                <span className="carry-text"><b>{title}</b>{note}</span>
              </Link>
            ))}
          </div>
        </section>

        <div className="home-block">
          <CommunityStrip />
        </div>
      </div>
    </div>
  );
}

export default function DialectPlatform() {
  return (
    <>
      <Suspense fallback={null}>
        <LegacyRedirect />
      </Suspense>
      <DialectPlatformContent />
    </>
  );
}
