'use client';

import Image from "next/image";
import Link from "next/link";
import { dialects } from "@/data/staticData";
import BigRecorder from "@/components/check/BigRecorder";
import PointsAddUp from "@/components/contribute/PointsAddUp";
import { guestRecordingOn } from "@/lib/guestRecording";

// /contribute for someone who isn't signed in — aligned with the signed-in
// Contribute design scheme (say-panel hero + 3-card strip + 100-word board
// + dialect tiles + photo cards + PointsAddUp).
const STEPS = [
  ["一", "选一个您会说的词", "Pick a word you know", "Big Chinese characters with the English meaning."],
  ["二", "按红色麦克风，自然地说", "Tap the mic & speak", "Say it like you do at home — 3 to 5 seconds."],
  ["三", "听一听，再保存", "Listen back & save", "Shows your first name, or choose a nickname / no name."],
];
const TEST_MS = 6000;

function Zh({ children, inline }) {
  return <span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)", display: inline ? "inline" : "block" }}>{children}</span>;
}
const signIn = to => `/signin?next=${encodeURIComponent(to)}`;

// Sits right below the say-panel hero (in the same slot as Standing for members):
// 3 compact step boxes + a clear sign-in banner.
export function SignedOutSteps({ next }) {
  return (
    <section aria-label="How recording works">
      <div className="you-row you-row--equal">
        {STEPS.map(([num, zh, title, note]) => (
          <div key={title} className="you-box">
            <span className="you-seal" lang="zh-Hans" aria-hidden>{num}</span>
            <div className="you-rank">
              <strong><Zh>{zh}</Zh>{title}</strong>
              <p>{note}</p>
            </div>
          </div>
        ))}
      </div>
      <Link href={signIn(next)} className="check-banner" style={{ background: "var(--ink)", marginBottom: 0 }}>
        <span className="check-banner-cn" lang="zh-Hans" aria-hidden>登入</span>
        <span className="check-banner-text">
          <strong><span lang="zh-Hans">登入保存您的声音</span> Sign in to save your voice &amp; earn points</strong>
          Keep track of the words you&apos;ve recorded, earn Builder points, and unlock family links.
        </span>
        <span className="check-banner-go">Sign in →</span>
      </Link>
    </section>
  );
}

export default function SignedOutStudio({ next }) {
  return (
    <>
      <section id="pick-word" className="home-block" aria-labelledby="pick-title">
        <div className="words-head">
          <div>
            <h2 id="pick-title"><Zh inline>选一种方言录音</Zh> Record in any dialect</h2>
            <p>
              {guestRecordingOn()
                ? "No account needed to try (18+): a checker listens before anyone else hears it. Under-18 recordings stay private to checkers."
                : "Your recording helps learners hear real Singapore dialect voices."}
            </p>
          </div>
        </div>
        <div className="home-grid home-tiles">
          {dialects.map(d => (
            <Link key={d.id} href={`/record/start/${d.id}`} prefetch={false} className="home-tile" style={{ "--tile": d.color }}>
              <span lang="zh-Hans" aria-hidden>{d.seal}</span>
              {d.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="home-block" aria-labelledby="family-title">
        <div className="words-head">
          <div>
            <h2 id="family-title"><Zh inline>和阿嬷、阿公一起录音</Zh> Pass the mic: record with family</h2>
            <p>You sign in first — Ah Ma or Ah Gong won&apos;t need an account.</p>
          </div>
        </div>
        <div className="home-grid home-carry">
          <Link href={signIn("/family?how=together")} className="home-card ways-card">
            <span className="ways-photo">
              <Image src="/images/contribute-record-guide.webp" alt="A smiling elderly Singaporean speaker comfortably recording a phrase over tea" fill sizes="(max-width: 767px) 112px, 520px" />
            </span>
            <span className="ways-text">
              <strong><Zh>现在坐在一起？在这个手机上录音</Zh>Sitting together? Record on this phone</strong>
              <span>Open a recording page on this phone and pass it over. No sign-in needed for them (18+).</span>
              <span className="ways-points">Start together →</span>
            </span>
          </Link>

          <Link href={signIn("/family")} className="home-card ways-card">
            <span className="ways-photo">
              <Image src="/images/family-whatsapp-invite.webp" alt="Two generations' hands resting across a kopitiam table connected by warm golden soundwaves" fill sizes="(max-width: 767px) 112px, 520px" />
            </span>
            <span className="ways-text">
              <strong><Zh>用 WhatsApp 发一个家人录音链接</Zh>Not together? Send a WhatsApp family link</strong>
              <span>They tap the link and record one big word at a time — no account needed.</span>
              <span className="ways-points">Make a family link →</span>
            </span>
          </Link>
        </div>
      </section>

      <PointsAddUp />
    </>
  );
}

// "Test your microphone": up to 6 seconds, kept on the phone. Shown when the
// speaker taps "Test my microphone" inside the say-panel.
export function MicTestCard({ after, sample = false }) {
  return (
    <section className="desk-section mic-test" aria-labelledby="mic-title">
      <h2 id="mic-title"><Zh>试一试麦克风</Zh>Try your microphone</h2>
      <div>
      {sample && (
        <div className="mic-sample">
          <div lang="zh" className="mic-sample-cn">你好</div>
          <div>Hello / How are you?</div>
          <div className="mic-sample-say">Hokkien <span lang="nan-Latn">lí-hó</span></div>
        </div>
      )}
      <BigRecorder local maxMs={TEST_MS}
        startLabel={<span><Zh>试一试麦克风</Zh>Test your microphone</span>}
        playLabel={<span><Zh inline>听我的录音</Zh> Play back my test</span>}
        afterTest={<div role="status" className="mic-ok"><Zh>可以听到您的声音。</Zh>Your microphone works.{!sample && after}</div>} />
      <p className="contribute-note">
        <Zh>最多录 {TEST_MS / 1000} 秒。我们不会保存，也不会发送出去。</Zh>
        Records up to {TEST_MS / 1000}{" "}seconds. We don&apos;t save it or send it anywhere.
      </p>
      {sample && after}
      </div>
    </section>
  );
}
