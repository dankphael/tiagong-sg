'use client';

import { useState, useSyncExternalStore } from "react";
import { Copy } from "lucide-react";
import { inAppBrowser } from "@/lib/inAppBrowser";
import { isStandalone } from "@/lib/pushClient";
import { Bi } from "@/components/SignUpForm";

const never = () => () => {};
const phone = () => inAppBrowser(navigator.userAgent, { homeScreen: isStandalone() });

// The words. b is Safari or Chrome.
const T = {
  title: b => ({ en: `Open this page in ${b} first`, zh: `请先用 ${b} 打开这个网页` }),
  why: { en: "Google often won't let you sign in from inside another app, like Facebook or Instagram.", zh: "在 Facebook、Instagram 这类应用里打开网页，Google 常常不让您登入。" },
  menu: { en: "Tap the menu (⋯ or ⋮), usually in a top corner of the screen.", zh: "按菜单（⋯ 或 ⋮），通常在屏幕上方的角落。" },
  open: b => ({ en: `Tap “Open in browser”. It may say “Open in ${b}” or “Open in external browser”.`, zh: `按“在浏览器中打开”（Open in browser），也可能写着 “Open in ${b}” 或 “Open in external browser”。` }),
  paste: b => ({ en: `Can't find it? Copy the link, open ${b}, and paste it there.`, zh: `找不到吗？复制链接，打开 ${b}，再粘贴进去。` }),
  copy: { en: "Copy link", zh: "复制链接" },
  copied: { en: "Copied", zh: "已经复制" },
  failed: { en: "Couldn't copy. Press and hold the link below to copy it.", zh: "没有复制。请按住下面的链接来复制。" },
};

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
      await navigator.clipboard.writeText(window.location.href);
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
        <Copy size={20} aria-hidden /> <span role="status"><Bi t={copied ? T.copied : T.copy} /></span>
      </button>
      {copied === false && (
        <div role="alert">
          <p><Bi t={T.failed} /></p>
          <input readOnly className="input" aria-label="链接 Link" value={window.location.href} onFocus={e => e.target.select()} />
        </div>
      )}
    </section>
  );
}
