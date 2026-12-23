'use client';

import Image from "next/image";
import Link from "next/link";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";
import { guestRecordingOn } from "@/lib/guestRecording";
import BigRecorder from "@/components/check/BigRecorder";

// /contribute for someone who isn't signed in: how recording works, a
// microphone test that never leaves the phone, recording a word with no
// account (held for a check, and only if lib/guestRecording.js is on), and the family link.
// Words: ops/marketing/ux-handoff-copy.md (sections 2, 3 and 7). Copy both
// languages from there.
// `next`: the /contribute address to come back to after signing in.
const STEPS = [
  ["选一个您会说的词。", "屏幕上会有中文字和英文。", "Pick a word you know.", "You'll see it in Chinese characters and English."],
  ["按一下大按钮，用您家里平时的说法说。", "说完再按一下，就停了。", "Tap the big button and say it.", "Say it the way you do at home. Tap again to stop."],
  ["听一听，再发送。", "不满意？可以再录。", "Listen, then send.", "Not happy with it? Record it again."],
];
const body = { fontSize: "1.0625rem", color: "#5E4F3E", lineHeight: 1.6, margin: "0 0 14px" };
const heading = { fontFamily: "var(--font-serif)", fontWeight: 600, fontSize: "1.5rem", lineHeight: 1.25, color: "#1B1511", margin: "0 0 8px" };
const card = { padding: "22px 20px", marginBottom: 20 };
const button = { textDecoration: "none", minHeight: 52, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 };

function Zh({ children, inline }) {
  return <span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)", display: inline ? "inline" : "block" }}>{children}</span>;
}

