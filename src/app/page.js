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

// One alt for all three crops, so it says only what is in each of them.
const HERO_ALT = "Illustration: a street of old Singapore shophouses with green shutters and red lanterns.";

const DIALECT_PICTURES = {
  hokkien: { src: hokkienImg, alt: "Illustration: a plate of Hokkien prawn noodles on a marble kopitiam table, in front of a temple roof with dragons." },
  cantonese: { src: cantoneseImg, alt: "Illustration: dim sum in a bamboo steamer beside a Cantonese opera headdress and an old radio." },
  teochew: { src: teochewImg, alt: "Illustration: Teochew porridge with salted egg and small side dishes, and a tea set, before a carved gold screen." },
  hakka: { src: hakkaImg, alt: "Illustration: Hakka thunder tea rice with a mortar and pestle, in front of a round earthen house." },
  hainanese: { src: hainaneseImg, alt: "Illustration: Hainanese chicken rice with chilli and dark soy sauce, and a cup of kopi from a coffee pot." },
};
import { Flame, ArrowRight, Sparkles, Mic, UserPlus, PenLine } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { getLevel, getNextLevel, getLevelProgress } from "@/data/xpSystem";
import { dialects } from "@/data/staticData";
import { relativeTime } from "@/lib/time";
import DialectSeal from "@/components/DialectSeal";
import WordOfTheDay from "@/components/WordOfTheDay";
import { recordedDictionaryWordCount, DICTIONARY_WORD_COUNT } from "@/lib/recordedCount";
import { formatCount } from "@/lib/wordCount";

const ACTIVITY_ICONS = { contribution: PenLine, pronunciation: Mic, new_member: UserPlus };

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
    <div className="card" style={{ padding: "16px 20px", marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", background: "#FEF9E7", border: "1px solid #D4860B30" }}>
      <div style={{ fontSize: "0.875rem", color: "#5E4F3E" }}>
        <strong style={{ color: "#1B1511" }}>Finish setting up your profile</strong> — add your availability and interests so Sin Sehs can find you.
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <Link href="/profile" style={{ fontSize: "0.875rem", fontWeight: 600, color: "#7A5718", textDecoration: "none" }}>Complete profile →</Link>
        <button onClick={() => { localStorage.setItem(NUDGE_DISMISSED_KEY, '1'); setDismissed(true); }}
          style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)", fontSize: "0.875rem", fontFamily: "inherit" }}>
          Dismiss
        </button>
      </div>
    </div>
  );
}

