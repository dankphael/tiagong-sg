'use client';

import { useCallback, useState } from "react";
import { ChevronDown } from "lucide-react";
import Drawer from "@/components/Drawer";

// One button showing what is chosen, and the whole list in a panel. Stands in
// for a wall of topic buttons, and for the row of modes on phones.
//   options: [{ id, label, note, count }]
export default function IndexPicker({ title, value, options, onPick, children, className = "" }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button type="button" className={`index-button ${className}`.trim()} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span>{children}</span> <ChevronDown size={18} aria-hidden />
      </button>
      {open && (
        <Drawer title={title} sheet onClose={close}>
          <ul className="ledger index-list">
            {options.map(o => (
              <li key={o.id}>
                <button type="button" className="ledger-row" aria-pressed={o.id === value} onClick={() => { onPick(o.id); setOpen(false); }}>
                  <span className="ledger-main">
                    <span className="ledger-title">{o.label}</span>
                    {o.note && <span className="ledger-note">{o.note}</span>}
                  </span>
                  {o.count != null && <span className="ledger-num">{o.count}</span>}
                </button>
              </li>
            ))}
          </ul>
        </Drawer>
      )}
    </>
  );
}
