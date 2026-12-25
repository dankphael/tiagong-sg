'use client';

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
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
  ["/community/people?show=sinsehs", "Find a Sin Seh"],
  ["/welcome", "2-minute intro"],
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
  const router = useRouter();

  // Come back to exactly this page, filters and open word included. The link
  // itself only knows the path. A missing page isn't worth coming back to.
  function signIn(e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || pathname === "/signin") return;
    e.preventDefault();
    const here = document.querySelector(".not-found") ? "/" : window.location.pathname + window.location.search;
    router.push(`/signin?next=${encodeURIComponent(here)}`);
  }
  const { currentUser, handleLogout, streak, dailyCompleted, streakKeptToday } = useApp();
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

  // Phone menu: Escape closes it (so does a tap on the dimmed page behind).
  useEffect(() => {
    if (!open) return;
    const onKey = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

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
    <nav aria-label="Main" className="site-nav" style={{ background: "var(--color-dark)", padding: "0 clamp(16px, 3vw, 32px)", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, position: "sticky", top: 0, zIndex: 100, borderBottom: "3px solid var(--color-primary)" }}>
      <Link href="/" style={{ minHeight: 44, display: "flex", alignItems: "center", gap: 10, textDecoration: "none", flexShrink: 0 }}>
        <Image src="/icons/brand-seal.svg" alt="" width={38} height={38} preload style={{ width: 38, height: 38 }} />
        <div style={{ lineHeight: 1.1 }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "min(1.25rem, 22px)", fontWeight: 600, color: "var(--color-cream)" }}>tiagongSG</div>
          <div className="nav-brand-cn" lang="zh">听讲方言</div>
        </div>
      </Link>

      {open && <button type="button" className="nav-scrim" tabIndex={-1} aria-label="Close menu" onClick={() => setOpen(false)} />}
      <div id="nav-links" className={`nav-links${open ? " open" : ""}`}>
        {/* First, so the people who need bigger text find it. */}
        <div className="nav-mobile-only" style={{ width: "100%" }}>
          <TextSizeControl className="text-size--menu" showTitle />
        </div>
        {link("/learn", "Learn", "learn")}
        {PRIMARY.map(([href, label, screen]) => link(href, label, screen))}
        <div className="nav-mobile-only" style={{ width: "100%" }}>
          {SECONDARY.map(([href, label]) => link(href, label, href.includes("?") ? "" : href.slice(1)))}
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
          // In the server's HTML too, and in a fixed-width slot, so nothing
          // jumps when a signed-in member's name takes its place.
          <span className="nav-cta-slot">
            <Link href={pathname === "/_not-found" ? "/signin" : `/signin?next=${encodeURIComponent(pathname)}`} onClick={signIn} className="btn-primary nav-cta">Sign in</Link>
          </span>
        )}
        <button className="nav-hamburger" onClick={() => setOpen(o => !o)} aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open} aria-controls="nav-links">
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </nav>
  );
}
