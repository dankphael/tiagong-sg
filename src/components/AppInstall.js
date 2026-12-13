'use client';

import { useEffect, useState } from "react";
import Image from "next/image";
import { Bell, Share, PlusSquare, X } from "lucide-react";
import { useApp, STREAK_KEPT_EVENT } from "./AppProvider";
import {
  registerServiceWorker, pushSupported, isStandalone, isIOS,
  enablePush, deviceSubscribed, syncPush,
} from "@/lib/pushClient";

// Two gentle, dismissible cards (never both at once):
//
// 1. "Add tiagongSG to your home screen": from the second visit on, when
//    the phone can install it and it isn't installed yet. Android shows the
//    system install dialog; iPhone gets the two-step Share instructions.
// 2. "Want a reminder tomorrow?": right after a signed-in member keeps
//    their streak, the natural moment to ask, instead of a browser
//    permission prompt on arrival (which most people refuse for good).
//
// It also registers the service worker on every page.

const VISITS = "tg_visits";
const SESSION_COUNTED = "tg_visit_counted";
const INSTALL_SNOOZE = "tg_install_snoozed_until";
const REMIND_SNOOZE = "tg_remind_snoozed_until";
const SNOOZE_DAYS = 30;

const snoozed = key => Number(localStorage.getItem(key) || 0) > Date.now();
const snooze = (key, days = SNOOZE_DAYS) => localStorage.setItem(key, String(Date.now() + days * 864e5));

export default function AppInstall() {
  const { currentUser, showToast } = useApp();
  const [installEvent, setInstallEvent] = useState(null);
  const [card, setCard] = useState(null); // "install" | "ios-install" | "remind" | null
  const [busy, setBusy] = useState(false);
  const [keptStreak, setKeptStreak] = useState(1);

  // Service worker + visit count + Android's install event.
  useEffect(() => {
    registerServiceWorker();
    if (!sessionStorage.getItem(SESSION_COUNTED)) {
      sessionStorage.setItem(SESSION_COUNTED, "1");
      localStorage.setItem(VISITS, String(Number(localStorage.getItem(VISITS) || 0) + 1));
    }
    const onPrompt = e => { e.preventDefault(); setInstallEvent(e); };
    const onInstalled = () => { setInstallEvent(null); setCard(c => (c === "install" ? null : c)); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  // Decide whether to offer installing.
  useEffect(() => {
    if (card || isStandalone() || snoozed(INSTALL_SNOOZE)) return;
    if (Number(localStorage.getItem(VISITS) || 0) < 2) return;
    if (installEvent) setCard("install");
    else if (isIOS()) setCard("ios-install");
  }, [installEvent, card]);

  // Keep the server's record of this device current after sign-in.
  useEffect(() => {
    if (currentUser?.id) syncPush(localStorage.getItem("auth_token"));
  }, [currentUser?.id]);

  // Offer reminders the moment today's streak is kept (AppProvider fires
  // the event), never on page load.
  const signedIn = !!currentUser;
  useEffect(() => {
    if (!signedIn) return;
    const onKept = e => {
      setKeptStreak(e.detail?.streak || 1);
      if (!pushSupported() || Notification.permission === "denied" || snoozed(REMIND_SNOOZE)) return;
      deviceSubscribed().then(subscribed => { if (!subscribed) setCard("remind"); });
    };
    window.addEventListener(STREAK_KEPT_EVENT, onKept);
    return () => window.removeEventListener(STREAK_KEPT_EVENT, onKept);
  }, [signedIn]);

  if (!card) return null;

  const close = (key, days) => { if (key) snooze(key, days); setCard(null); };

  async function install() {
    if (!installEvent) return;
    installEvent.prompt();
    const { outcome } = await installEvent.userChoice.catch(() => ({ outcome: "dismissed" }));
    setInstallEvent(null);
    close(outcome === "accepted" ? null : INSTALL_SNOOZE, 14);
  }

  async function turnOnReminders() {
    setBusy(true);
    const result = await enablePush(localStorage.getItem("auth_token"));
    setBusy(false);
    if (result === "granted") {
      showToast?.("Reminders on. You can change this on your profile.", "success");
      close(null);
    } else if (result === "denied") {
      showToast?.("Notifications are blocked for this site in your phone's settings.", "error");
      close(REMIND_SNOOZE);
    } else {
      showToast?.("Couldn't turn on reminders. Please try again later.", "error");
      close(REMIND_SNOOZE, 3);
    }
  }

  if (card === "remind") {
    return (
      <aside className="app-card" role="dialog" aria-labelledby="remind-title" aria-describedby="remind-body">
        <button type="button" className="app-card-close" onClick={() => close(REMIND_SNOOZE)} aria-label="Not now"><X size={20} aria-hidden /></button>
        <div className="app-card-head">
          <span className="app-card-icon app-card-icon--bell"><Bell size={24} aria-hidden /></span>
          <h2 id="remind-title">{keptStreak > 1 ? `${keptStreak} days in a row!` : "Streak started!"} Want a reminder tomorrow?</h2>
        </div>
        <p id="remind-body">
          We&apos;ll send one notification in the evening, only on days you haven&apos;t kept your streak yet,
          and let you know when someone messages you. You can turn either off on your profile.
        </p>
        <div className="app-card-actions">
          <button type="button" className="btn-primary" onClick={turnOnReminders} disabled={busy}>
            {busy ? "Turning on…" : "Yes, remind me"}
          </button>
          <button type="button" className="btn-secondary" onClick={() => close(REMIND_SNOOZE)}>Not now</button>
        </div>
      </aside>
    );
  }

  return (
    <aside className="app-card" role="dialog" aria-labelledby="install-title">
      <button type="button" className="app-card-close" onClick={() => close(INSTALL_SNOOZE)} aria-label="Not now"><X size={20} aria-hidden /></button>
      <div className="app-card-head">
        <Image src="/icons/icon-192.png" alt="" width={48} height={48} className="app-card-icon" />
        <h2 id="install-title">Add tiagongSG to your home screen</h2>
      </div>
      {card === "install" ? (
        <>
          <p>Open it in one tap, like any other app. It uses almost no space on your phone.</p>
          <div className="app-card-actions">
            <button type="button" className="btn-primary" onClick={install}>Add to home screen</button>
            <button type="button" className="btn-secondary" onClick={() => close(INSTALL_SNOOZE)}>Not now</button>
          </div>
        </>
      ) : (
        <>
          <ol className="app-card-steps">
            <li>Tap the <strong>Share</strong> button <Share size={18} aria-label="(the square with an arrow)" /> at the bottom of Safari.</li>
            <li>Scroll down and tap <strong>Add to Home Screen</strong> <PlusSquare size={18} aria-hidden />.</li>
          </ol>
          <div className="app-card-actions">
            <button type="button" className="btn-secondary" onClick={() => close(INSTALL_SNOOZE)}>Got it</button>
          </div>
        </>
      )}
    </aside>
  );
}
