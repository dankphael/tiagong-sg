import { PRIVATE_VOICE } from "@/lib/consentCopy";

// Shown in place of "your recording is public" to members whose recordings
// only the checkers hear (currentUser.voicePrivate, see lib/voice.js).
export default function PrivateVoiceNote({ reason, style, more = false }) {
  const c = PRIVATE_VOICE[reason] || PRIVATE_VOICE.age;
  return (
    <div className="consent-note" style={{ borderTop: "1px solid var(--rule)", paddingTop: 12, fontSize: "1rem", lineHeight: 1.5, color: "var(--ink)", textAlign: "left", ...style }}>
      <p lang="zh-Hans" style={{ margin: "0 0 4px", fontFamily: "var(--font-chinese)" }}>{c.zh}{more && c.more?.zh}</p>
      <p style={{ margin: 0 }}>{c.en}{more && c.more && ` ${c.more.en}`}</p>
    </div>
  );
}
