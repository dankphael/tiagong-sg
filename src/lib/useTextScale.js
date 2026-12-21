import { useSyncExternalStore } from "react";

// A−/A+ on the big recording screens. The saved size is read through
// useSyncExternalStore, so the first render matches the server's HTML and
// React then switches to the saved size (reading it in useState left A−
// disabled after a reload). Same key and steps as the site-wide setting.
export const SCALES = [1, 1.2, 1.45];
const KEY = "tg_text_scale";
const EVENT = "tg-text-scale";
let memory = null; // used when storage is blocked (private mode)

function read() {
  if (memory !== null) return memory;
  try { const v = Number(localStorage.getItem(KEY)); return SCALES.includes(v) ? v : 1; } catch { return 1; }
}
function subscribe(cb) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", cb); };
}
function set(v) {
  try { localStorage.setItem(KEY, String(v)); memory = null; } catch { memory = v; }
  window.dispatchEvent(new Event(EVENT));
}

export function useTextScale() {
  return [useSyncExternalStore(subscribe, read, () => 1), set];
}
