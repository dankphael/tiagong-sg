import Link from "next/link";
import { buildMetadata } from "@/lib/pageMetadata";

// The web page Google Play asks for: how to delete a tiagongSG account
// without needing the app. Keep in step with /privacy.

// TODO(owner): the new project email, before this page goes live.
const CONTACT_EMAIL = "[project email]";

export const metadata = buildMetadata({
  title: "Delete your account",
  description: "How to delete your tiagongSG account and everything in it.",
  path: "/delete-account",
});

const p = { fontSize: "1.0625rem", lineHeight: 1.65, margin: "0 0 14px" };
const li = { fontSize: "1.0625rem", lineHeight: 1.65, marginBottom: 8 };

export default function DeleteAccountPage() {
  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "48px 20px 72px" }}>
      <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", margin: "0 0 16px" }}>Delete your tiagongSG account</h1>

      <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", margin: "28px 0 10px" }}>On the website or in the app</h2>
      <ol style={{ paddingLeft: 22, margin: "0 0 14px" }}>
        <li style={li}>Sign in, and open <Link href="/profile">Profile</Link>.</li>
        <li style={li}>Scroll to the bottom and tap <strong>Delete my account…</strong></li>
        <li style={li}>Tap <strong>Yes, delete everything</strong>. It happens straight away.</li>
      </ol>

      <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", margin: "28px 0 10px" }}>By email</h2>
      <p style={p}>
        Can&apos;t sign in? Email {CONTACT_EMAIL} from the email address you sign in with, and ask us to delete your
        account. We do it within 7 days and tell you when it&apos;s done. You don&apos;t need the app.
      </p>

      <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", margin: "28px 0 10px" }}>What gets deleted</h2>
      <ul style={{ paddingLeft: 22, margin: "0 0 14px" }}>
        <li style={li}>Your profile, points, streak and saved words.</li>
        <li style={li}>The words, corrections, examples and voice recordings you added.</li>
        <li style={li}>Recordings your family or others made through your links.</li>
        <li style={li}>Your comments and votes.</li>
        <li style={li}>Your chats, for you and the people you talked to.</li>
        <li style={li}>Your notification settings.</li>
      </ul>
      <p style={p}>
        Nothing is kept, except that copies in our encrypted backups disappear within 30 days. If you checked other
        people&apos;s words as a language custodian, those decisions stay, without your name. See our{" "}
        <Link href="/privacy">privacy policy</Link>.
      </p>
    </div>
  );
}
