'use client';

import Image from "next/image";
import Link from "next/link";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";
import BigRecorder from "@/components/check/BigRecorder";

// /contribute for someone who isn't signed in: how recording works, a
// microphone test that never leaves the phone, recording a word with no
// account (held for a check), and the family link.
// `next`: the /contribute address to come back to after signing in.
const STEPS = [
  ["选一个您会说的词", "Pick a word you know."],
  ["按大按钮，照平时那样说", "Tap the big button and say it the way you do at home."],
  ["听一遍，再发送", "Listen back, then send it."],
];
const zh = { fontFamily: "var(--font-chinese)" };
const body = { fontSize: "1.0625rem", color: "#5E4F3E", lineHeight: 1.6, margin: "0 0 14px" };
const heading = { fontFamily: "var(--font-serif)", fontWeight: 600, fontSize: "1.5rem", lineHeight: 1.25, color: "#1B1511", margin: "0 0 8px" };
const card = { padding: "22px 20px", marginBottom: 20 };

export default function SignedOutStudio({ next }) {
  return (
    <>
      <section className="art-panel" style={{ marginBottom: 20 }} aria-labelledby="studio-title">
        <div className="art-panel-img">
          <Image src="/images/contribute-record-guide.webp" alt="An older man speaking into a microphone at a kopitiam table, with a pot of tea" fill sizes="(max-width: 640px) 100vw, 390px" priority />
        </div>
        <div className="art-panel-body">
          <h2 id="studio-title"><span style={zh} lang="zh">您的声音，让方言活下去。</span><br />Your voice keeps a dialect alive.</h2>
          <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 14 }}>
            {STEPS.map(([cn, en], i) => (
              <li key={en} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: 40, height: 40, borderRadius: "50%", background: "#A3271F", color: "white", fontSize: "1.25rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                <span style={{ fontSize: "1.0625rem", lineHeight: 1.45, color: "#1B1511" }}><span style={{ ...zh, display: "block" }} lang="zh">{cn}</span>{en}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="card" style={card} aria-labelledby="mic-title">
        <h2 id="mic-title" style={heading}><span style={zh} lang="zh">先试试麦克风</span> Try your microphone</h2>
        <p style={body}>
          <span style={{ ...zh, display: "block" }} lang="zh">说什么都可以。最多5秒。声音只留在您的手机里，不会发送。</span>
          Say anything, up to 5 seconds. It stays on your phone and is never sent to us.
        </p>
        <BigRecorder local maxMs={5000} />
      </section>

      <section className="card" style={card} aria-labelledby="guest-title">
        <h2 id="guest-title" style={heading}><span style={zh} lang="zh">录一个词，不用登入</span><br />Record a word, no account needed</h2>
        <p style={body}>
          <span style={{ ...zh, display: "block" }} lang="zh">您说哪种方言？我们会先听过，才会公开。</span>
          Which dialect do you speak? We listen first, before anything is public.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
          {dialects.map(d => (
            <Link key={d.id} href={`/record/start/${d.id}`} prefetch={false}
              style={{ minHeight: 56, padding: "8px 14px", borderRadius: 12, border: "2px solid #CDBFA8", background: "white", color: "#1B1511", fontSize: "1.0625rem", fontWeight: 700, display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
              <DialectSeal dialect={d} size={28} /> <span><span style={zh} lang="zh">{d.chinese}</span> {d.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="card" style={{ ...card, padding: 0, overflow: "hidden" }} aria-labelledby="family-title">
        <div style={{ position: "relative", aspectRatio: "16 / 9", maxHeight: 280, width: "100%" }}>
          <Image src="/images/family-whatsapp-invite.webp" alt="" fill sizes="(max-width: 900px) 100vw, 860px" style={{ objectFit: "cover" }} />
        </div>
        <div style={{ padding: "20px" }}>
          <h2 id="family-title" style={heading}>Does your parent or grandparent speak dialect?</h2>
          <p style={body}>Make a link and send it to them on WhatsApp. They tap it and say one word at a time. They don&apos;t need an account. You do, to make the link.</p>
          <Link href={`/signin?next=${encodeURIComponent("/profile#family-link")}`} className="btn-primary" style={{ textDecoration: "none", minHeight: 48, display: "inline-flex", alignItems: "center" }}>Sign in to make a family link</Link>
        </div>
      </section>

      <section className="card" style={card} aria-labelledby="signin-title">
        <h2 id="signin-title" style={heading}>Have an account?</h2>
        <p style={body}>Sign in to add words and examples, and to get credit for your recordings.</p>
        <Link href={`/signin?next=${encodeURIComponent(next)}`} className="btn-secondary" style={{ textDecoration: "none", minHeight: 48, display: "inline-flex", alignItems: "center" }}>Sign in</Link>
      </section>
    </>
  );
}
