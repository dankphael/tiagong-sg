'use client';

import { useApp } from "./AppProvider";

// One toast at a time (AppProvider replaces it). The region is always there,
// even when empty, so screen readers announce what appears in it.
export function XpToastHost() {
  const { toast } = useApp();
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && <div key={toast.id} className="toast">{toast.text}</div>}
    </div>
  );
}
