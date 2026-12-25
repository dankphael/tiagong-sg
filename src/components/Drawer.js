'use client';

import { X } from "lucide-react";
import { useModalA11y } from "@/lib/useModalA11y";

// One panel over the page. Computers: a 520px drawer on the right. Phones: a
// sheet from the bottom, above the tab bar (92% of the screen, or 85% with
// `sheet`). Escape, the ✕ and a tap on the dimmed page close it. Focus starts
// on the panel itself, so no button opens with a ring round it.
//
//   <Drawer title="Filters" sheet onClose={close} foot={<button …>Show 12 phrases</button>}>
//     …
//   </Drawer>
//
// `heading` replaces the plain title: give it the id it is passed.
// Keep onClose stable (useCallback), as useModalA11y asks.
export default function Drawer({ title, heading, tools, foot, sheet = false, onClose, className = "", children }) {
  const { containerRef, titleId } = useModalA11y(onClose, { focusPanel: true });
  return (
    <div className="drawer-scrim" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        className={`drawer${sheet ? " drawer--sheet" : ""} ${className}`.trim()}>
        <div className="drawer-head">
          {heading ? heading(titleId) : <h2 id={titleId} className="drawer-title">{title}</h2>}
          {tools}
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={22} aria-hidden /></button>
        </div>
        <div className="drawer-body" tabIndex={0}>{children}</div>
        {foot && <div className="drawer-foot">{foot}</div>}
      </div>
    </div>
  );
}
