'use client';

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { dialects } from "@/data/staticData";
import DialectSeal from "@/components/DialectSeal";

// The page's title is also its dialect picker. Another dialect is another
// page, so a switch resets every game's state.
export default function DialectSwitcher({ dialect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null), button = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = e => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = e => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div ref={ref} className="desk-title">
      <h1>
        <button ref={button} type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} title="Switch dialect">
          {dialect.name} <span lang="zh" style={{ color: dialect.color }}>{dialect.chinese}</span>
          <ChevronDown size={20} aria-hidden />
        </button>
      </h1>
      {open && (
        <ul className="desk-menu">
          {dialects.map(d => (
            <li key={d.id}>
              <Link href={`/learn/${d.id}`} onClick={() => setOpen(false)} aria-current={d.id === dialect.id ? "page" : undefined}>
                <DialectSeal dialect={d} size={28} /> {d.name} <span lang="zh">{d.chinese}</span>
              </Link>
            </li>
          ))}
          <li><Link href="/learn">All dialects →</Link></li>
        </ul>
      )}
    </div>
  );
}
