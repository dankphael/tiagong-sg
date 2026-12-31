'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dialects, huayKuan } from "@/data/staticData";
import { dictionaryWordCount } from "@/lib/wordCount";
import { CONTACT_EMAIL } from "@/lib/contact";
import ContactLink from "@/components/ContactLink";
import ContactForm from "@/components/ContactForm";

const STORY = [
  ["A heritage at risk", "Since the 1980 Speak Mandarin Campaign, dialect use in Singapore's Chinese households has fallen dramatically. Where once Hokkien, Cantonese, Teochew, Hakka, and Hainanese filled wet markets, kopitiams, and family dinners, today many young Singaporeans can no longer hold a full conversation with their grandparents."],
  ["What we stand to lose", "Dialects carry what Mandarin and English cannot. Hokkien proverbs about the sea and sweat. Cantonese banter that turns kinship into comedy. Teochew lullabies. Hakka resilience. Hainanese coffee orders. When a dialect goes quiet, an entire way of seeing the world goes with it — recipes, rituals, jokes, kinship terms that have no equivalent anywhere else."],
  ["How tiagongSG helps", "We're not trying to replace your grandparents — we're trying to give you a reason to call them. tiagongSG is a starting point: a phrase, a tone, a conversation opener. The real learning happens at the dinner table. Use the platform to begin; let your family teach you the rest."],
];

const STEPS = [
  ["01", "--dialect-hokkien", "Choose your dialect", "Five Singapore dialects to explore — pick where your roots lie, or where curiosity leads.", "/learn"],
  ["02", "--dialect-cantonese", "Learn phrases & idioms", "Flashcards, fill-in-the-blank exercises and a daily challenge to build vocabulary your grandparents would recognise.", "/learn"],
  ["03", "--dialect-teochew", "Find a Sin Seh", "Connect with fluent mentors in our community who can guide you through real conversations.", "/community/people?show=sinsehs"],
  ["04", "--dialect-hakka", "Practice in Singlish", "See how dialect words already live in everyday Singlish — and use them with confidence.", "/singlish"],
];

const FAQ = [
  { q: "Is tiagongSG free?", a: "Yes, completely free. This is a non-commercial project for cultural preservation — no paywalls, no ads." },
  { q: "Why these five dialects?", a: "Hokkien, Cantonese, Teochew, Hakka, and Hainanese are the major Chinese dialect groups in Singapore by historical immigration. They shaped the kopitiam, the wet market, and the family table." },
  { q: "Who built this?", a: "Raphael — a Singaporean who grew up in a Teochew-speaking household and wanted a way to keep that world alive. See the Founder Note above." },
  { id: "sourcing", q: "How are the phrases sourced?", a: "Two ways. Members add words they know are missing, which a custodian for that dialect checks before they go live. The starting set was drafted with the help of large language models (Qwen and Claude), and each of those entries is labelled \"AI draft\" until a custodian verifies it. We're aware that AI-generated translations need human verification — which is exactly why corrections, pronunciations, and alternate meanings from fluent speakers publish immediately and the community votes on what's accurate, rather than waiting on a small review team. We'd rather be transparent about this than hide it." },
  { q: "What's a \"Sin Seh\"?", a: "Sin Seh (先生) is the Hokkien/Teochew term for a teacher, doctor, or wise mentor. The mentorship feature pairs learners with fluent speakers in the community who are willing to teach." },
  { q: "Can I contribute phrases or corrections?", a: "Yes — every dictionary entry has buttons to add your own interpretation, a pronunciation, an example, or a correction, and these publish immediately for the community to vote on. Brand-new words go on the Contribute page instead, where a Language Custodian for that dialect reviews them before they join the dictionary." },
  { q: "Is my learning data private?", a: "Your progress is stored only to track your own learning journey. We don't sell or share data, and we don't run third-party trackers." },
  { id: "voice", q: "How are my voice recordings used and protected?", a: "We use them only to preserve and teach Singapore's dialects and to build non-commercial community language tools (such as speech-to-text and pronunciation aids for seniors), never commercially. We never sell them or use them for advertising. If you're 18 or over, your recordings are public unless you say No to everyone hearing your voice. You choose whether to show your first name, a nickname, no name or your full name. Only signed-in members see a full name. You can delete any recording yourself, any time. Some phones may still be able to play it for up to an hour." },
  { q: "Will more dialects be added?", a: "The focus is on Singapore's five main dialects. Extensions to other dialects (Foochow / Hock Chew, Henghua, etc.) are possible in the future as the custodian team grows." },
];

