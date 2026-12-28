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
import hokkienImg from "../../public/images/dialect-hokkien.webp";
import cantoneseImg from "../../public/images/dialect-cantonese.webp";
import teochewImg from "../../public/images/dialect-teochew.webp";
import hakkaImg from "../../public/images/dialect-hakka.webp";
import hainaneseImg from "../../public/images/dialect-hainanese.webp";

const HERO_ALT = "Watercolor illustration of a sunlit Singapore heritage shophouse five-foot way and kopitiam tables";

const DIALECT_PICTURES = {
  hokkien: { src: hokkienImg, alt: "Illustration: a plate of Hokkien prawn noodles on a marble kopitiam table, in front of a temple roof with dragons." },
  cantonese: { src: cantoneseImg, alt: "Illustration: dim sum in a bamboo steamer beside a Cantonese opera headdress and an old radio." },
  teochew: { src: teochewImg, alt: "Illustration: Teochew porridge with salted egg and small side dishes, and a tea set, before a carved gold screen." },
  hakka: { src: hakkaImg, alt: "Illustration: Hakka thunder tea rice with a mortar and pestle, in front of a round earthen house." },
  hainanese: { src: hainaneseImg, alt: "Illustration: Hainanese chicken rice with chilli and dark soy sauce, and a cup of kopi from a coffee pot." },
};
import { Search } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { getLevel, getNextLevel, getLevelProgress } from "@/data/xpSystem";
import { dialects } from "@/data/staticData";
import { shortDate } from "@/lib/time";
import Masthead from "@/components/Masthead";
import { RecordMicIcon } from "@/components/icons";
import WordOfTheDay from "@/components/WordOfTheDay";
import { recordedDictionaryWordCount, DICTIONARY_WORD_COUNT } from "@/lib/recordedCount";
import { formatCount } from "@/lib/wordCount";

const NUDGE_DISMISSED_KEY = 'tiagong_profile_nudge_dismissed';

// Sign-up is now minimal (name/dialect/gender only) — this nudges signed-in
// users who never filled in matchmaking preferences (no `intent` set) to
// finish their profile, without forcing it during sign-up itself.
function ProfileNudge() {
  const [dismissed, setDismissed] = useState(true);
  useEffect(() => {
    setDismissed(localStorage.getItem(NUDGE_DISMISSED_KEY) === '1');
  }, []);
  if (dismissed) return null;
  return (
    <div className="ledger-row" style={{ flexWrap: "wrap", borderTop: "1px solid var(--rule)" }}>
      <p className="ledger-main" style={{ flexBasis: 280 }}><strong>Finish setting up your profile</strong>: add your availability and interests so Sin Sehs can find you.</p>
      <Link href="/profile" className="btn-text-rule">Complete profile →</Link>
      <button type="button" className="btn-text-rule" style={{ color: "var(--ink-3)" }}
        onClick={() => { localStorage.setItem(NUDGE_DISMISSED_KEY, '1'); setDismissed(true); }}>Dismiss</button>
    </div>
  );
}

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
      <h2 id="news-title" className="colophon-label">Just happened</h2>
      <ul className="colophon-list">
        {activity.map((item, i) => {
          const Row = item.userId ? Link : "span";
          return (
            <li key={i}>
              <Row {...(item.userId ? { href: `/member/${item.userId}`, prefetch: false } : {})}>
                {/* The name the member chose to show: first name unless they changed it. */}
                <span><strong>{item.name}</strong> {item.label.replace(" tiagongSG", "")} {shortDate(item.at)}</span>
              </Row>
            </li>
          );
        })}
      </ul>
      <Link href="/community" className="btn-text-rule">Community ledger →</Link>
    </section>
  );
}

// Legacy ?screen=&dialect= query params (pre-route-split) redirect to their
// new routes so old bookmarks/links keep working. Kept in its own component
// under its own <Suspense>: reading search params opts that subtree out of
// static rendering, and when it lived in the page component the server HTML
// for "/" was just the "Loading..." fallback, invisible to search engines.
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
  const { currentUser, xp, streak, dailyCompleted, progress, selectedDialect } = useApp();

  if (currentUser) {
    const level = getLevel(xp);
    const nextLevel = getNextLevel(xp);
    const levelProgress = getLevelProgress(xp);
    const dialect = dialects.find(d => d.id === selectedDialect) || dialects[0];
    const reviewDue = Object.keys(progress).length;

    return (
      <div className="home-member">
        <Masthead title={currentUser.firstName}>Welcome back.</Masthead>

        <div className="home-standing">
          <div className="home-streak"><strong>{streak}</strong> day streak</div>
          <div>
            <div className="home-level">
              <span>{level?.name}</span>
              <span>{xp} points{nextLevel && ` · ${nextLevel.minXP - xp} to ${nextLevel.name}`}</span>
            </div>
            <div className="progress"><div className="progress-fill" style={{ width: levelProgress + "%", background: "var(--ink)" }} /></div>
          </div>
        </div>

        <div className="wotd-inline"><WordOfTheDay /></div>

        <nav aria-label="What next" className="ledger" style={{ borderTop: 0, marginBottom: 40 }}>
          {[
            [`/learn/${dialect.id}?mode=daily-challenge`, dailyCompleted ? "Today's challenge is done" : `Today's challenge: 10 questions in ${dialect.name}`, dailyCompleted ? "See you tomorrow, or go over it again." : "One a day keeps your streak.", dailyCompleted ? "Review" : "Start"],
            [`/learn/${dialect.id}`, `Continue ${dialect.name}`, "Pick up your flashcards and games where you left off.", "Open"],
            [`/learn/${dialect.id}?mode=review`, "Review weak cards", `Go through the ${dialect.name} cards you haven't marked as known yet.`, "Review"],
            ["/contribute", "Add what you know", "Record a word, or add a missing one, a meaning or a correction.", "Contribute"],
            ["/learn", "All five dialects", `${reviewDue} ${reviewDue === 1 ? "category" : "categories"} in progress.`, "Browse"],
          ].map(([href, title, note, go]) => (
            <Link key={href} href={href} className="ledger-row">
              <span className="ledger-main"><span className="ledger-title">{title}</span><span className="ledger-note">{note}</span></span>
              <span className="ledger-go">{go} →</span>
            </Link>
          ))}
        </nav>

        {!currentUser.intent && <ProfileNudge />}
        <CommunityStrip />
      </div>
    );
  }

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
      {/* srcSet goes back on <img>: without it phones only had `src`, the
          largest width (w=3840 on the live site). */}
      <img {...rest} srcSet={mobile} alt={HERO_ALT} />
    </picture>
  );
}

