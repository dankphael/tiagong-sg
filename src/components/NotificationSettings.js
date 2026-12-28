'use client';

import { useEffect, useState } from "react";
import { Bell, BellOff, Flame, MessageSquare } from "lucide-react";
import { useApp } from "./AppProvider";
import { pushSupported, isIOS, isStandalone, enablePush, disablePush, deviceSubscribed } from "@/lib/pushClient";

function Switch({ id, icon: Icon, label, hint, note, checked, onFlip }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-labelledby={`${id}-label`} aria-describedby={`${id}-hint`} className="set-row" onClick={onFlip}>
      <span className="set-icon" aria-hidden><Icon size={24} /></span>
      <span className="set-text">
        <strong id={`${id}-label`}>{label}</strong>
        <span id={`${id}-hint`}>{hint}{note && <em>{note}</em>}</span>
      </span>
      <span className="set-switch" aria-hidden>{checked ? "On" : "Off"}<i /></span>
    </button>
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

  // The two switches are for every device. Say so when this one gets nothing.
  const note = key => device !== "on" && device !== "checking" && prefs[key]
    && (prefs.devices > 0 ? "Comes to your other devices, not this one. Notifications are off here." : "Nothing will come yet: notifications are off on this phone.");

  return (
    <div className="set-card set-rows" role="group" aria-labelledby="notif-title">
      <div className="set-block">
        <span className="set-icon" aria-hidden>{device === "on" ? <Bell size={24} /> : <BellOff size={24} />}</span>
        <div className="set-device">
          <h3 id="notif-title">Notifications</h3>
          {device === "checking" && <p>Checking this phone…</p>}
          {device === "on" && (
            <>
              <p>On for this phone.</p>
              <button type="button" className="btn btn-rule" onClick={turnOff} disabled={busy}>Turn off on this phone</button>
            </>
          )}
          {device === "off" && (
            <>
              <p>Off for this phone.</p>
              <button type="button" className="btn btn-ink" onClick={turnOn} disabled={busy}>{busy ? "Turning on…" : "Turn on for this phone"}</button>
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
      </div>
      <Switch id="streak" icon={Flame} checked={!!prefs.streak} onFlip={() => flip("streak")} note={note("streak")} label="Streak reminders" hint="One in the evening, only if you haven't kept your streak that day." />
      <Switch id="messages" icon={MessageSquare} checked={!!prefs.messages} onFlip={() => flip("messages")} note={note("messages")} label="Message alerts" hint="When someone messages you or suggests meeting up." />
    </div>
  );
}
