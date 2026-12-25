import Link from "next/link";

// Under the sign-in controls (prescription 3.2 B; words C1 from the CMO and
// CLO). The terms, privacy page, consent text and FAQ make the same promises:
// change them together.
export default function VoiceRightsNote() {
  return (
    <aside className="voice-rights" aria-label="How we use your voice">
      <p lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)" }}>
        我们只用您的录音来保存和传承新加坡的方言，不作商业用途。我们绝不出售您的录音，也不会用它来训练模仿人声的商业人工智能（AI）。您可以用化名，或者不显示名字，也可以随时删除任何录音。请看<Link href="/privacy">隐私说明</Link>和<Link href="/terms">使用条款</Link>。
      </p>
      <p>
        We use your voice recordings strictly for non-commercial Singapore dialect preservation. We never sell them or use them to train commercial voice-cloning AI. Choose a nickname or stay anonymous, and delete any recording anytime. See our <Link href="/privacy">Privacy Policy</Link> &amp; <Link href="/terms">Terms</Link>.
      </p>
    </aside>
  );
}
