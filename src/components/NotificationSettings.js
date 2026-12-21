'use client';

import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { useApp } from "./AppProvider";
import { pushSupported, isIOS, isStandalone, enablePush, disablePush, deviceSubscribed } from "@/lib/pushClient";

function Switch({ id, label, hint, checked, onFlip }) {
  return (
    <div className="switch-row">
      <div>
        <div id={`${id}-label`} className="switch-label">{label}</div>
        <div className="switch-hint">{hint}</div>
      </div>
      <button type="button" role="switch" aria-checked={checked} aria-labelledby={`${id}-label`}
        className="switch" onClick={onFlip}>
        <span className="switch-knob" aria-hidden />
      </button>
    </div>
  );
}

// Profile card: turn notifications on or off for this phone, and choose
// which kinds to get (on every device). Hidden until the site has push keys.
export default function NotificationSettings() {
  const { showToast } = useApp();
  const [prefs, setPrefs] = useState(null); // { streak, messages, devices, available }
  const [device, setDevice] = useState("checking"); // checking | on | off | blocked | unsupported | ios-install
  const [busy, setBusy] = useState(false);
  const token = () => localStorage.getItem("auth_token");

  useEffect(() => {
    const t = localStorage.getItem("auth_token");
    if (!t) return;
    fetch("/api/users/notifications", { headers: { Authorization: `Bearer ${t}` } })
      .then(r => (r.ok ? r.json() : null))
      .then(setPrefs)
      .catch(() => setPrefs(null));
    if (!pushSupported()) {
      setDevice(isIOS() && !isStandalone() ? "ios-install" : "unsupported");
    } else if (Notification.permission === "denied") {
      setDevice("blocked");
    } else {
      deviceSubscribed().then(on => setDevice(on ? "on" : "off"));
    }
  }, []);

  if (!prefs?.available) return null;

  async function turnOn() {
    setBusy(true);
    const result = await enablePush(token());
    setBusy(false);
    if (result === "granted") { setDevice("on"); setPrefs(p => ({ ...p, devices: p.devices + 1 })); }
    else if (result === "denied") setDevice("blocked");
    else showToast?.("Couldn't turn on notifications. Please try again.", "error");
  }

  async function turnOff() {
    setBusy(true);
    await disablePush(token());
    setBusy(false);
    setDevice("off");
    setPrefs(p => ({ ...p, devices: Math.max(0, p.devices - 1) }));
  }

  async function flip(key) {
    const next = !prefs[key];
    setPrefs(p => ({ ...p, [key]: next }));
    const res = await fetch("/api/users/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
      body: JSON.stringify({ [key]: next }),
    }).catch(() => null);
    if (!res?.ok) {
      setPrefs(p => ({ ...p, [key]: !next }));
      showToast?.("Couldn't save that. Please try again.", "error");
    }
  }

  return (
    <section className="card" style={{ padding: 24, marginBottom: 20 }} aria-labelledby="notif-title">
      <h2 id="notif-title" style={{ fontSize: "0.8125rem", letterSpacing: 2, color: "#A3271F", textTransform: "uppercase", fontWeight: 700, margin: "0 0 14px" }}>
        Notifications
      </h2>

      <div className="notif-device">
        {device === "on" && (
          <>
            <p><Bell size={18} aria-hidden /> On for this phone.</p>
            <button type="button" className="btn-secondary" onClick={turnOff} disabled={busy}>Turn off on this phone</button>
          </>
        )}
        {device === "off" && (
          <>
            <p><BellOff size={18} aria-hidden /> Off for this phone.</p>
            <button type="button" className="btn-primary" onClick={turnOn} disabled={busy}>{busy ? "Turning on…" : "Turn on for this phone"}</button>
          </>
        )}
        {device === "blocked" && (
          <p>Notifications are blocked for tiagongSG on this phone. To allow them, open your browser or phone
            settings, find tiagongSG under Notifications, and switch it on. Then come back to this page.</p>
        )}
        {device === "ios-install" && (
          <p>On iPhone, add tiagongSG to your home screen first: tap <strong>Share</strong>, then{" "}
            <strong>Add to Home Screen</strong>. Open it from there and turn notifications on here.</p>
        )}
        {device === "unsupported" && <p>This browser can&apos;t show notifications. Try Chrome or Safari on your phone.</p>}
      </div>

      <Switch id="streak" checked={!!prefs.streak} onFlip={() => flip("streak")} label="Streak reminders" hint="One in the evening, only if you haven't kept your streak that day." />
      <Switch id="messages" checked={!!prefs.messages} onFlip={() => flip("messages")} label="Message alerts" hint="When someone messages you or suggests meeting up." />
    </section>
  );
}
