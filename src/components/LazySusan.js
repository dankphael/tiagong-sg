'use client';

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { RotateCcw, RotateCw } from "lucide-react";
import { dialects } from "@/data/staticData";

const STEP = 360 / dialects.length;
const wrap = i => ((i % dialects.length) + dialects.length) % dialects.length;
const shortest = degrees => (((degrees % 360) + 540) % 360) - 180;

// The dialect menu on /learn for a computer: a round table to spin, with a
// dish for each dialect. The dish on the right is the chosen one, described
// beside the table. globals.css (.susan) decides who sees it: everyone else
// gets the plain list on the same page.
//
// `turn` is how far the table has been spun, in degrees; null until someone
// touches it, so it starts on the member's own dialect without spinning there.
export default function LazySusan({ dialect, hrefFor, labelFor, hint }) {
  const [turn, setTurn] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [said, setSaid] = useState("");
  const table = useRef(null), dishes = useRef([]), grab = useRef(null), dragged = useRef(false);

  const own = Math.max(0, dialects.findIndex(d => d.id === dialect?.id));
  const now = turn ?? -own * STEP;
  const chosen = wrap(Math.round(-now / STEP));

  function choose(i, { from = now, quiet = false } = {}) {
    const next = wrap(i);
    setTurn(from + shortest(-next * STEP - from));
    // Arrow keys move the focus, and that already says the name.
    setSaid(quiet ? "" : `${dialects[next].name}, from ${dialects[next].homeland}`);
  }

  function onKeyDown(e) {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    choose(chosen + by, { quiet: true });
    dishes.current[wrap(chosen + by)]?.focus({ preventScroll: true });
  }

  function angleOf(e) {
    const r = table.current.getBoundingClientRect();
    return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI;
  }
  function onPointerDown(e) {
    dragged.current = false;
    if (e.button !== 0) return;
    // Where the table is right now, even if it's still spinning.
    const seen = parseFloat(getComputedStyle(table.current).getPropertyValue("--turn"));
    grab.current = { x: e.clientX, y: e.clientY, angle: angleOf(e), turn: Number.isFinite(seen) ? seen : now };
  }
  function onPointerMove(e) {
    const g = grab.current;
    if (!g) return;
    if (!e.buttons) { release(); return; }
    if (!dragged.current) {
      if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
      dragged.current = true;
      table.current.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    const angle = angleOf(e);
    g.turn += shortest(angle - g.angle);
    g.angle = angle;
    setTurn(g.turn);
  }
  function release() {
    const g = grab.current;
    grab.current = null;
    if (!g || !dragged.current) return;
    setDragging(false);
    choose(Math.round(-g.turn / STEP), { from: g.turn });
  }

  return (
    <div className="susan">
      <div ref={table} role="group" aria-label="Dialects"
        className={`susan-table${dragging ? " is-dragging" : turn !== null ? " is-live" : ""}`}
        style={{ "--turn": `${now}deg`, "--seal-color": dialects[chosen].color }}
        onKeyDown={onKeyDown} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={release} onPointerCancel={release}>
        <div className="susan-top" />
        <span className="susan-hub" lang="zh" aria-hidden>{dialects[chosen].seal}</span>
        {dialects.map((d, i) => (
          <button key={d.id} ref={el => { dishes.current[i] = el; }} type="button" className="susan-dish" aria-pressed={i === chosen}
            style={{ "--at": `${i * STEP}deg`, "--seal-color": d.color }}
            // The end of a drag also counts as a click. A keyboard click has no detail.
            onClick={e => { if (!dragged.current || !e.detail) choose(i); }}>
            <Image src={`/images/dialect-${d.id}.webp`} alt="" width={240} height={240} sizes="190px" draggable={false} />
            <span>{d.name}</span>
          </button>
        ))}
      </div>
      <div className="susan-side">
        {hint}
        {/* All five are laid out on top of each other, so nothing moves when the choice changes. */}
        <div className="susan-panels">
          {dialects.map((d, i) => (
            <section key={d.id} className={`susan-panel${i === chosen ? " is-chosen" : ""}`} style={{ "--seal-color": d.color }}>
              <h2>{d.name} <span lang="zh">{d.chinese}</span></h2>
              <p className="susan-desc">{d.description}</p>
              <p className="susan-meta">{d.homeland} · {d.share}</p>
              <p className="susan-source">Share of Singapore&apos;s Chinese residents by dialect group, Census 2020.</p>
              <Link href={hrefFor(d)} className="btn btn-lg susan-go" aria-label={`${labelFor(d)}: ${d.name}`}>{labelFor(d)} →</Link>
            </section>
          ))}
        </div>
        <div className="susan-spin">
          <button type="button" aria-label="Previous dialect" onClick={() => choose(chosen - 1)}><RotateCw size={22} aria-hidden /></button>
          <button type="button" aria-label="Next dialect" onClick={() => choose(chosen + 1)}><RotateCcw size={22} aria-hidden /></button>
          <span>Spin the table, or pick a dish</span>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{said}</p>
    </div>
  );
}
