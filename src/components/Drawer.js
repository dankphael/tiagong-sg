'use client';

import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useModalA11y } from "@/lib/useModalA11y";

// One panel over the page. Computers: a 520px drawer on the right. Phones: a
// sheet from the bottom, above the tab bar (92% of the screen, or 85% with
// `sheet`). `centre` puts it in the middle of the page instead, on both. Escape, the ✕ and a tap on the dimmed page close it. Focus starts
// on the panel itself, so no button opens with a ring round it.
//
//   <Drawer title="Filters" sheet onClose={close} foot={<button …>Show 12 phrases</button>}>
//     …
//   </Drawer>
//
// `head` replaces the plain title; pass `labelledBy` with the id of the title
// inside the panel. Render it only after the first paint (it uses document).
// Keep onClose stable (useCallback), as useModalA11y asks.
export default function Drawer({ id, title, head, labelledBy, tools, foot, sheet = false, centre = false, onClose, className = "", children }) {
  const { containerRef, titleId } = useModalA11y(onClose, { focusPanel: true });
  return createPortal(
    <div className="drawer-scrim" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={containerRef} id={id} role="dialog" aria-modal="true" aria-labelledby={labelledBy || titleId} tabIndex={-1}
        className={`drawer${sheet ? " drawer--sheet" : ""}${centre ? " drawer--centre" : ""} ${className}`.trim()}>
        <div className="drawer-head">
          {head || <h2 id={titleId} className="drawer-title">{title}</h2>}
          {tools}
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={22} aria-hidden /></button>
        </div>
        {/* Focusable so arrow keys can scroll it. */}
        <div className="drawer-body" tabIndex={0} role="group" aria-label="Details">{children}</div>
        {foot && <div className="drawer-foot">{foot}</div>}
      </div>
    </div>,
    document.body
  );
}