export default function SignedOutStudio({ next }) {
  const pickWord = <a href="#pick-word" className="btn-primary" style={button}><Zh inline>选一个词</Zh> Pick a word</a>;
  return (
    <>
      <section className="art-panel" style={{ marginBottom: 20 }} aria-labelledby="studio-title">
        <div className="art-panel-img">
          <Image src="/images/contribute-record-guide.webp" alt="A smiling elderly Singaporean speaker comfortably recording a phrase over tea" fill sizes="(max-width: 768px) 92vw, 440px" preload />
        </div>
        <div className="art-panel-body">
          <h2 id="studio-title"><Zh>您的声音，能让方言传下去。</Zh>Your voice keeps a dialect alive.</h2>
          <p style={{ ...body, margin: 0 }}>{guestRecordingOn()
            ? <><Zh>用手机录一个词就行，不用登入。</Zh>Record one word on your phone. You don&apos;t need an account.</>
            : <><Zh>用手机就可以录音。先选一个词，再登入录音。免费的，您随时可以删除录音。</Zh>Record words on your phone. Pick a word, then sign in to record it. It&apos;s free, and you can delete your recordings any time.</>}</p>
          <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 14 }}>
            {STEPS.map(([zhBold, zhRest, enBold, enRest], i) => (
              <li key={enBold} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: 40, height: 40, borderRadius: "50%", background: "#A3271F", color: "white", fontSize: "1.25rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                <span style={{ fontSize: "1.0625rem", lineHeight: 1.5, color: "#1B1511" }}><Zh><strong>{zhBold}</strong>{zhRest}</Zh><strong>{enBold}</strong> {enRest}</span>
              </li>
            ))}
          </ol>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {pickWord}
            <Link href={`/signin?next=${encodeURIComponent(next)}`} className="btn-secondary" style={button}><Zh inline>登入</Zh> Sign in</Link>
          </div>
        </div>
      </section>

      <section id="pick-word" className="card" style={{ ...card, scrollMarginTop: 80 }} aria-labelledby="pick-title">
        <h2 id="pick-title" style={heading}><Zh>选一个词</Zh>Pick a word</h2>
        <p style={body}><Zh>您说哪种方言？</Zh>Which dialect do you speak?</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 16 }}>
          {dialects.map(d => (
            <Link key={d.id} href={`/record/start/${d.id}`} prefetch={false}
              style={{ minHeight: 56, padding: "8px 14px", borderRadius: 12, border: "2px solid #CDBFA8", background: "white", color: "#1B1511", fontSize: "1.0625rem", fontWeight: 700, display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
              <DialectSeal dialect={d} size={28} /> <span><Zh inline>{d.chinese}</Zh> {d.name}</span>
            </Link>
          ))}
        </div>
        {guestRecordingOn() ? <>
        <p style={body}><Zh>不登入：别人听到之前，检查的人会先听。</Zh><strong>No account:</strong> a checker listens before anyone else hears it.</p>
        <p style={body}>
          <Zh>登入后：录音一发送，大家就能听到，也会显示您的名字，不显示姓氏。</Zh>
          <strong>Signed in:</strong> your recording is public straight away, with your first name.
        </p>
        <p style={{ ...body, margin: 0 }}><Zh>不登入录音的人，必须年满 18 岁。</Zh>You must be 18 or older to record without an account.</p>
        </> : (
          <p style={{ ...body, margin: 0 }}>
            <Zh>录音一发送，大家就能听到，也会显示您的名字，不显示姓氏。您可以在个人资料里改用别的名字，或者不显示名字。如果您未满18岁，只有检查的人能听到。</Zh>
            Your recording is public straight away, with your first name. You can choose another name, or no name, in your profile. If you&apos;re under 18, only the people checking words can hear it.
          </p>
        )}
      </section>

      <MicTestCard after={pickWord} />

      <section className="card" style={{ ...card, padding: 0, overflow: "hidden" }} aria-labelledby="family-title">
        <div style={{ position: "relative", aspectRatio: "16 / 9", maxHeight: 280, width: "100%" }}>
          <Image src="/images/family-whatsapp-invite.webp" alt="Two generations' hands resting across a kopitiam table connected by warm golden soundwaves" fill sizes="(max-width: 768px) 92vw, 560px" style={{ objectFit: "cover" }} />
        </div>
        <div style={{ padding: 20 }}>
          <h2 id="family-title" style={heading}><Zh>您家里有会说方言的长辈吗？</Zh>Have a parent or grandparent who speaks dialect?</h2>
          <p style={body}>
            <Zh>做一个链接，用 WhatsApp 发给他们。他们按一下链接就可以录音。屏幕上一次只有一个词，字很大。他们不用登入。</Zh>
            Make a link and send it on WhatsApp. They tap it and record, one big word at a time. They don&apos;t need an account.
          </p>
          <Link href={`/signin?next=${encodeURIComponent("/profile#family-link")}`} className="btn-primary" style={button}><span><Zh>做一个家人录音链接</Zh>Make a family link</span></Link>
          <p style={{ ...body, margin: "10px 0" }}><Zh>您要先登入，他们不用。</Zh>You&apos;ll sign in first. They won&apos;t need to.</p>
          <p style={{ ...body, fontSize: "1rem", margin: 0 }}><Zh>录音的人必须年满 18 岁。谁可以听到录音，由他们自己决定。</Zh>For speakers aged 18 and over. They choose who can hear their recordings.</p>
        </div>
      </section>
    </>
  );
}

// "Try your microphone": a 5-second test that stays on the phone. Shown
// signed out and, for members (elders sign in too), on the Contribute menu.
export function MicTestCard({ after }) {
  return (
      <section className="card" style={card} aria-labelledby="mic-title">
        <h2 id="mic-title" style={heading}><Zh>试一试麦克风</Zh>Try your microphone</h2>
        <p style={body}>
          <Zh>最多录 5 秒，听听自己的声音。这个测试只留在您的手机里，我们不会保存，也不会发送出去。</Zh>
          Record up to 5 seconds and hear yourself. This test stays on your phone. We don&apos;t save it or send it anywhere.
        </p>
        <BigRecorder local maxMs={5000} afterTest={
          <div role="status" style={{ textAlign: "center" }}>
            <p style={{ ...body, color: "#1B1511" }}><Zh>就是这么简单。现在录一个真正的词，好吗？</Zh>That&apos;s all there is to it. Ready to record a real word?</p>
            {after}
          </div>
        } />
      </section>
  );
}