const NEXT = [
  ["Custodian-validated dictionary", "Replace AI drafts with fluent-speaker-verified entries across all five dialects."],
  ["Audio pronunciation", "Native-speaker recordings for every phrase — so learners hear, not just read."],
  ["Classroom partnerships", "Bring tiagongSG into Singapore schools and community centres as a heritage learning tool."],
  ["Community meetups", "In-person practice sessions co-hosted with clan associations (huay kuan)."],
];

// Emails begun for you: a button each, under the contact form.
const EMAILS = [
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
];

export default function AboutPage() {
  const { apiWords, loadDictionary } = useApp();
  const [memberCount, setMemberCount] = useState(0);

  useEffect(() => { loadDictionary(); }, [loadDictionary]);

  // /about#contact (from /associations): the page is long and may still be
  // settling when the browser jumps, so go there once it has.
  useEffect(() => {
    const linked = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (linked?.tagName === "DETAILS") linked.open = true;
    if (window.location.hash !== "#contact") return;
    const go = () => document.getElementById("contact")?.scrollIntoView({ block: "start", behavior: "instant" });
    let at = null;
    const timers = [
      setTimeout(() => { go(); at = window.scrollY; }, 300),
      // Again if the page moved under it, but not if they've scrolled on.
      setTimeout(() => { if (Math.abs(window.scrollY - at) < 100) go(); }, 1200),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  // Members can't be listed signed out, so this is a count-only address.
  useEffect(() => {
    fetch("/api/users/count")
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setMemberCount(data.count); })
      .catch(() => {});
  }, []);

  const stats = [
    ["Members", memberCount],
    // Same count as /community and /dictionary (see lib/wordCount).
    ["Dictionary words", dictionaryWordCount(apiWords)],
    ["Dialects", dialects.length],
    ["Associations", huayKuan.length],
  ];

  return (
    <div className="monograph">
      <div className="print-page">
        <header className="monograph-title">
          <h1>A language lost is a <em>worldview lost.</em></h1>
          <p>We&apos;re rebuilding the bridge between generations — one phrase at a time.</p>
        </header>

        <dl className="monograph-stats">
          {stats.map(([label, n]) => (
            <div key={label}><dt>{label}</dt><dd>{n > 0 ? n.toLocaleString("en-SG") : "—"}</dd></div>
          ))}
        </dl>

        <section className="monograph-story" aria-labelledby="story-title">
          <div className="monograph-aside">
            <h2 id="story-title">The story</h2>
            <figure className="monograph-saying">
              <blockquote lang="zh-Hans"><span>老人言，</span><span>金不换</span></blockquote>
              <figcaption>An elder&apos;s words are worth more than gold.</figcaption>
            </figure>
          </div>
          <div className="monograph-prose">
            {STORY.map(([title, text]) => (
              <div key={title}><h3>{title}</h3><p>{text}</p></div>
            ))}
            <aside className="monograph-founder" aria-labelledby="founder-title">
              <h3 id="founder-title">Founder note</h3>
              <p>
                Built by <strong>Raphael</strong>, a Singaporean who spent much of his childhood in his grandparents&apos; Teochew-speaking household. Nostalgic for those days, he is building a platform where the social significance of culture and heritage can still shine in an increasingly monolingual Singapore.
              </p>
            </aside>
          </div>
        </section>

        <section aria-labelledby="how-title">
          <h2 id="how-title">How it works</h2>
          <ol className="monograph-steps">
            {STEPS.map(([n, color, title, text, href]) => (
              <li key={n} style={{ borderTopColor: `var(${color})` }}>
                <Link href={href}>
                  <span className="monograph-step-n" style={{ color: `var(${color})` }} aria-hidden="true">{n}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <span className="monograph-go">Go →</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="lacquer-band on-lacquer monograph-join" aria-labelledby="join-title">
        <div className="lacquer-band-inner">
          <div>
            <div className="eyebrow">Join the team</div>
            <h2 id="join-title">Speak a dialect fluently? <em>Help validate our dictionary.</em></h2>
            <p>
              Right now, our phrases are drafted with the help of AI (Qwen and Claude), and language is dynamic — spellings, meanings, and everyday usage shift between generations and families. That&apos;s why corrections, pronunciations, examples, and alternate meanings from fluent speakers go live immediately on the <Link href="/contribute">Contribute</Link> page — credited to you — and the community&apos;s own votes decide what rings true to how the dialect is actually spoken. Our <strong>Language Custodians</strong>{" "}focus on the one thing that still needs a human gate: approving brand-new words before they join the dictionary, plus handling flagged issues and removing anything that shouldn&apos;t be up.
            </p>
            <p>
              <Link href="/how-we-write">How we write dialects</Link>: the characters, the one spelling system we use for each dialect, and what &ldquo;AI draft&rdquo; and &ldquo;Checked&rdquo; mean.
            </p>
          </div>
          <ul className="monograph-custodians">
            {dialects.map(d => (
              <li key={d.id}>
                <Link href="/contribute">
                  <span lang="zh-Hans" style={{ color: `var(--dialect-${d.id}-dark)` }}>{d.chinese}</span>
                  <strong>{d.name} Custodian</strong>
                  <span className="monograph-go">Apply →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="print-page">
        <section className="monograph-split" aria-labelledby="faq-title">
          <h2 id="faq-title">Frequently asked</h2>
          <div className="monograph-faq">
            {FAQ.map(item => (
              <details key={item.q} id={item.id}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="monograph-split" aria-labelledby="next-title">
          <h2 id="next-title">What&apos;s next</h2>
          <ul className="ledger">
            {NEXT.map(([title, text]) => (
              <li key={title} className="ledger-row"><div className="ledger-main"><strong className="ledger-title">{title}</strong><span className="ledger-note">{text}</span></div></li>
            ))}
          </ul>
        </section>

        <section id="contact" className="monograph-split" aria-labelledby="contact-title">
          <h2 id="contact-title">Get in touch</h2>
          <div>
            <p>
              Spotted a translation error? Flag it directly on the entry in the <Link href="/dictionary">Dictionary</Link> — no email needed.
              For everything else, email us directly at{" "}
              <ContactLink />{" "}or write your message here.
            </p>
            <ContactForm />
            <h3>Or start from an email we&apos;ve begun for you</h3>
            <div className="monograph-emails">
              {EMAILS.map(({ label, template }) => {
                const [subject, ...rest] = template.split("\n");
                const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject.replace(/^Subject: /, ""))}&body=${encodeURIComponent(rest.join("\n").trim())}`;
                return <a key={label} href={href} className="btn-text-rule">{label} →</a>;
              })}
            </div>
            <p>Each one opens your email app with a message started for you. Fill in the parts in [brackets], then send.</p>
          </div>
        </section>
      </div>

      <section className="lacquer-band on-lacquer flush-footer monograph-end" aria-labelledby="ready-title">
        <div className="lacquer-band-inner">
          <div>
            <h2 id="ready-title">Ready to <em>tiagong</em>?</h2>
            <p>Pick a path. Every phrase you learn keeps a thread of Singapore alive.</p>
          </div>
          <div className="monograph-paths">
            <Link href="/learn" className="btn btn-ink btn-lg">Start learning</Link>
            <Link href="/community/people?show=sinsehs" className="btn btn-on-dark btn-lg">Find a Sin Seh</Link>
            <Link href="/associations" className="btn btn-on-dark btn-lg">Browse associations</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
