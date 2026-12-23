'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Mail } from "lucide-react";
import { CountUp } from "@/components/ui";
import { useApp } from "@/components/AppProvider";
import { dialects, huayKuan } from "@/data/staticData";
import { dictionaryWordCount } from "@/lib/wordCount";
import { CONTACT_EMAIL } from "@/lib/contact";
import ContactLink from "@/components/ContactLink";

export default function AboutPage() {
  const router = useRouter();
  const { apiWords, loadDictionary } = useApp();
  const [aboutFaqOpen, setAboutFaqOpen] = useState(null);
  const [aboutStatsVisible, setAboutStatsVisible] = useState(false);
  const [learnerCount, setLearnerCount] = useState(0);

  useEffect(() => { loadDictionary(); }, [loadDictionary]);

  // Public headcount for the impact stats below — guests can't call the
  // auth-gated /api/users/profiles directory, so this reads from a
  // count-only endpoint instead.
  useEffect(() => {
    fetch("/api/users/count")
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setLearnerCount(data.count); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const el = document.getElementById("about-stats");
    if (!el || aboutStatsVisible) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setAboutStatsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.3 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [aboutStatsVisible]);

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "60px 24px" }}>

      {/* 1. HERO */}
      <div style={{ textAlign: "center", marginBottom: 56 }}>
        <div style={{ marginBottom: 28 }}>
          <Image src="/logo/02-vertical-cropped.png" alt="tiagongSG" width={280} height={248} preload style={{ width: "100%", height: "auto", maxWidth: 280, margin: "0 auto" }} />
        </div>
        <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "2.75rem", fontWeight: 700, color: "#1B1511", lineHeight: 1.15, marginBottom: 14 }}>
          A language lost is a <em style={{ color: "#A3271F" }}>worldview lost.</em>
        </h1>
        <p style={{ color: "#5E4F3E", fontSize: "1.0625rem", lineHeight: 1.6, maxWidth: 560, margin: "0 auto" }}>
          We&apos;re rebuilding the bridge between generations — one phrase at a time.
        </p>
      </div>

      {/* 2. LIVE IMPACT STATS */}
      <div id="about-stats" className="about-stats-grid" style={{ marginBottom: 64 }}>
        {(() => {
          return [
            { label: "Learners", value: learnerCount },
            // Same count as /community and /dictionary (see lib/wordCount).
            { label: "Dictionary words", value: dictionaryWordCount(apiWords) },
            { label: "Dialects", value: dialects.length },
            { label: "Associations", value: huayKuan.length },
          ];
        })().map(s => (
          <div key={s.label} className="about-stat-card">
            <div style={{ fontFamily: "var(--font-serif)", fontSize: "2.75rem", fontWeight: 700, color: "#A3271F", lineHeight: 1 }}>
              {s.value > 0 ? <CountUp value={s.value} active={aboutStatsVisible} /> : "—"}
            </div>
            <div style={{ fontSize: "0.875rem", color: "#6E5B46", letterSpacing: 2, textTransform: "uppercase", marginTop: 8, fontWeight: 600 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* 3. THE STORY */}
      <div style={{ marginBottom: 64 }}>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "0.875rem", fontWeight: 700, color: "#A3271F", letterSpacing: 3, textTransform: "uppercase", marginBottom: 20 }}>The Story</h2>
        {[
          {
            title: "A Heritage at Risk",
            body: "Since the 1980 Speak Mandarin Campaign, dialect use in Singapore's Chinese households has fallen dramatically. Where once Hokkien, Cantonese, Teochew, Hakka, and Hainanese filled wet markets, kopitiams, and family dinners, today many young Singaporeans can no longer hold a full conversation with their grandparents.",
            quote: "“老人言，金不换。” — A grandparent's words are worth more than gold."
          },
          {
            title: "What We Stand to Lose",
            body: "Dialects carry what Mandarin and English cannot. Hokkien proverbs about the sea and sweat. Cantonese banter that turns kinship into comedy. Teochew lullabies. Hakka resilience. Hainanese coffee orders. When a dialect goes quiet, an entire way of seeing the world goes with it — recipes, rituals, jokes, kinship terms that have no equivalent anywhere else."
          },
          {
            title: "How tiagongSG Helps",
            body: "We're not trying to replace your grandparents — we're trying to give you a reason to call them. tiagongSG is a starting point: a phrase, a tone, a conversation opener. The real learning happens at the dinner table. Use the platform to begin; let your family teach you the rest."
          }
        ].map((s) => (
          <div key={s.title} style={{ background: "white", borderRadius: 16, padding: "28px 30px", marginBottom: 18, boxShadow: "0 2px 12px rgba(0,0,0,0.04)", border: "1px solid #EBE1CF" }}>
            <h3 style={{ fontFamily: "var(--font-serif)", fontSize: "1.625rem", fontWeight: 700, color: "#1B1511", margin: "0 0 12px" }}>{s.title}</h3>
            <p style={{ color: "#5E4F3E", lineHeight: 1.75, fontSize: "1rem", maxWidth: "65ch" }}>{s.body}</p>
            {s.quote && (
              <div style={{ marginTop: 16, paddingLeft: 16, borderLeft: "3px solid #A3271F", fontFamily: "var(--font-chinese)", fontStyle: "italic", color: "#6E5B46", fontSize: "1rem", lineHeight: 1.6 }}>
                {s.quote}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 4. HOW IT WORKS */}
      <div style={{ marginBottom: 64 }}>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "0.875rem", fontWeight: 700, color: "#A3271F", letterSpacing: 3, textTransform: "uppercase", marginBottom: 20 }}>How It Works</h2>
        <div className="about-steps-grid">
          {[
            { num: "1", color: "#A3271F", title: "Choose your dialect", desc: "Five Singapore dialects to explore — pick where your roots lie, or where curiosity leads.", target: "/learn" },
            { num: "2", color: "#8E44AD", title: "Learn phrases & idioms", desc: "Flashcards, fill-in-the-blank exercises and a daily challenge to build vocabulary your grandparents would recognise.", target: "/learn" },
            { num: "3", color: "#2F6B5A", title: "Find a Sin Seh", desc: "Connect with fluent mentors in our community who can guide you through real conversations.", target: "/network" },
            { num: "4", color: "#7A5718", title: "Practice in Singlish", desc: "See how dialect words already live in everyday Singlish — and use them with confidence.", target: "/singlish" },
          ].map(s => (
            <button key={s.num} type="button" onClick={() => router.push(s.target)} className="about-step-card"
              style={{ borderTopColor: s.color, textAlign: "left", width: "100%", font: "inherit", color: "inherit" }}>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: "2.375rem", fontWeight: 700, color: s.color, lineHeight: 1, marginBottom: 12 }}>0{s.num}</div>
              <h3 style={{ fontFamily: "var(--font-serif)", fontSize: "1.25rem", fontWeight: 700, color: "#1B1511", margin: "0 0 8px" }}>{s.title}</h3>
              <p style={{ color: "#5E4F3E", lineHeight: 1.6, fontSize: "1rem" }}>{s.desc}</p>
              <div style={{ marginTop: 14, color: s.color, fontSize: "0.875rem", fontWeight: 600, letterSpacing: 0.5 }}>Go &rarr;</div>
            </button>
          ))}
        </div>
      </div>

      {/* 5. FOUNDER NOTE */}
      <div style={{ background: "linear-gradient(135deg, #FDF6EE, #EFE6D6)", borderRadius: 16, padding: "32px 36px", marginBottom: 64, border: "1px solid #EDE0CC" }}>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "0.875rem", fontWeight: 700, color: "#A3271F", letterSpacing: 3, textTransform: "uppercase", marginBottom: 16 }}>Founder Note</h2>
        <p style={{ color: "#3D2A18", fontSize: "1rem", lineHeight: 1.8, fontStyle: "italic", margin: 0, maxWidth: "65ch" }}>
          Built by <strong style={{ fontStyle: "normal", color: "#1B1511" }}>Raphael</strong>, a Singaporean who spent much of his childhood in his grandparents&apos; Teochew-speaking household. Nostalgic for those days, he is building a platform where the social significance of culture and heritage can still shine in an increasingly monolingual Singapore.
        </p>
      </div>

      {/* 6. BECOME A DIALECT CURATOR */}
      <div style={{ background: "linear-gradient(135deg, #1B1511 0%, #2A1F18 50%, #3D1F10 100%)", borderRadius: 20, padding: "40px 36px", marginBottom: 64, border: "1px solid #3D2A18" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: "0.875rem", fontWeight: 700, color: "var(--color-gold-light)", letterSpacing: 3, textTransform: "uppercase", marginBottom: 14 }}>Join the Team</div>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "2.125rem", fontWeight: 700, color: "#F4EDE1", lineHeight: 1.2, marginBottom: 14 }}>
            Speak a dialect fluently?<br /><em style={{ color: "#E8D4A8" }}>Help validate our dictionary.</em>
          </h2>
          <p style={{ color: "#C9B58E", fontSize: "1rem", lineHeight: 1.7, maxWidth: 600, margin: "0 auto" }}>
            Right now, our phrases are drafted with the help of AI (Qwen and Claude), and language is dynamic — spellings, meanings, and everyday usage shift between generations and families. That&apos;s why corrections, pronunciations, examples, and alternate meanings from fluent speakers go live immediately on the <Link href="/contribute" style={{ color: "#F4EDE1", textDecoration: "underline" }}>Contribute</Link> page — credited to you — and the community&apos;s own votes decide what rings true to how the dialect is actually spoken. Our <strong style={{ color: "#F4EDE1" }}>Language Custodians</strong>{" "}focus on the one thing that still needs a human gate: approving brand-new words before they join the dictionary, plus handling flagged issues and removing anything that shouldn&apos;t be up.
          </p>
          <p style={{ color: "#C9B58E", fontSize: "1rem", lineHeight: 1.7, maxWidth: 600, margin: "12px auto 0" }}>
            <Link href="/how-we-write" style={{ color: "#F4EDE1", textDecoration: "underline", fontWeight: 600 }}>How we write dialects</Link>: the characters, the one spelling system we use for each dialect, and what &ldquo;AI draft&rdquo; and &ldquo;Checked&rdquo; mean.
          </p>
        </div>
        <div className="about-curator-grid">
          {dialects.map(d => (
            <Link
              key={d.id}
              href="/contribute"
              className="about-curator-card"
              style={{ borderColor: `${d.color}66`, background: `${d.color}11` }}
            >
              <div style={{ fontFamily: "var(--font-chinese-display)", fontSize: "1.375rem", fontWeight: 700, color: "var(--color-gold-light)", marginBottom: 4 }}>{d.chinese}</div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.0625rem", fontWeight: 700, color: "#F4EDE1", marginBottom: 8 }}>
                {d.name}<br />Custodian
              </div>
              <div style={{ fontSize: "0.875rem", color: "var(--color-on-dark)", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>Apply &rarr;</div>
            </Link>
          ))}
        </div>
      </div>

      {/* 7. FAQ */}
      <div style={{ marginBottom: 64 }}>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "0.875rem", fontWeight: 700, color: "#A3271F", letterSpacing: 3, textTransform: "uppercase", marginBottom: 20 }}>Frequently Asked</h2>
        {[
          { q: "Is tiagongSG free?", a: "Yes, completely free. This is a non-commercial project for cultural preservation — no paywalls, no ads." },
          { q: "Why these five dialects?", a: "Hokkien, Cantonese, Teochew, Hakka, and Hainanese are the major Chinese dialect groups in Singapore by historical immigration. They shaped the kopitiam, the wet market, and the family table." },
          { q: "Who built this?", a: "Raphael — a Singaporean who grew up in a Teochew-speaking household and wanted a way to keep that world alive. See the Founder Note above." },
          { id: "sourcing", q: "How are the phrases sourced?", a: "Two ways. Members add words they know are missing, which a custodian for that dialect checks before they go live. The starting set was drafted with the help of large language models (Qwen and Claude), and each of those entries is labelled \"AI draft\" until a custodian verifies it. We're aware that AI-generated translations need human verification — which is exactly why corrections, pronunciations, and alternate meanings from fluent speakers publish immediately and the community votes on what's accurate, rather than waiting on a small review team. We'd rather be transparent about this than hide it." },
          { q: "What's a \"Sin Seh\"?", a: "Sin Seh (先生) is the Hokkien/Teochew term for a teacher, doctor, or wise mentor. The mentorship feature pairs learners with fluent speakers in the community who are willing to teach." },
          { q: "Can I contribute phrases or corrections?", a: "Yes — every dictionary entry has buttons to add your own interpretation, a pronunciation, an example, or a correction, and these publish immediately for the community to vote on. Brand-new words go on the Contribute page instead, where a Language Custodian for that dialect reviews them before they join the dictionary." },
          { q: "Is my learning data private?", a: "Your progress is stored only to track your own learning journey. We don't sell or share data, and we don't run third-party trackers." },
          { id: "voice", q: "How are my voice recordings used and protected?", a: "We use them only to preserve and teach Singapore's dialects, never commercially. We don't sell them or use them to train commercial voice-cloning AI. If you're 18 or over, your recordings are public unless you say No to everyone hearing your voice. You choose whether to show your first name, a nickname, no name or your full name. Only signed-in members see a full name. You can delete any recording yourself, any time. Some phones may still be able to play it for up to an hour." },
          { q: "Will more dialects be added?", a: "The focus is on Singapore's five main dialects. Extensions to other dialects (Foochow / Hock Chew, Henghua, etc.) are possible in the future as the custodian team grows." },
        ].map((item, i) => {
          const open = aboutFaqOpen === i;
          return (
            <div key={i} id={item.id} className="about-faq-item" style={{ scrollMarginTop: 90, background: "white", borderRadius: 12, marginBottom: 10, border: "1px solid #EBE1CF", overflow: "hidden" }}>
              <button
                onClick={() => setAboutFaqOpen(open ? null : i)}
                style={{ width: "100%", textAlign: "left", padding: "18px 22px", background: "transparent", border: "none", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "inherit", fontSize: "1rem", fontWeight: 600, color: "#1B1511", minHeight: 48 }}
                aria-expanded={open}
              >
                <span>{item.q}</span>
                <span aria-hidden="true" style={{ color: "#A3271F", fontSize: "1.125rem", transform: open ? "rotate(45deg)" : "rotate(0)", transition: "transform 0.2s" }}>+</span>
              </button>
              {open && (
                <div style={{ padding: "0 22px 20px", color: "#5E4F3E", lineHeight: 1.75, fontSize: "1rem", maxWidth: "65ch" }}>
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 8. ROADMAP */}
      <div style={{ marginBottom: 64 }}>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "0.875rem", fontWeight: 700, color: "#A3271F", letterSpacing: 3, textTransform: "uppercase", marginBottom: 20 }}>What&apos;s Next</h2>
        <div style={{ background: "white", borderRadius: 16, padding: "28px 32px", border: "1px solid #EBE1CF", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              ["Custodian-validated dictionary", "Replace AI drafts with fluent-speaker-verified entries across all five dialects."],
              ["Audio pronunciation", "Native-speaker recordings for every phrase — so learners hear, not just read."],
              ["Classroom partnerships", "Bring tiagongSG into Singapore schools and community centres as a heritage learning tool."],
              ["Community meetups", "In-person practice sessions co-hosted with clan associations (huay kuan)."],
            ].map(([title, desc]) => (
              <li key={title} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                <span style={{ color: "#A3271F", fontSize: "1.25rem", lineHeight: 1.2, flexShrink: 0 }}><ChevronRight size={16} /></span>
                <div>
                  <div style={{ fontWeight: 700, color: "#1B1511", marginBottom: 2, fontSize: "1rem" }}>{title}</div>
                  <div style={{ color: "#5E4F3E", lineHeight: 1.6, fontSize: "1rem" }}>{desc}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 9. GET IN TOUCH */}
      <div style={{ marginBottom: 64 }}>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "0.875rem", fontWeight: 700, color: "#A3271F", letterSpacing: 3, textTransform: "uppercase", marginBottom: 20 }}>Get In Touch</h2>
        <div style={{ background: "white", borderRadius: 16, padding: "28px 32px", border: "1px solid #EBE1CF", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <p style={{ color: "#5E4F3E", fontSize: "1rem", lineHeight: 1.7, marginBottom: 16, maxWidth: "65ch" }}>
            Spotted a translation error? Flag it directly on the entry in the <Link href="/dictionary" style={{ color: "#A3271F", fontWeight: 700 }}>Dictionary</Link> — no email needed.
            For everything else, email us directly at{" "}
            <ContactLink />
            {" "}or tap one of these:
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {[
              {
                label: "General feedback",
                template: `Subject: General feedback on tiagongSG

Hi Raphael,

I wanted to share some feedback about tiagongSG:

[Share your thoughts here — what's working well, what could be better, features you'd like to see, etc.]

Thanks for building this platform!

Best regards,
[Your name]`
              },
              {
                label: "Partnership inquiry",
                template: `Subject: Partnership inquiry — tiagongSG

Hi Raphael,

I'm reaching out to explore a potential partnership with tiagongSG.

Organization/Background: [Tell us about yourself/your organization]
Partnership idea: [What kind of collaboration are you interested in?]
Why now: [Why does this partnership matter to you?]

I'd love to discuss this further.

Best regards,
[Your name]
[Title/Role]
[Contact info]`
              },
              {
                label: "Language Custodian application",
                template: `Subject: Language Custodian application — [Dialect name]

Hi Raphael,

I'd like to help validate [Dialect name] entries on tiagongSG as a Language Custodian.

Dialect(s): [Which dialects are you fluent in?]
Background: [How did you learn this dialect? Where are you from? How long have you spoken it?]
Why custodian: [What motivated you to volunteer?]
Availability: [How much time could you commit?]

Looking forward to helping preserve our dialect heritage!

Best regards,
[Your name]
[Contact email]`
              }
            ].map(({ label, template }) => {
              const [subject, ...rest] = template.split("\n");
              const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject.replace(/^Subject: /, ""))}&body=${encodeURIComponent(rest.join("\n").trim())}`;
              return (
                <a key={label} href={href}
                  style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 48, padding: "0 18px", borderRadius: "var(--radius-btn)", background: "#FDF6EE", border: "1px solid #CDB894", color: "#1B1511", fontSize: "1rem", fontWeight: 600, textDecoration: "none" }}>
                  <Mail size={18} color="#A3271F" aria-hidden="true" /> {label}
                </a>
              );
            })}
          </div>
          <p style={{ margin: "12px 0 0", color: "var(--color-text-secondary)", fontSize: "1rem", lineHeight: 1.6 }}>
            Each button opens your email app with a message started for you. Fill in the parts in [brackets], then send.
          </p>
        </div>
      </div>

      {/* 10. MULTI-CTA FOOTER BANNER */}
      <div style={{ background: "linear-gradient(135deg, #1B1511 0%, #2A1F18 50%, #3D1F10 100%)", borderRadius: 20, padding: "40px 32px", textAlign: "center", border: "1px solid #3D2A18" }}>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "1.875rem", fontWeight: 700, color: "#F4EDE1", marginBottom: 10 }}>
          Ready to <em style={{ color: "var(--color-gold-light)" }}>tiagong</em>?
        </h2>
        <p style={{ color: "#C9B58E", fontSize: "0.875rem", marginBottom: 24 }}>
          Pick a path. Every phrase you learn keeps a thread of Singapore alive.
        </p>
        <div className="about-cta-buttons">
          <button onClick={() => router.push("/")} className="btn-primary" style={{ fontSize: "0.9375rem" }}>Start Learning</button>
          <button onClick={() => router.push("/community/people?show=sinsehs")} className="btn-on-dark">Find a Sin Seh</button>
          <button onClick={() => router.push("/associations")} className="btn-on-dark">Browse Associations</button>
        </div>
      </div>
    </div>
  );
}
