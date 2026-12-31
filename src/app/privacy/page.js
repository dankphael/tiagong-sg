import Link from "next/link";
import Masthead from "@/components/Masthead";
import ContactLink from "@/components/ContactLink";
import { guestRecordingOn } from "@/lib/guestRecording";
import { buildMetadata } from "@/lib/pageMetadata";

// The privacy policy Google Play and Singapore's PDPA ask for. It must say
// what the site does *today*: when a feature changes what we collect, who
// can see it or how to delete it, update this page in the same PR and move
// LAST_UPDATED. Outline: ops/tech/app-phase2.md section 5; children's
// section adapted from ops/community/privacy-children.md to the approved
// "under 13: no account" design.

const LAST_UPDATED = "31 December 2026";

export const metadata = buildMetadata({
  title: "Privacy",
  description: "What tiagongSG keeps about you, who can see it, and how to delete it. In plain words.",
  path: "/privacy",
});

const h2 = { fontFamily: "var(--font-serif)", fontSize: "1.5rem", margin: "36px 0 12px", lineHeight: 1.3 };
const p = { fontSize: "1.0625rem", lineHeight: 1.65, margin: "0 0 14px" };
const li = { fontSize: "1.0625rem", lineHeight: 1.65, marginBottom: 8 };
const td = { fontSize: "1rem", lineHeight: 1.5, padding: "10px 12px", borderTop: "1px solid #EBE1CF", verticalAlign: "top", textAlign: "left" };

const KEPT = [
  ["Your name and email", "From your Google account when you sign in.", "To make your account, sign you in, and occasionally send personal thank-you or community check-in notes to contributors (you can reply any time to opt out)."],
  ["Your month and year of birth", "You choose them when you make an account. We don't ask for the day. If you once typed your age in your profile, we still have it, but we no longer use it.", "To check you're 13 or over, to keep younger members safe, and to show an age group to signed-in members if you're 18 or over."],
  ["What you tell us in your profile", "Username, gender (optional), occupation, the dialects you know and want to learn, how and when you'd like to meet other learners, your town area, interests, a short bio, your family story, your clan association.", "To show your profile and suggest people to learn with."],
  ["Your learning", "Progress, points, streak, saved words, votes.", "To run lessons, games and the leaderboard."],
  ["What you add", "Words, corrections, examples, comments and voice recordings.", "To share them with other learners. They are public, except problems you report, new words waiting for a check, your recordings if you said No to everyone hearing your voice, and new recordings you make if your account doesn't show that you're 18 or over."],
  ["Messages", "Chats and meetup suggestions with members you've connected with.", "To deliver them to the other person."],
  ["Notifications (only if you turn them on)", "Your phone's notification address and browser name.", "To send streak reminders and message alerts."],
];