// Light "the community is alive" signal on home — latest 3 activity items
// with a link through to the full /community page. Renders nothing at all
// if the fetch fails or there's no activity yet, so it never looks broken.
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
    <div className="card" style={{ padding: 20, marginBottom: 24 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ fontSize: "0.875rem", fontWeight: 700, color: "var(--color-text)", display: "flex", alignItems: "center", gap: 6 }}>
          <Sparkles size={15} color="#A3271F" /> Just happened
        </div>
        <Link href="/community" style={{ fontSize: "0.875rem", fontWeight: 600, color: "#7A5718", textDecoration: "none", display: "inline-flex", alignItems: "center", minHeight: 44 }}>See all →</Link>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {activity.map((item, i) => {
          const Icon = ACTIVITY_ICONS[item.kind] || Sparkles;
          return (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: "0.875rem" }}>
              <Icon size={14} style={{ marginTop: 2, flexShrink: 0, color: "#6E5B46" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                {item.userId
                  ? <Link href={`/member/${item.userId}`} prefetch={false} style={{ fontWeight: 600, color: "var(--color-text)", textDecoration: "none" }}>{item.name}</Link>
                  : <span style={{ fontWeight: 600 }}>{item.name}</span>}
                <span style={{ color: "var(--color-text-muted)" }}> {item.label}</span>
                <span style={{ fontSize: "0.875rem", color: "var(--color-text-faint)" }}> · {relativeTime(item.at)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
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
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px" }} className="fade-up">
        <div style={{ marginBottom: 32 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>Welcome back</div>
          <h1 className="heading" style={{ fontSize: "2rem" }}>{currentUser.firstName}</h1>
        </div>

        {!currentUser.intent && <ProfileNudge />}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
          <div className="card" style={{ padding: 20, display: "flex", alignItems: "center", gap: 14 }}>
            <Flame size={28} color={dailyCompleted ? "#D9B46A" : "var(--color-text-faint)"} fill={dailyCompleted ? "#D9B46A" : "none"} />
            <div>
              <div style={{ fontSize: "1.375rem", fontWeight: 700, color: "var(--color-text)" }}>{streak}</div>
              <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>day streak</div>
            </div>
          </div>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: 6 }}>
              <span>{level?.icon} {level?.name}</span>
              <span>{xp} points</span>
            </div>
            <div className="progress" style={{ height: 6 }}>
              <div className="progress-fill" style={{ width: levelProgress + "%", background: level?.color || "var(--color-primary)" }} />
            </div>
            {nextLevel && (
              <div style={{ fontSize: "0.875rem", color: "var(--color-text-faint)", marginTop: 6 }}>{nextLevel.minXP - xp} points to {nextLevel.name}</div>
            )}
          </div>
        </div>

        <div className="wotd-inline"><WordOfTheDay /></div>

        <Link href={`/learn/${dialect.id}?mode=daily-challenge`} style={{ textDecoration: "none" }}>
          <div className="card card-hover" style={{ padding: 28, marginBottom: 20, background: "linear-gradient(135deg, #1B1511 0%, #2A1F18 100%)", border: "1px solid #3D2A18", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: "0.875rem", letterSpacing: 2, color: "#A3271F", textTransform: "uppercase", fontWeight: 700, marginBottom: 6 }}>
                {dailyCompleted ? "Done for today" : "Today's Challenge"}
              </div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.5rem", color: "#F4EDE1" }}>
                {dailyCompleted ? "See you tomorrow" : `10 questions in ${dialect.name}`}
              </div>
            </div>
            <div style={{ color: "#F4EDE1", display: "flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
              {dailyCompleted ? "Review anyway" : "Start"} <ArrowRight size={16} />
            </div>
          </div>
        </Link>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
          <Link href={`/learn/${dialect.id}`} style={{ textDecoration: "none" }}>
            <div className="card card-hover" style={{ padding: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <DialectSeal dialect={dialect} size={24} />
                <div style={{ fontWeight: 700, color: "var(--color-text)" }}>Continue {dialect.name}</div>
              </div>
              <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>Pick up your flashcards and lesson modes where you left off.</p>
            </div>
          </Link>
          <Link href={`/learn/${dialect.id}?mode=review`} style={{ textDecoration: "none" }}>
            <div className="card card-hover" style={{ padding: 24 }}>
              <div style={{ fontWeight: 700, color: "var(--color-text)", marginBottom: 8 }}>Review weak cards</div>
              <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>Cycle through cards you haven&apos;t marked &quot;known&quot; yet in {dialect.name}.</p>
            </div>
          </Link>
          <Link href="/learn" style={{ textDecoration: "none" }}>
            <div className="card card-hover" style={{ padding: 24 }}>
              <div style={{ fontWeight: 700, color: "var(--color-text)", marginBottom: 8 }}>Browse all dialects</div>
              <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>{reviewDue} categories in progress · explore Cantonese, Teochew, Hakka and Hainanese too.</p>
            </div>
          </Link>
          <Link href="/contribute" style={{ textDecoration: "none" }}>
            <div className="card card-hover" style={{ padding: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <PenLine size={20} color="#A3271F" />
                <div style={{ fontWeight: 700, color: "var(--color-text)" }}>Add what you know</div>
              </div>
              <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>Add a missing word, or a meaning, pronunciation or correction from your own dialect.</p>
            </div>
          </Link>
        </div>

        <div style={{ marginTop: 24 }}>
          <CommunityStrip />
        </div>
      </div>
    );
  }

  return <GuestHome progress={progress} />;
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
      <source media="(min-width: 769px)" srcSet={tablet} sizes="100vw" />
      {/* srcSet goes back on <img>: without it phones only had `src`, the
          largest width (w=3840 on the live site). */}
      <img {...rest} srcSet={mobile} alt={HERO_ALT} />
    </picture>
  );
}

function GuestHome({ progress }) {
  const { overlay } = useApp();
  const recorded = recordedDictionaryWordCount(overlay);
  return (
    <div>
      <section className="home-hero" aria-labelledby="home-title">
        <HeroImage />
        <div className="home-hero-inner">
          <div className="home-hero-cn" lang="zh">乡音无改 · 方言长存</div>
          {/* Words: ops/marketing/ux-handoff-copy.md, section 1. */}
          <h1 id="home-title" className="home-hero-title">Our dialects, in real Singaporean voices</h1>
          <p className="home-hero-lede">
            Help build a community-recorded archive of Singapore&apos;s dialects: Hokkien, Teochew, Cantonese, Hakka and Hainanese.
            So far, <strong className="home-hero-count">{formatCount(recorded)} of {formatCount(DICTIONARY_WORD_COUNT)}</strong> dictionary words have a real voice.
          </p>
          <div className="home-hero-ctas">
            <Link href="/contribute?mode=record" className="btn-primary home-hero-record"><Mic size={18} aria-hidden /> <span className="home-hero-record-words"><span lang="zh-Hans" className="home-hero-record-zh">录一个词</span> <span>Record a word</span></span></Link>
            <Link href="/learn" className="btn-on-dark">Learn a dialect</Link>
          </div>
          <div className="home-hero-progress">
            {/* A sliver shows from the first recording on. */}
            <div className="home-hero-bar" aria-hidden>
              <span style={{ width: `${recorded ? Math.max(1, (recorded / DICTIONARY_WORD_COUNT) * 100) : 0}%` }} />
            </div>
            <p>{formatCount(recorded)} of {formatCount(DICTIONARY_WORD_COUNT)} words recorded. Pick a dialect to add the {recorded ? "next one" : "first"}.</p>
          </div>
          {/* "Record a word" opens a choice of all five dialects, signed in or out. */}
          <p className="home-hero-note">Speak one of these dialects? Five words is enough to help.</p>
          <Link href="/welcome" className="home-hero-intro">New here? Take the 2-minute intro</Link>
        </div>
      </section>

      <WordOfTheDay />

      <section className="home-section" aria-labelledby="dialects-title">
        <div className="home-section-head">
          <h2 id="dialects-title" className="home-h2">Pick a dialect<span className="home-h2-cn" lang="zh">五种方言</span></h2>
          <p className="home-section-lede">Each one came with a different wave of migrants and still lives in Singapore&apos;s kitchens, markets and temples.</p>
        </div>
        <div className="dialect-cards">
          {dialects.map((d) => {
            const done = Object.keys(progress).filter(k => k.startsWith(d.id)).length;
            return (
              <Link key={d.id} href={`/learn/${d.id}`} className="dialect-photo-card"
                style={{ "--seal-color": d.color }}>
                <div className="dialect-photo-img">
                  {DIALECT_PICTURES[d.id] ? (
                    <Image src={DIALECT_PICTURES[d.id].src} alt={DIALECT_PICTURES[d.id].alt} placeholder="blur" fill sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 220px" />
                  ) : (
                    <Image src={`/images/dialect-${d.id}.webp`} alt="" fill sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 220px" />
                  )}
                </div>
                <div className="dialect-photo-body">
                  <div className="dialect-photo-name"><DialectSeal dialect={d} size={24} /> {d.name}</div>
                  <div className="dialect-photo-cn" lang="zh">{d.chinese}</div>
                  <div className="dialect-photo-meta">{d.origin} · {d.speakers.replace("~", "about ").replace(" of Chinese Singaporeans", "")}</div>
                  {done > 0 && (
                    <div className="dialect-photo-progress" aria-label={`${done} categories started`}>
                      <span style={{ width: `${Math.min(100, (done / 3) * 100)}%` }} />
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="divider-clouds" role="presentation" style={{ marginTop: 56, marginBottom: 0 }} />

      <section className="home-section" aria-labelledby="record-title" style={{ paddingTop: 40 }}>
        <div className="record-band">
          <div className="record-band-img">
            <Image src="/images/record-elder.webp" alt="Illustration: a grandmother talks while a young man records her on his phone over kaya toast and coffee in a kopitiam"
              fill sizes="(max-width: 768px) 100vw, 560px" />
          </div>
          <div className="record-band-body">
            <div className="home-hero-cn" lang="zh" style={{ marginBottom: 0 }}>一字一音</div>
            <h2 id="record-title">Words start as drafts. Speakers make them real.</h2>
            <ol className="how-steps">
              <li><span><strong>A word goes up.</strong> Speakers add the words they know are missing. The starting set began as AI drafts, each labelled until a speaker checks it.</span></li>
              <li><span><strong>Speakers fix and record it.</strong> Anyone who grew up with the dialect can correct it and add their pronunciation.</span></li>
              <li><span><strong>The community votes.</strong> The best recording rises to the top and is what learners hear.</span></li>
            </ol>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 6 }}>
              <Link href="/contribute" className="btn-primary" style={{ textDecoration: "none" }}><Mic size={16} aria-hidden /> Record a word</Link>
              <Link href="/community" className="btn-on-dark">See who&apos;s contributing</Link>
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
