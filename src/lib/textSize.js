// Site-wide text size for older readers: three steps, saved on this device.
// All font sizes are in rem (scripts/px-to-rem.mjs), so setting the root
// font size scales every bit of text. The key and steps are the same ones
// the recording screens use, so a choice made in either place carries over.

export const TEXT_SCALES = [1, 1.2, 1.45];
export const TEXT_SCALE_KEY = "tg_text_scale";
const EVENT = "tg-text-scale";
let memory = null; // used when storage is blocked (private mode)

export function readTextScale() {
  if (memory !== null) return memory;
  try {
    const v = Number(localStorage.getItem(TEXT_SCALE_KEY));
    return TEXT_SCALES.includes(v) ? v : 1;
  } catch {
    return 1;
  }
}

export function applyTextScale(scale) {
  document.documentElement.style.fontSize = scale === 1 ? "" : `${scale * 100}%`;
  document.documentElement.style.setProperty("--text-scale", String(scale));
}

export function setTextScale(scale) {
  if (!TEXT_SCALES.includes(scale)) return;
  try { localStorage.setItem(TEXT_SCALE_KEY, String(scale)); memory = null; } catch { memory = scale; }
  applyTextScale(scale);
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeTextScale(cb) {
  const onStorage = e => { if (e.key === TEXT_SCALE_KEY) { applyTextScale(readTextScale()); cb(); } };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", onStorage); };
}

// Runs before the page paints (root layout), so a saved size
// doesn't flash from small to big. Kept tiny and dependency-free.
export const TEXT_SCALE_BOOT = `try{var v=Number(localStorage.getItem(${JSON.stringify(TEXT_SCALE_KEY)}));if(${JSON.stringify(TEXT_SCALES)}.indexOf(v)>0){document.documentElement.style.fontSize=(v*100)+"%";document.documentElement.style.setProperty("--text-scale",String(v))}}catch(e){}`;

// The home page arrives as the signed-out one. On a signed-in device it stays
// hidden (globals.css, .home-guest) until we know which one to show, so members
// don't see the other page first. src/app/page.js takes the mark off again.
export const MEMBER_BOOT = `try{if(localStorage.getItem("auth_token"))document.documentElement.dataset.member=""}catch(e){}`;
