'use client';

import { useState, useSyncExternalStore } from "react";
import { Copy } from "lucide-react";
import { inAppBrowser } from "@/lib/inAppBrowser";
import { isStandalone } from "@/lib/pushClient";
import { cleanReferralLabel, REFERRAL_SESSION_KEY } from "@/lib/referralLabels";
import { Bi } from "@/components/SignUpForm";

const never = () => () => {};
const phone = () => inAppBrowser(navigator.userAgent, { homeScreen: isStandalone() });

// The words: CMO (English) and CLO (Chinese), section 16 of
// ops/marketing/ux-handoff-copy.md. b is Safari or Chrome.
const T = {
  title: b => ({ en: `Open this page in ${b} to sign in`, zh: `请用 ${b} 打开这个网页，再登入` }),
  why: { en: "Google often won't let you sign in from inside another app, like Facebook or Instagram.", zh: "在 Facebook、Instagram 这类 App 里面，常常不能用 Google 登入。" },
  menu: { en: "Tap the menu (⋯ or ⋮), usually in a top corner of the screen.", zh: "按 ⋯ 或 ⋮，通常在屏幕上方的角落。" },
  open: b => ({ en: `Tap “Open in browser”. It may say “Open in ${b}” or “Open in external browser”.`, zh: `选“在浏览器中打开”（Open in browser）。有些手机写的是“Open in ${b}”或“Open in external browser”。` }),
  paste: b => ({ en: `Can't find it? Copy the link and open ${b}. Press and hold the bar where you type a web address, tap Paste, then open the page.`, zh: `找不到？请按“复制链接”，再打开 ${b}。按住输入网址的地方，选“粘贴”（Paste），再打开网页。` }),
  copy: { en: "Copy link", zh: "复制链接" },
  copied: b => ({ en: `✓ Copied. Now open ${b}.`, zh: `✓ 已复制。现在请打开 ${b}。` }),
  failed: { en: "Couldn't copy. Press and hold the link below to copy it.", zh: "没有复制。请按住下面的链接来复制。" },
};

// This page, with its ?next=. The label they arrived with (?from=fb) was
// taken out of the address and is kept in this tab only, so put it back:
// otherwise a sign-up in Safari wouldn't count for the post it came from.
function linkToCopy() {
  const url = new URL(window.location.href);
  try {
    const label = cleanReferralLabel(sessionStorage.getItem(REFERRAL_SESSION_KEY));
    if (label) url.searchParams.set("from", label);
  } catch { /* private mode */ }
  return url.href;
}

// Above the sign-in steps, which stay usable: Google doesn't always refuse,
// and we can't be certain which app someone is in. The link keeps ?next=,
// so they still come back to their word.
export default function InAppNotice() {
  const kind = useSyncExternalStore(never, phone, () => null);
  const [copied, setCopied] = useState(null); // true | false (couldn't copy)
  if (!kind) return null;
  const b = kind === "ios" ? "Safari" : "Chrome";

  async function copy() {
    try {
      await navigator.clipboard.writeText(linkToCopy());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="inapp-note" aria-labelledby="inapp-title">
      <h2 id="inapp-title"><Bi t={T.title(b)} /></h2>
      <p><Bi t={T.why} /></p>
      <ol>
        <li><Bi t={T.menu} /></li>
        <li><Bi t={T.open(b)} /></li>
      </ol>
      <p><Bi t={T.paste(b)} /></p>
      <button type="button" className="btn-primary" onClick={copy}>
        <Copy size={20} aria-hidden /> <span role="status"><Bi t={copied ? T.copied(b) : T.copy} /></span>
      </button>
      {copied === false && (
        <div role="alert">
          <p><Bi t={T.failed} /></p>
          <input readOnly className="input" aria-label="链接 Link" value={linkToCopy()} onFocus={e => e.target.select()} />
        </div>
      )}
    </section>
  );
}
