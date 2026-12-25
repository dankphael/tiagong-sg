import Link from "next/link";
import ContactLink from "@/components/ContactLink";
import { buildMetadata } from "@/lib/pageMetadata";
import { TERMS_UPDATED } from "@/lib/terms";

// Terms of use. Text: Community's draft, ops/community/terms.md (PR #69).
// Only what the app really does is published: lines the draft marks as
// "not built yet" stay out until the feature is live (see the PR).
// Members agree to it in the one-time step before their first post
// (GuidelinesPrompt); bump TERMS_VERSION in src/lib/terms.js to ask again.


export const metadata = buildMetadata({
  title: "Terms of use",
  description: "The rules for using tiagongSG, in plain words: who can make an account, your words and recordings, how to behave, and what we remove.",
  path: "/terms",
});

const h2 = { fontFamily: "var(--font-serif)", fontSize: "1.375rem", color: "#1B1511", margin: "28px 0 10px" };
const p = { fontSize: "1rem", lineHeight: 1.65, color: "#1B1511", margin: "0 0 12px" };
const ul = { fontSize: "1rem", lineHeight: 1.65, color: "#1B1511", paddingLeft: 22, margin: "0 0 12px" };
const a = { color: "#A3271F", fontWeight: 600 };

export default function TermsPage() {
  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "40px 20px 56px" }}>
      <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", color: "#1B1511", margin: "0 0 6px" }}>Terms of use</h1>
      <p style={{ ...p, color: "#5E4F3E" }}>Last updated: {TERMS_UPDATED}</p>
      <p style={p}>
        These are the rules for using tiagongSG (tiagongsg.com and the tiagongSG app). They&apos;re short and in plain
        words. By making an account, you agree to them. Our <Link href="/privacy" style={a}>privacy policy</Link> explains
        what we keep about you.
      </p>

      <h2 style={h2}>1. What tiagongSG is</h2>
      <p style={p}>
        tiagongSG is a free, non-profit place to learn Singapore&apos;s Chinese dialects: Hokkien, Teochew, Cantonese,
        Hakka and Hainanese. It&apos;s run from Singapore. There are no ads and nothing to buy.
      </p>

      <h2 style={h2}>2. Who can make an account</h2>
      <ul style={ul}>
        <li><strong>13 and over.</strong>{" "}Anyone can use the dictionary, games and lessons without an account. Accounts are for people 13 and over. If you&apos;re under 13, please don&apos;t make one; if a parent finds one, we&apos;ll delete it.</li>
        <li><strong>13 to 17:</strong>{" "}you can have your own account. Read these terms with a parent if anything is unclear.</li>
        <li><strong>One account per person,</strong>{" "}signed in with your own Google account.</li>
        <li>Keep your account to yourself, and tell us at <ContactLink />{" "}if someone else gets into it.</li>
      </ul>

      <h2 style={h2}>3. Your words and recordings</h2>
      <p style={p}><strong>They&apos;re still yours.</strong>{" "}When you add a word, meaning, example, comment or voice recording, you keep any rights you have in it.</p>
      <p style={p}>
        <strong>You let us use them, for free, so learners can learn from them.</strong>{" "}By adding something, you give
        tiagongSG permission to keep it, show it, play it, copy it and adapt it (for example, trim a recording or put a
        word into a game) on the tiagongSG website and app, for as long as it&apos;s on the site. Other members may listen
        to and use it for their own learning.
      </p>
      <p style={p}><strong>Non-commercial only.</strong>{" "}We use recordings only to preserve and teach Singapore&apos;s dialects, never commercially. We don&apos;t sell them. We don&apos;t use your recordings to train commercial voice-cloning AI, and we don&apos;t give anyone else permission to.</p>
      <p style={p}><strong>We ask before using it elsewhere.</strong>{" "}We won&apos;t use your recording or your words in social media posts, videos or printed material without asking you first.</p>
      <p style={p}><strong>You choose the name on your recordings.</strong>{" "}Recordings show your first name, unless you choose your full name, a nickname or no name in your profile. Only signed-in members see a full name. You can change this any time.</p>
      <p style={p}><strong>Most recordings are public.</strong>{" "}Anyone using the site can hear them. If you said No to everyone hearing your voice, only the people checking words can hear yours. If your account doesn&apos;t show that you&apos;re 18 or over, only they can hear new recordings you make. Any that are already public stay public until you make them private in your profile, or delete them.</p>
      <p style={p}>
        <strong>Taking it down.</strong>{" "}You can delete your own comments, and your own words and recordings: tap
        Delete on it. Or ask us at <ContactLink />{" "}and we&apos;ll do it within 7 days. When you delete your account, we
        delete your words, comments and recordings (see the privacy policy for how long backups take).
      </p>

      <h2 style={h2}>4. Other people&apos;s voices</h2>
      <ul style={ul}>
        <li><strong>Only record yourself, or someone who has said yes</strong>{" "}after you&apos;ve told them, in words they understand, that their voice will be online.</li>
        <li><strong>Never record a child under 13.</strong>{" "}Recording anyone aged 13 to 17 needs a parent&apos;s permission. Never say a child&apos;s full name or school.</li>
        <li>No strangers in the background, no music or TV.</li>
        <li>If someone you recorded changes their mind, delete the recording or tell us and we&apos;ll remove it.</li>
      </ul>

      <h2 id="behave" style={h2}>5. How to behave</h2>
      <ul style={ul}>
        <li>Be kind, especially to elders and learners.</li>
        <li>Keep comments about the words.</li>
        <li>Add only what&apos;s true and what you know; don&apos;t copy from books or websites without permission.</li>
        <li>Don&apos;t copy recordings from tiagongSG to sell them, or to train AI that imitates people&apos;s voices.</li>
        <li>Never ask anyone for money, bank details, NRIC numbers or passwords.</li>
        <li><strong>Never ask a young member for their phone number, school, address or photos, or to move to another app.</strong></li>
        <li>No harassment, threats, hate, sexual content, spam, adverts or scams.</li>
        <li>Don&apos;t pretend to be someone else, and don&apos;t try to break or overload the site.</li>
      </ul>

      <h2 style={h2}>6. What we remove, and what happens</h2>
      <p style={p}>
        We (and custodians, the native speakers who look after each dialect) may <strong>remove</strong>{" "}anything that
        breaks these terms, is wrong, or was added without the speaker&apos;s consent. Depending on what happened, we may:
      </p>
      <ul style={ul}>
        <li>remove the content;</li>
        <li>send you a reminder of the rules;</li>
        <li><strong>close your account</strong>.</li>
      </ul>
      <p style={p}>Threats, scams, harassment, and anything sexual involving a young person mean the account is closed straight away, and we may tell the police.</p>
      <p style={p}>
        <strong>Report</strong>{" "}anything worrying with the Report button, or at <ContactLink />. Reports involving
        young members are handled first, the same day. You can <strong>block</strong>{" "}anyone you don&apos;t want to hear from.
      </p>
      <p style={p}><strong>Think we got it wrong?</strong>{" "}Reply to us at <ContactLink />. Someone other than the person who removed it will look again.</p>

      <h2 style={h2}>7. The dictionary is a work in progress</h2>
      <p style={p}>
        Many words were first drafted with AI and are labelled &quot;AI draft&quot; until a native speaker checks them.
        Meanings, spellings, tones and recordings may be wrong. Please don&apos;t rely on tiagongSG where a mistake could
        matter (for example, official, legal or medical use). Spot a mistake? Tap <strong>Flag issue</strong>{" "}on the word.
      </p>

      <h2 style={h2}>8. Meeting people</h2>
      <p style={p}>
        tiagongSG doesn&apos;t arrange lessons, take payments or check members, except teachers we mark as
        &quot;verified&quot;. If you meet anyone from the site, meet in a public place and tell a family member. Under 18?
        Your parent must know. Any fee is agreed between you and the other person; we&apos;re not part of it.
      </p>

      <h2 style={h2}>9. The service</h2>
      <ul style={ul}>
        <li>tiagongSG is free and provided as it is. We&apos;ll try to keep it running and your work safe, but we can&apos;t promise it will always be available or free of mistakes.</li>
        <li>We may change or stop features. If we ever close tiagongSG, we&apos;ll try to give you notice and a way to keep what you added.</li>
        <li>As far as Singapore law allows, we aren&apos;t responsible for losses from using the site, from mistakes in the dictionary, or from what other members say or do. Nothing here takes away rights you have by law.</li>
        <li>Singapore law applies to these terms.</li>
      </ul>

      <h2 style={h2}>10. Changes</h2>
      <p style={p}>If we change these terms, we&apos;ll update the date at the top. For big changes, we&apos;ll tell you on the site and ask you to agree again before they apply.</p>

      <h2 style={h2}>11. Contact</h2>
      <p style={p}>Questions, reports or requests: <strong><ContactLink /></strong>.</p>
    </div>
  );
}
