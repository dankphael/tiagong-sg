'use client';

import Image from "next/image";
import Link from "next/link";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";
import { FamilyLinkIcon, RecordMicIcon } from "@/components/icons";
import BigRecorder from "@/components/check/BigRecorder";
import PointsTable from "@/components/contribute/PointsTable";
import { guestRecordingOn } from "@/lib/guestRecording";

// /contribute for someone who isn't signed in (design prescription 3.2 A):
// how recording works, a microphone test that never leaves the phone, the
// two ways to record with family, and the points. Words: the prescription,
// as changed in prescription-copy-cmo.md (C7 to C16) and prescription-clo.md.
// `next`: the /contribute address to come back to after signing in.
const STEPS = [
  ["选一个您会说的词。", "屏幕上有大字和英文意思。", "Pick a word you know.", "Big Chinese characters, with the English meaning."],
  ["按红色的麦克风，自然地说。", "大约3到5秒。", "Tap the red mic and speak naturally.", "3 to 5 seconds."],
  ["听一听，再保存。", "录音会显示您的名字，不显示姓氏。您可以在个人资料里改用化名，或者不显示名字。", "Listen back & save.", "It shows your first name. You can choose a nickname or no name in your profile."],
];
const TEST_MS = 6000;

function Zh({ children, inline }) {
  return <span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)", display: inline ? "inline" : "block" }}>{children}</span>;
}
const signIn = to => `/signin?next=${encodeURIComponent(to)}`;

export default function SignedOutStudio({ next }) {
  return (
    <>
      <section className="contribute-hero" aria-labelledby="studio-title">
        <div className="contribute-hero-body">
          <h1 id="studio-title"><Zh>您的声音，能让方言传下去。</Zh>Your voice keeps a dialect alive.</h1>
          <p className="contribute-lead">
            <Zh>您不需要当老师。只要像在家里那样，说说每天用的词。每个录音只要几秒钟。</Zh>
            You don&apos;t need to be a teacher. Just say everyday words the way your family says them — each recording takes only a few seconds.
          </p>
          <ol className="contribute-steps">
            {STEPS.map(([zhBold, zhRest, enBold, enRest], i) => (
              <li key={enBold}>
                <span className="contribute-step-n" aria-hidden="true">{i + 1}</span>
                <span><Zh><strong>{zhBold}</strong>{zhRest}</Zh><strong>{enBold}</strong>{" "}{enRest}</span>
              </li>
            ))}
          </ol>
          <p className="contribute-note">
            <Zh>录音一发送，大家就能听到。如果您未满18岁，只有检查的人能听到。</Zh>
            Your recording is public straight away. If you&apos;re under 18, only the people checking words can hear it.
          </p>
        </div>
        <div className="contribute-hero-img">
          <Image src="/images/contribute-record-guide.webp" alt="A smiling elderly Singaporean speaker comfortably recording a phrase over tea" fill sizes="(max-width: 768px) 92vw, 440px" preload />
        </div>
      </section>

      <MicTestCard sample after={
        <Link href={signIn(next)} className="btn-primary btn-lg contribute-wide"><span><Zh>准备好了吗？登入后，就可以录下您的声音 →</Zh>Ready? Sign in to save your real voice →</span></Link>
      } />

      <section id="pick-word" className="card contribute-card" style={{ scrollMarginTop: 80 }} aria-labelledby="pick-title">
        <h2 id="pick-title"><Zh>选一个词</Zh>Pick a word</h2>
        <p><Zh>您说哪种方言？</Zh>Which dialect do you speak?</p>
        <div className="contribute-dialects">
          {dialects.map(d => (
            <Link key={d.id} href={`/record/start/${d.id}`} prefetch={false}>
              <DialectSeal dialect={d} size={28} /> <span><Zh inline>{d.chinese}</Zh> {d.name}</span>
            </Link>
          ))}
        </div>
        {guestRecordingOn() && <>
          <p><Zh>不登入：别人听到之前，检查的人会先听。</Zh><strong>No account:</strong>{" "}a checker listens before anyone else hears it.</p>
          <p><Zh>不登入录音的人，必须年满 18 岁。</Zh>You must be 18 or older to record without an account.</p>
        </>}
      </section>

      <section className="card contribute-card contribute-family" aria-labelledby="family-title">
        <div className="contribute-family-img">
          <Image src="/images/family-whatsapp-invite.webp" alt="Two generations' hands resting across a kopitiam table connected by warm golden soundwaves" fill sizes="(max-width: 768px) 92vw, 560px" />
        </div>
        <div className="contribute-family-body">
          <h2 id="family-title"><Zh>和阿嬷、阿公一起录音</Zh>Pass the mic: record with Ah Ma or Ah Gong</h2>
          <div className="contribute-modes">
            <div>
              <p>
                <Zh><strong>现在坐在一起吗？</strong>在这个手机上打开录音页，再把手机交给他们。他们自己回答问题，不用登入。录音的人必须年满18岁。</Zh>
                <strong>Sitting together right now?</strong>{" "}Open a recording page on this phone and pass it over. They answer the questions themselves and don&apos;t need to sign in. For speakers aged 18 and over.
              </p>
              <Link href={signIn("/family?how=together")} className="btn-primary btn-lg"><RecordMicIcon size={20} /> <span><Zh>在这个手机上录音</Zh>Record on this phone</span></Link>
            </div>
            <div>
              <p>
                <Zh><strong>不在一起吗？用 WhatsApp 发一个家人录音链接。</strong>他们按一下链接就可以录音，屏幕上一次只有一个词，字很大。他们不用登入。</Zh>
                <strong>Not together? Send a WhatsApp family link.</strong>{" "}They tap it and record, one big word at a time. They don&apos;t need an account.
              </p>
              <Link href={signIn("/family")} className="btn-secondary btn-lg"><FamilyLinkIcon size={20} /> <span><Zh>做一个家人录音链接</Zh>Make a family link</span></Link>
            </div>
          </div>
          <p className="contribute-note"><Zh>您要先登入，他们不用。</Zh>You&apos;ll sign in first. They won&apos;t need to.</p>
        </div>
      </section>

      <PointsTable />
    </>
  );
}

// "Test your microphone": up to 6 seconds, kept on the phone. Shown signed
// out (with a word to say) and on members' Contribute menu.
export function MicTestCard({ after, sample = false }) {
  return (
    <section className="card contribute-card mic-test" aria-labelledby="mic-title">
      <h2 id="mic-title"><Zh>试一试麦克风</Zh>Try your microphone</h2>
      {sample && (
        <div className="mic-sample">
          <div lang="zh" className="mic-sample-cn">你好</div>
          <div>Hello / How are you?</div>
          <div className="mic-sample-say">Hokkien <span lang="nan-Latn">lí-hó</span></div>
        </div>
      )}
      <BigRecorder local maxMs={TEST_MS}
        startLabel={<span><Zh>试一试麦克风（录音只留在您的手机里）</Zh>Test your microphone (stays on your device)</span>}
        playLabel={<span><Zh inline>听我的录音</Zh> Play back my test</span>}
        afterTest={<div role="status" className="mic-ok"><Zh>可以听到您的声音。</Zh>Your microphone works.{!sample && after}</div>} />
      <p className="contribute-note">
        <Zh>最多录 {TEST_MS / 1000} 秒。我们不会保存，也不会发送出去。</Zh>
        Records up to {TEST_MS / 1000}{" "}seconds. We don&apos;t save it or send it anywhere.
      </p>
      {sample && after}
    </section>
  );
}