export default function PrivacyPage() {
  const guests = guestRecordingOn();
  return (
    <div className="reading">
      <Masthead title="Privacy policy" />
      <p style={{ ...p, color: "var(--color-text-muted)" }}>Last updated {LAST_UPDATED}</p>

      <p style={p}>
        tiagongSG is a free, non-profit website and app for learning Singapore&apos;s Chinese dialects. It is run from
        Singapore. This page says, in plain words, what we keep about you, why, who can see it, and how to delete it.
      </p>
      <p style={p}>
        <strong>The short version:</strong>{" "}you can use the dictionary and games without an account. If you make one, we
        keep only what the site needs. We don&apos;t show ads, we don&apos;t sell your data, we use voice recordings only
        for non-commercial dialect preservation and community language tools for Singaporeans (such as speech-to-text and
        pronunciation aids for seniors), and we don&apos;t use outside tracking or analytics.
      </p>

      <h2 style={h2}>Without an account</h2>
      <p style={p}>
        The dictionary, lessons and games work without signing in. Your progress is kept on your own phone or computer,
        not sent to us.
      </p>
      {guests && <p style={p}>
        <strong>If you record a word without an account,</strong>{" "}we keep the recording, the name you add (if you add one; it
        shows with your recording if that&apos;s public), and your answers about being 18 or over and who can hear it. We also keep
        a coded form of your internet address for up to two days, to limit how many recordings one connection can
        send. A checker listens first. Everyone can hear the recording only if you said Yes and the checker approves it.
        Your answers cover every word you record in one visit, unless you change them for a word. You get one delete code
        for all of them. A visit ends when you close or refresh the page, when someone else starts recording, or after 30 minutes
        without a recording.
      </p>}
      <p style={p}>
        <strong>If you record through a link someone sent you,</strong>{" "}{guests
          ? "we keep the same things, except the internet address."
          : "you don't need an account. We keep the recording, the name you add (if you add one; it shows with your recording if that's public), and your answers about being 18 or over and who can hear it."}{" "}The
        person who made the link can hear your recordings and delete them. If you said Yes, everyone can hear them as soon
        as you send them. If you said No, only that person and our checkers can. If they delete their account, your
        recordings are deleted too.
      </p>
      <p style={p}>
        {guests && "To delete a recording you made without an account: you can delete one word, or all the words from your visit, before you close the page. Later, email us your delete code. It covers every word from that visit; if you want only one deleted, tell us which. "}
        {guests
          ? "If you used a link, you can delete your recordings before you close or refresh the page."
          : "To delete a recording you made through a link: you can do it yourself before you close or refresh the page."}{" "}
        After that, ask the person who sent it, or email us.
      </p>

      <h2 style={h2}>What we keep when you make an account</h2>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", background: "var(--folio)", borderRadius: "var(--radius-sharp)" }}>
          <thead>
            <tr>
              <th style={{ ...td, borderTop: "none" }}>What</th>
              <th style={{ ...td, borderTop: "none" }}>Details</th>
              <th style={{ ...td, borderTop: "none" }}>Why</th>
            </tr>
          </thead>
          <tbody>
            {KEPT.map(([what, details, why]) => (
              <tr key={what}>
                <td style={{ ...td, fontWeight: 600 }}>{what}</td>
                <td style={td}>{details}</td>
                <td style={td}>{why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ ...p, marginTop: 14 }}>
        We never ask for your phone number, home address, photos or exact location. The town area is one you pick from a
        list, such as &ldquo;Bedok&rdquo;. Your microphone is used only when you choose to record a word.
      </p>

      <h2 style={h2}>Who can see what</h2>
      <ul style={{ paddingLeft: 22, margin: "0 0 14px" }}>
        <li style={li}><strong>Everyone:</strong> words and comments you add, and your recordings if you&apos;re 18 or over and haven&apos;t said No to everyone hearing your voice (if you&apos;re under 18, only ones that were already public), with your first name (or a nickname or no name, if you choose that in your profile); your member page, with your name, dialect, points and streak; your place on the leaderboard (you can hide yourself from the leaderboard in your profile).</li>
        <li style={li}><strong>Signed-in members:</strong> your full name on what you add, if you choose that in your profile; your gender, bio and family story on your member page. If you&apos;re 18 or over, your profile is in the people list too, with your full name, town area, occupation, interests, availability, clan association and an age group (such as &ldquo;25–34&rdquo;), never your exact age.</li>
        <li style={li}><strong>Only the people in the chat:</strong> your messages. We look at a message only if someone reports it or the law requires it.</li>
        <li style={li}><strong>Never shown to other members:</strong> your email address, your month and year of birth, and your exact age. The people who run the site can see your email address.</li>
      </ul>

      <h2 style={h2}>Companies that help us run the site</h2>
      <p style={p}>They store or carry data for us and may not use it for anything else:</p>
      <ul style={{ paddingLeft: 22, margin: "0 0 14px" }}>
        <li style={li}><strong>Google</strong>: checks your sign-in.</li>
        <li style={li}><strong>Vercel</strong>: runs the website (servers in Seoul, South Korea).</li>
        <li style={li}><strong>Supabase</strong>: our database (servers in Seoul, South Korea).</li>
        <li style={li}><strong>Your phone&apos;s notification service</strong> (Google, Apple or Mozilla): delivers notifications, if you turn them on.</li>
      </ul>

      <h2 style={h2}>How long we keep it</h2>
      <p style={p}>
        As long as you have an account. When you delete your account, we delete your profile, learning, messages,
        comments, recordings and contributions. Backup copies are deleted after 30 days.
      </p>
      <p style={{ ...p, marginBottom: 6 }}>
        <strong>Recordings made {guests ? "without an account" : "through a link"}</strong>{" "}have no end date. We keep them until one of these happens:
      </p>
      <ul style={{ paddingLeft: 22, margin: "0 0 14px" }}>
        <li style={li}><strong>You delete it, or ask us to.</strong>{" "}{guests && "You can delete it yourself straight after recording, or email us your delete code later. "}{guests ? "If you used a link, you can" : "You can"} delete it before you close or refresh the page. After that, ask the person who sent the link, or email us.</li>
        <li style={li}><strong>A checker turns it down.</strong></li>
        <li style={li}>{guests ? <><strong>For a link:</strong>{" "}the person who made it</> : "The person who made the link"} deletes the recording or their account.</li>
      </ul>
      {/* Taking down a public clip (api/variants/[id], api/admin/reports/[id])
          marks it 'removed' and keeps the audio. Change this if that changes. */}
      <p style={p}>
        If we take down a recording that&apos;s already public, we still keep a copy. Only you (if you were signed in when you
        recorded it), our checkers and, for a link, the person who made it can hear it. You can still delete it from your
        account, or ask us to.
      </p>
      <p style={p}>
        If we turn down a new word you sent, its recording stays until you delete it. Only you and our checkers can hear it.
      </p>
      <p style={p}>
        When a recording is deleted or stops being public, some phones and browsers may still be able
        to play it for up to an hour.
      </p>

      <h2 style={h2}>Your choices</h2>
      <ul style={{ paddingLeft: 22, margin: "0 0 14px" }}>
        <li style={li}><strong>Change your profile</strong> any time in <Link href="/profile">Profile</Link>.</li>
        <li style={li}><strong>Change who can hear you</strong> in <Link href="/profile">Profile</Link>. If you change to No, recordings you&apos;ve already made stop being public too. This doesn&apos;t change recordings other people made through your links. They gave their own answer.</li>
        <li style={li}><strong>Delete anything you added</strong> in <Link href="/contribute">Contribute</Link>, under &ldquo;Your contributions&rdquo;. This deletes the recording itself, even one we turned down or took down.</li>
        <li style={li}><strong>Turn notifications off</strong> in Profile, or in your phone&apos;s settings.</li>
        <li style={li}><strong>See what we hold, or correct it:</strong> email us.</li>
        <li style={li}><strong>Delete your account and everything in it:</strong> open <Link href="/profile">Profile</Link>, scroll to the bottom and tap &ldquo;Delete my account…&rdquo;. It happens straight away. Can&apos;t sign in? Email us at <ContactLink /> from the address you sign in with, and we&apos;ll do it within 7 days.</li>
      </ul>

      <h2 style={h2}>Children and young people</h2>
      <p style={p}>tiagongSG is for learners of all ages, from grandchildren to grandparents. We take extra care with anyone under 18.</p>
      <p style={{ ...p, fontWeight: 600, marginBottom: 6 }}>If you&apos;re under 13</p>
      <ul style={{ paddingLeft: 22, margin: "0 0 14px" }}>
        <li style={li}>You can use the dictionary, games and lessons without an account. Your progress stays on your device.</li>
        <li style={li}>Please don&apos;t make an account yet. Accounts are for people 13 and over, so we keep nothing about you.</li>
        <li style={li}>If a parent finds that a child under 13 has made an account, email us and we&apos;ll delete it.</li>
      </ul>
      <p style={{ ...p, fontWeight: 600, marginBottom: 6 }}>If you&apos;re 13 to 17</p>
      <ul style={{ paddingLeft: 22, margin: "0 0 14px" }}>
        <li style={li}>You can make your own account. Read this page with a parent if anything is unclear.</li>
        <li style={li}>New recordings you make aren&apos;t public. Only the people checking words can hear them. Any that are already public stay public until you make them private in <Link href="/profile">Profile</Link>, or delete them. You can delete your recordings yourself at any time, under &ldquo;Your contributions&rdquo; in <Link href="/contribute">Contribute</Link>. You or your parent can also ask us to, no questions asked.</li>
        <li style={li}>Never share your phone number, school or address with anyone you meet here, and never meet anyone from the site without your parent knowing.</li>
      </ul>
      <p style={p}>
        Parents and guardians can write to us to see what we hold about their child, delete anything their child added, or
        delete the account. If children&apos;s data were ever exposed, we would tell parents (where we can reach them) and the
        young member, in plain words, and the Personal Data Protection Commission where the law requires it.
      </p>

      <h2 style={h2}>Keeping data safe</h2>
      <p style={p}>
        Everything travels encrypted (https).
      </p>

      <h2 style={h2}>Changes</h2>
      <p style={p}>When this page changes, we update the date at the top. Big changes are also shown on the site.</p>

      <h2 style={h2}>Contact</h2>
      <p style={p}>
        Questions, or a request about your data: <ContactLink />. This address is also our data protection contact under
        Singapore&apos;s Personal Data Protection Act. We reply within 3 working days, and act on safety concerns the same day.
      </p>
    </div>
  );
}
