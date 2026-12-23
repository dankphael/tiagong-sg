'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Search, Mic, Users, UserRound, Landmark } from "lucide-react";
import { useApp } from "./AppProvider";
import { useInboxCount } from "@/lib/useConnections";

// Phones only (hidden from 768px up, see .tabbar in globals.css): the five
// places people go most, always one tap away at the bottom of the screen,
// each with an icon AND a word, in English and Chinese. The ☰ menu keeps the rest.
export default function MobileTabBar() {
  const pathname = usePathname();
  const { currentUser } = useApp();
  const inboxCount = useInboxCount(currentUser?.id, pathname);
  const screen = pathname === "/" ? "home" : pathname.split("/")[1];

  // A fixed bar would sit on top of the on-screen keyboard's view of the
  // page, so it steps aside while someone is typing.
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const isField = el => el && (el.tagName === "TEXTAREA" || el.isContentEditable ||
      (el.tagName === "INPUT" && !["checkbox", "radio", "button", "submit", "range", "file"].includes(el.type)));
    const onIn = e => { if (isField(e.target)) setTyping(true); };
    const onOut = () => setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => { document.removeEventListener("focusin", onIn); document.removeEventListener("focusout", onOut); };
  }, []);

  const tabs = [
    { href: "/learn", label: "Learn", zh: "学习", Icon: BookOpen, active: screen === "learn" },
    { href: "/dictionary", label: "Dictionary", zh: "词典", Icon: Search, active: screen === "dictionary" },
    { href: "/contribute", label: "Contribute", zh: "录音", Icon: Mic, active: screen === "contribute" },
    { href: "/community", label: "Community", zh: "社区", Icon: Users, active: screen === "community" || screen === "messages" || screen === "member",
      badge: inboxCount },
    // "Sign in" is already in the top bar, so signed out this is the clans.
    currentUser
      ? { href: "/profile", label: "Profile", zh: "我", Icon: UserRound, active: screen === "profile" }
      : { href: "/associations", label: "Clans", zh: "会馆", Icon: Landmark, active: screen === "associations" },
  ];

  return (
    <nav className={`tabbar${typing ? " tabbar--hidden" : ""}`} aria-label="Main sections">
      {tabs.map(({ href, label, zh, Icon, active, badge }) => (
        <Link key={label} href={href} className={`tabbar-item${active ? " active" : ""}`}
          aria-current={active ? "page" : undefined}
          aria-label={badge ? `${label}, ${badge} new messages` : undefined}>
          <span className="tabbar-icon">
            <Icon size={22} strokeWidth={active ? 2.4 : 1.9} aria-hidden />
            {badge > 0 && <span className="tabbar-badge" aria-hidden>{badge > 99 ? "99+" : badge}</span>}
          </span>
          <span className="tabbar-label">{label}</span>
          <span className="tabbar-zh" lang="zh-Hans">{zh}</span>
        </Link>
      ))}
    </nav>
  );
}
