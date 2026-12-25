'use client';

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Send, Copy } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { dialects } from "@/data/staticData";
import { FamilyLinkIcon, RecordMicIcon } from "@/components/icons";
import { NEUTRAL_CREDIT, whatsappHref, makeFamilyLink } from "@/lib/familyLinkClient";

const WORDS = 3;
function Zh({ children }) {
  return <span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)", display: "block" }}>{children}</span>;
}

// The maker's side of a short family link. Both buttons make the same kind
// of link; "on this phone" opens it here, for the speaker to agree and
// record. `together`: they came for that one, so it comes first.
export default function FamilyStart({ dialect: asked, words, wordsFailed, together }) {
  const { currentUser, ready, showToast } = useApp();
  const mine = dialects.find(d => d.name === currentUser?.languageInterest)?.id;
  const [picked, setPicked] = useState(null);
  const dialect = picked || asked || mine || null;
  // The words belong to the dialect in the address.
  const chosen = dialect === asked ? words : [];
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [made, setMade] = useState(null);

  const here = "/family" + (() => {
    const p = new URLSearchParams();
    if (asked) p.set("dialect", asked);
    if (words.length) p.set("words", words.map(w => w.id).join(","));
    if (together) p.set("how", "together");
    return p.size ? `?${p}` : "";
  })();

  async function make(open) {
    setBusy(true); setError(null);
    const r = await makeFamilyLink({
      dialect, label: label.trim() || null,
      ...(chosen.length ? { wordIds: chosen.map(w => w.id) } : { wordCount: WORDS }),
    });
    if (r.error) { setBusy(false); setError(r.error); return; }
    if (open) { window.location.assign(r.link.path); return; }
    setBusy(false);
    setMade({ ...r, name: dialects.find(d => d.id === r.link.dialect)?.name || r.link.dialect });
  }
  async function copy() {
    try { await navigator.clipboard.writeText(made.url); showToast("Link copied", "success"); }
    catch { showToast("Couldn't copy. Press and hold the link to copy it.", "error"); }
  }

  const onPhone = (
    <button key="phone" type="button" className={together ? "btn-primary btn-lg" : "btn-secondary btn-lg"} disabled={!dialect || busy} onClick={() => make(true)}>
      <RecordMicIcon size={20} /> <span><Zh>在这个手机上录音</Zh>Record on this phone</span>
    </button>
  );
  const send = (
    <button key="send" type="button" className={together ? "btn-secondary btn-lg" : "btn-primary btn-lg"} disabled={!dialect || busy} onClick={() => make(false)}>
      <FamilyLinkIcon size={20} /> <span><Zh>做一个家人录音链接</Zh>Make a family link</span>
    </button>
  );

  return (
    <div className="family-page">
      <div className="contribute-family-img">
        <Image src="/images/family-whatsapp-invite.webp" alt="Two generations' hands resting across a kopitiam table connected by warm golden soundwaves" fill sizes="(max-width: 768px) 92vw, 560px" preload />
      </div>
      <h1><Zh>和家人一起录音</Zh>Record with your family</h1>

      {!ready ? <div className="shimmer" style={{ height: 160, borderRadius: "var(--radius-sharp)", background: "#EBE1CF" }} /> : !currentUser ? (
        <>
          <p>
            <Zh>他们按一下链接就可以录音，屏幕上一次只有一个词，字很大。他们不用登入。</Zh>
            They tap a link and record, one big word at a time. They don&apos;t need an account.
          </p>
          <p><Zh>您要先登入，他们不用。</Zh>You&apos;ll sign in first. They won&apos;t need to.</p>
          <Link href={`/signin?next=${encodeURIComponent(here)}`} className="btn-primary btn-lg"><span><Zh>登入</Zh>Sign in</span></Link>
        </>
      ) : made ? (
        <section className="card contribute-card" role="status">
          <h2>Your link is ready</h2>
          <p style={{ wordBreak: "break-all" }}>{made.url}</p>
          <div className="family-actions">
            <a href={whatsappHref(made.url, made.name)} target="_blank" rel="noopener noreferrer" className="btn-primary btn-lg"><Send size={18} aria-hidden="true" /> Send on WhatsApp</a>
            <button type="button" className="btn-secondary btn-lg" onClick={copy}><Copy size={18} aria-hidden="true" /> Copy link</button>
          </div>
          <p className="contribute-note">
            It works for 14 days or {made.link.max_clips} recordings. If the speaker says yes, their recordings are public as soon as they send them. If they say no, only you and our checkers can hear them.
          </p>
          <p className="contribute-note">To hear, delete or close it, go to <Link href="/profile#family-link">your profile</Link>.</p>
        </section>
      ) : (
        <>
          <fieldset className="family-dialects">
            <legend>Which dialect?</legend>
            <div>
              {dialects.map(d => (
                <button key={d.id} type="button" aria-pressed={dialect === d.id} onClick={() => setPicked(d.id)}>
                  <span lang="zh-Hans" style={{ fontFamily: "var(--font-chinese)" }}>{d.chinese}</span> {d.name}
                </button>
              ))}
            </div>
          </fieldset>
          {wordsFailed && <p role="alert" className="family-warn">Some of those words aren&apos;t in our dictionary, so we&apos;ll pick {WORDS}{" "}words instead.</p>}
          {chosen.length > 0 ? (
            <ul className="family-words" aria-label="Words to record">
              {chosen.map(w => <li key={w.id}><strong lang="zh-Hant">{w.characters}</strong><span>{w.english}</span></li>)}
            </ul>
          ) : <p>We&apos;ll pick {WORDS}{" "}words that don&apos;t have a recording yet.</p>}
          <label htmlFor="family-for">Who is it for? <span>(optional, only you see this)</span></label>
          <input id="family-for" className="input" autoComplete="off" maxLength={40} placeholder="e.g. Ah Ma" value={label} onChange={e => setLabel(e.target.value)} />
          <div className="family-actions">{together ? [onPhone, send] : [send, onPhone]}</div>
          {error && <p role="alert" className="family-warn">{error}</p>}
          <p className="contribute-note">
            <Zh>录音的人必须年满18岁。谁可以听到录音，由他们自己决定。</Zh>
            For speakers aged 18 and over. They choose who can hear their recordings, and can add their own nickname. Without one, the credit says &quot;{NEUTRAL_CREDIT}&quot;.
          </p>
        </>
      )}
    </div>
  );
}