function GuestHome() {
  const { overlay } = useApp();
  const recorded = recordedDictionaryWordCount(overlay);
  return (
    <div>
      <section className="home-hero" aria-labelledby="home-title">
        <HeroImage />
        <div className="home-hero-inner">
          <div className="home-hero-cn" lang="zh">乡音无改 · 方言长存</div>
          <h1 id="home-title" className="home-hero-title">Our dialects, in real Singaporean voices</h1>
          <p className="home-hero-lede">
            Learn Hokkien, Teochew, Cantonese, Hakka and Hainanese — and help replace computer voices with real Singaporean ones{" "}
            {/* The page is built before the count is known, so the number waits
                for it, in its own space: nothing jumps when it arrives. */}
            <span style={recorded === null ? { visibility: "hidden" } : undefined}>(<strong>{recorded === null ? "…" : formatCount(recorded)} of {formatCount(DICTIONARY_WORD_COUNT)}</strong> recorded so far)</span>.
          </p>
          <div className="home-hero-ctas">
            <Link href="/learn" className="btn btn-ink btn-lg">Start learning →</Link>
            <Link href="/contribute" className="btn btn-rule btn-lg"><RecordMicIcon /> <span className="home-hero-record-words"><span lang="zh-Hans" className="home-hero-record-zh">录一个词</span> <span>Record a word</span></span></Link>
          </div>
          <div className="home-hero-links">
            {/* Phones have Dictionary in the bottom bar. */}
            <Link href="/dictionary" className="btn-text-rule home-hero-search"><Search size={18} aria-hidden /> Search dictionary</Link>
            <Link href="/welcome" className="btn-text-rule">New here? 2-minute intro →</Link>
          </div>
        </div>
      </section>

      <WordOfTheDay />

      <section className="home-section" aria-labelledby="dialects-title">
        <div className="home-section-head">
          <h2 id="dialects-title" className="home-h2">Pick a dialect<span className="home-h2-cn" lang="zh">五种方言</span></h2>
          <p className="home-section-lede">Each one came with a different wave of migrants and still lives in Singapore&apos;s kitchens, markets and temples.</p>
        </div>
        <div className="plates">
          {dialects.map(d => (
            <Link key={d.id} href={`/learn/${d.id}`} className="plate" style={{ "--seal-color": d.color }}>
              <span className="plate-img">
                <Image src={DIALECT_PICTURES[d.id].src} alt={DIALECT_PICTURES[d.id].alt} placeholder="blur" loading="eager" fill sizes="(max-width: 767px) 160px, 220px" />
              </span>
              <span className="plate-caption">
                <span className="plate-stamp" lang="zh" aria-hidden>{d.seal || [...d.chinese][0]}</span>
                <span className="plate-name">{d.name}</span>
                <span className="plate-cn" lang="zh-Hans">{d.chinese}</span>
                <span className="plate-meta">{d.homeland} ·{"\u00a0"}{d.share}</span>
              </span>
            </Link>
          ))}
        </div>
        <p className="source-note">Share of Singapore&apos;s Chinese residents by dialect group, Census 2020.</p>
      </section>

      <section className="lacquer-band on-lacquer" aria-labelledby="record-title" style={{ marginTop: 56 }}>
        <div className="lacquer-band-inner">
          <div className="lacquer-band-img">
            <Image src="/images/record-elder.webp" alt="Illustration: a grandmother talks while a young man records her on his phone over kaya toast and coffee in a kopitiam"
              fill sizes="(max-width: 767px) 100vw, 560px" />
          </div>
          <div>
            <div className="home-hero-cn" lang="zh">一字一音</div>
            <h2 id="record-title">Words start as drafts. Speakers make them real.</h2>
            <ol className="lacquer-steps">
              {[
                ["一", "A word goes up.", "Speakers add the words they know are missing. The starting set began as AI drafts, each labelled until a speaker checks it."],
                ["二", "Speakers fix and record it.", "Anyone who grew up with the dialect can correct it and add their pronunciation."],
                ["三", "The community votes.", "The best recording rises to the top and is what learners hear."],
              ].map(([n, title, text]) => (
                <li key={n}><span className="numeral" lang="zh-Hans" aria-hidden>{n}</span><span><strong>{title}</strong> {text}</span></li>
              ))}
            </ol>
            <div className="lacquer-actions">
              <Link href="/contribute" className="btn btn-ink">Record a word</Link>
              <Link href="/community" className="btn btn-on-dark">See who&apos;s contributing</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="home-section">
        <CommunityStrip />
      </section>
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
