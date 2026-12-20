'use client';

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Flame, ChevronDown, User, Inbox } from "lucide-react";
import { useApp } from "./AppProvider";
import { useInboxCount } from "@/lib/useConnections";
import TextSizeControl from "@/components/TextSizeControl";

// Four primary destinations. Singlish, Associations and About live in the
// footer (and in the mobile menu), messages sit behind the inbox icon, and
// the account-only pages (profile, custodian queue, admin) live under the
// account menu, so the bar stays short enough to read at a glance.
const PRIMARY = [
  ["/dictionary", "Dictionary", "dictionary"],
  ["/contribute", "Contribute", "contribute"],
  ["/community", "Community", "community"],
];

const SECONDARY = [
  ["/singlish", "Dialects in Singlish"],
  ["/associations", "Clan associations"],
  ["/about", "About"],
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [queueCount, setQueueCount] = useState(0);
  const accountRef = useRef(null);
  const pathname = usePathname();
  const { currentUser, handleLogout, streak, dailyCompleted, streakKeptToday, selectedDialect } = useApp();
  // Once a learner has a dialect in progress, "Learn" jumps straight back
  // into it instead of the dialect-chooser grid.
  const learnHref = selectedDialect ? `/learn/${selectedDialect}` : "/learn";
  const isAdmin = currentUser?.accountType === 'admin';
  const isCustodian = currentUser?.custodianDialects?.length > 0 || isAdmin;
  const activeScreen = pathname === "/" ? "home" : pathname.replace(/^\//, "").split("/")[0];
  const inboxCount = useInboxCount(currentUser?.id, pathname);

  useEffect(() => {
    if (!isCustodian) { setQueueCount(0); return; }
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    fetch("/api/contributions/queue", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => setQueueCount(Array.isArray(data) ? data.length : 0))
      .catch(() => {});
  }, [isCustodian, currentUser?.id]);

  // Close both menus on navigation (adjusting state during render, as React
  // recommends, rather than in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setAccountOpen(false);
  }

  // Account menu: close on outside click or Escape.
  useEffect(() => {
    if (!accountOpen) return;
    const onDown = e => { if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false); };
    const onKey = e => { if (e.key === "Escape") setAccountOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [accountOpen]);

  const link = (href, label, screen) => (
    <Link key={href} href={href} className={`nav-link${activeScreen === screen ? " active" : ""}`}
      aria-current={activeScreen === screen ? "page" : undefined}>
      {label}
    </Link>
  );

  return (
    <nav aria-label="Main" style={{ background: "var(--color-dark)", padding: "0 clamp(16px, 3vw, 32px)", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, position: "sticky", top: 0, zIndex: 100, borderBottom: "3px solid var(--color-primary)" }}>
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", flexShrink: 0 }}>
        <Image src="/logo/06-seal-only-dark-bg.png" alt="" width={40} height={40} preload style={{ width: 40, height: 40 }} />
        <div style={{ lineHeight: 1.1 }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "min(1.25rem, 22px)", fontWeight: 600, color: "var(--color-cream)" }}>tiagongSG</div>
          <div className="nav-brand-cn" lang="zh">听讲方言</div>
        </div>
      </Link>

      <div id="nav-links" className={`nav-links${open ? " open" : ""}`}>
        {link(learnHref, "Learn", "learn")}
        {PRIMARY.map(([href, label, screen]) => link(href, label, screen))}
        <div className="nav-mobile-only" style={{ width: "100%" }}>
          <TextSizeControl className="text-size--menu" showTitle />
          {SECONDARY.map(([href, label]) => link(href, label, href.slice(1)))}
          {currentUser && (
            <>
              {link("/profile", "Your profile", "profile")}
              {isCustodian && link("/custodian", `Custodian queue${queueCount ? ` (${queueCount})` : ""}`, "custodian")}
              {isAdmin && link("/admin", "Admin", "admin")}
              <button onClick={handleLogout} className="nav-link" style={{ textAlign: "left" }}>Sign out</button>
            </>
          )}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <TextSizeControl className="nav-desktop-only" />
        {currentUser && (
          <div title={dailyCompleted ? "Today's daily challenge is done" : streakKeptToday ? "Streak kept today. The daily challenge is still open." : "Do the daily challenge or contribute something to keep your streak"}
            aria-label={`${streak} day streak`}
            style={{ display: "flex", alignItems: "center", gap: 5, color: streakKeptToday || dailyCompleted ? "var(--color-gold-light)" : "var(--color-on-dark-muted)", fontSize: "0.875rem", fontWeight: 700 }}>
            <Flame size={16} fill={streakKeptToday || dailyCompleted ? "currentColor" : "none"} aria-hidden /> {streak}
          </div>
        )}
        {currentUser && (
          <Link href="/messages" className={`nav-inbox${activeScreen === "messages" ? " active" : ""}`}
            aria-label={inboxCount ? `Messages, ${inboxCount} new` : "Messages"} title="Messages"
            aria-current={activeScreen === "messages" ? "page" : undefined}>
            <Inbox size={18} aria-hidden />
            {inboxCount > 0 && <span className="nav-count" aria-hidden>{inboxCount > 99 ? "99+" : inboxCount}</span>}
          </Link>
        )}
        {currentUser ? (
          <div ref={accountRef} className="nav-account nav-desktop-only">
            <button type="button" className="nav-link" aria-haspopup="menu" aria-expanded={accountOpen}
              onClick={() => setAccountOpen(o => !o)}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--color-cream)" }}>
              <User size={16} aria-hidden /> {currentUser.firstName}
              {queueCount > 0 && <span className="nav-count" aria-label={`${queueCount} awaiting review`}>{queueCount}</span>}
              <ChevronDown size={14} aria-hidden />
            </button>
            {accountOpen && (
              <div className="nav-menu" role="menu">
                <Link href="/profile" role="menuitem">Your profile</Link>
                {isCustodian && (
                  <Link href="/custodian" role="menuitem">
                    Custodian queue {queueCount > 0 && <span className="nav-count">{queueCount}</span>}
                  </Link>
                )}
                {isAdmin && <Link href="/admin" role="menuitem">Admin</Link>}
                <hr />
                <button type="button" role="menuitem" onClick={() => { setAccountOpen(false); handleLogout(); }}>Sign out</button>
              </div>
            )}
          </div>
        ) : (
          <Link href={`/signin?next=${encodeURIComponent(pathname)}`} className="btn-primary" style={{ padding: "0 16px", minHeight: 44, display: "inline-flex", alignItems: "center", fontSize: "min(0.9375rem, 17px)", textDecoration: "none" }}>
            Sign in
          </Link>
        )}
        <button className="nav-hamburger" onClick={() => setOpen(o => !o)} aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open} aria-controls="nav-links">
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </nav>
  );
}
