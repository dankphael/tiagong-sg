// Browser side of notifications: registering the service worker
// (public/sw.js) and subscribing this device to push. The server side is
// src/lib/push.js and /api/push/subscribe.

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";

export function swSupported() {
  return typeof window !== "undefined" && "serviceWorker" in navigator;
}

// True when this browser can receive push AND the site has keys set up.
// On iPhone this is only true once tiagongSG is added to the home screen.
export function pushSupported() {
  return swSupported() && "PushManager" in window && "Notification" in window && !!PUBLIC_KEY;
}

export function isStandalone() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

export function isIOS() {
  if (typeof navigator === "undefined" || /Android/i.test(navigator.userAgent)) return false;
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function registerServiceWorker() {
  if (!swSupported() || process.env.NODE_ENV !== "production") return Promise.resolve(null);
  return navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => null);
}

function keyBytes(base64) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}

async function currentSubscription() {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.getRegistration("/");
  return reg ? reg.pushManager.getSubscription() : null;
}

function send(method, token, body) {
  return fetch("/api/push/subscribe", {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
}

// Asks permission (must be called from a tap), subscribes this device and
// tells the server. Resolves to "granted", "denied", "default" or "error".
export async function enablePush(token) {
  if (!pushSupported() || !token) return "error";
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return permission;
    const reg = (await registerServiceWorker()) || (await navigator.serviceWorker.ready);
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(PUBLIC_KEY) });
    const res = await send("POST", token, { subscription: sub.toJSON() });
    return res.ok ? "granted" : "error";
  } catch {
    return "error";
  }
}

// Stops push on this device (for the signed-in member).
export async function disablePush(token) {
  const sub = await currentSubscription().catch(() => null);
  if (!sub) return;
  if (token) await send("DELETE", token, { endpoint: sub.endpoint }).catch(() => {});
  await sub.unsubscribe().catch(() => {});
}

// Whether this device is currently subscribed.
export async function deviceSubscribed() {
  return !!(await currentSubscription().catch(() => null));
}

// After sign-in on a device that already allowed notifications, make sure
// the server knows this device belongs to whoever is signed in now.
export async function syncPush(token) {
  if (!token || !pushSupported() || Notification.permission !== "granted") return;
  const sub = await currentSubscription().catch(() => null);
  if (sub) await send("POST", token, { subscription: sub.toJSON() }).catch(() => {});
}

// On sign-out: this device should stop getting the previous member's alerts.
export function forgetDevice(token) {
  disablePush(token).catch(() => {});
}
