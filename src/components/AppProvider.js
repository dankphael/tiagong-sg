'use client';

import { canonicalWordId, shareMergedVariants } from "@/lib/mergedWords";
import { markNameNoteSeen } from "@/lib/nameNote";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from "react";
import { applyCustodianFixesToList } from "@/lib/custodianFixes";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { getAvatar } from "@/lib/avatar";
import { sgToday, sgYesterday } from "@/lib/time";
import { XP_REWARDS } from "@/data/xpSystem";
import { dialects } from "@/data/staticData";
import { forgetDevice } from "@/lib/pushClient";
import { REFERRAL_SESSION_KEY } from "@/lib/referralLabels";
import { readAgeAnswer } from "@/lib/age";
import { DICTIONARY_URL } from "@/lib/dictionaryUrl";
import { createProgressSync } from "@/lib/progressSync";

// Fired when today's streak is kept for the first time (contribution or
// daily challenge). AppInstall listens for it to offer reminders.
export const STREAK_KEPT_EVENT = "tg:streak-kept";
function announceStreakKept(streak) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(STREAK_KEPT_EVENT, { detail: { streak } }));
}

const AppContext = createContext(null);

const GUEST_KEY = "tiagong_guest_progress";

function readReferralLabel() {
  try { return sessionStorage.getItem(REFERRAL_SESSION_KEY); } catch { return null; }
}

// Stay signed in while active: once a day, ask the server to swap a session
// older than a week for a fresh one (see /api/auth/refresh).
const SESSION_CHECKED_KEY = "tg_session_checked";
function renewSessionDaily(token) {
  const today = new Date().toISOString().slice(0, 10);
  try {
    if (localStorage.getItem(SESSION_CHECKED_KEY) === today) return;
    localStorage.setItem(SESSION_CHECKED_KEY, today);
  } catch {
    return;
  }
  fetch("/api/auth/refresh", { method: "POST", headers: { Authorization: `Bearer ${token}` } })
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      // Only replace the token this tab started with (not one from a
      // sign-out or another sign-in that happened meanwhile).
      if (data?.token && localStorage.getItem("auth_token") === token) {
        localStorage.setItem("auth_token", data.token);
      }
    })
    .catch(() => {});
}

function readGuestProgress() {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeGuestProgress(data) {
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(data));
  } catch {
    // localStorage unavailable (private mode quota, etc.) — guest progress
    // just won't persist across reloads; not worth surfacing to the user.
  }
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

let toastId = 0;

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [profilesError, setProfilesError] = useState(false);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [dailyCompleted, setDailyCompleted] = useState(false);
  const [lastDailyDate, setLastDailyDate] = useState(null);
  const [progress, setProgress] = useState({});
  const [knownCards, setKnownCards] = useState({});
  const [selectedDialect, setSelectedDialect] = useState(null);
  const [apiWords, setApiWords] = useState([]);
  const [wordsLoading, setWordsLoading] = useState(false);
  const [wordsError, setWordsError] = useState(false);
  const wordsRequestedRef = useRef(false);
  const profilesRequestedRef = useRef(false);
  const [authError, setAuthError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [pendingGoogle, setPendingGoogle] = useState(null);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  // A message belongs to the page it was shown on: moving on clears it.
  const pathname = usePathname();
  const [toastPath, setToastPath] = useState(pathname);
  if (pathname !== toastPath) {
    setToastPath(pathname);
    setToast(t => (t?.keep ? { ...t, keep: false } : null));
  }
  const [profilesLoading, setProfilesLoading] = useState(false);
  const [overlay, setOverlay] = useState({ variants: {}, newWords: [] });
  const [introDismissed, setIntroDismissed] = useState(false);
  const [bookmarks, setBookmarks] = useState({}); // { [wordId]: true }

  // Saves progress only once the server's copy has loaded for this member.
  const [progressSync] = useState(() => createProgressSync({
    getToken: () => localStorage.getItem("auth_token"),
    send: (token, changes) => fetch("/api/users/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ changes }),
    }),
    restore: restoreProgress,
  }));

  const dialect = dialects.find(d => d.id === selectedDialect) || null;

  function restoreProgress(p) {
    if (!p || typeof p !== "object") return;
    if (p.lastDialect) setSelectedDialect(p.lastDialect);
    if (p.knownCards) setKnownCards(p.knownCards);
    if (p.completedCategories) setProgress(p.completedCategories);
  }

  // Called right after sign-in: folds any progress made as a guest on this
  // device into the now-current account, so learning done before signing in
  // isn't lost. Known-cards/categories union together; xp/streak are
  // deliberately NOT merged — they're unvalidated client-side numbers (a
  // guest can edit localStorage to anything), and the account's real xp is
  // the server's, earned via awardXp()'s POST to /api/users/xp.
  function mergeGuestProgress() {
    const guest = readGuestProgress();
    if (!guest) return;
    if (guest.knownCards) setKnownCards(prev => ({ ...guest.knownCards, ...prev }));
    if (guest.completedCategories) setProgress(prev => ({ ...guest.completedCategories, ...prev }));
    if (guest.lastDialect) setSelectedDialect(prev => prev || guest.lastDialect);
    localStorage.removeItem(GUEST_KEY);
  }

  // Awards XP for a gameplay event. `source` must be a key of XP_REWARDS
  // that api/users/xp's POST handler will also accept (CLIENT_XP_SOURCES
  // there) — the amount is looked up locally for the optimistic update and
  // toast, but the server independently looks it up again from `source`
  // and is what actually persists; the client never sends a raw number.
  // { toast: false } skips the "+N" toast, for screens that show their own
  // running total (/welcome), where three toasts in a row covered the page.
  const awardXp = useCallback((source, label, { toast: showIt = true } = {}) => {
    const amount = XP_REWARDS[source];
    if (!amount) return;
    setXp(x => x + amount);
    if (showIt) showToast(`+${amount} points${label ? ` — ${label}` : ""}`, "xp");

    // No-op for guests (no token yet) — their XP stays purely local until
    // they sign in, at which point it is NOT merged in (see
    // mergeGuestProgress above); only real server-awarded XP counts.
    const token = localStorage.getItem("auth_token");
    if (token) {
      fetch("/api/users/xp", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ source }),
      }).then(res => {
        if (res.status === 401) { handleSessionExpired(); return; }
        if (!res.ok) showToast("Points earned locally but couldn't be saved to your account", "error");
      }).catch(() => showToast("Points earned locally but couldn't be saved to your account", "error"));
    }
  }, []);

  // Generic feedback toast — 'success' | 'error' | 'xp'. Reuses the same
  // toast host as awardXp so there's one visual system for transient feedback.
  // A new one replaces the last. { keep: true } lets it survive one change of
  // page, for something the next page can't show by itself.
  const showToast = useCallback((text, type = "success", { keep = false } = {}) => {
    const id = ++toastId;
    setToast({ id, text, type, keep });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(t => (t?.id === id ? null : t)), 2600);
  }, []);

  function loadBookmarks(token) {
    fetch("/api/bookmarks", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(rows => {
        const map = {};
        for (const row of rows) map[canonicalWordId(row.word_id)] = true;
        setBookmarks(map);
      })
      .catch(() => {});
  }

  // Toggles a bookmark with an optimistic update; reverts on failure.
  function toggleBookmark(wordId, dialect) {
    if (!currentUser) {
      showToast("Sign in to save entries", "error");
      return;
    }
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    const wasSaved = !!bookmarks[wordId];
    setBookmarks(prev => {
      const next = { ...prev };
      if (wasSaved) delete next[wordId]; else next[wordId] = true;
      return next;
    });
    const request = wasSaved
      ? fetch(`/api/bookmarks?wordId=${encodeURIComponent(wordId)}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
      : fetch("/api/bookmarks", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ wordId, dialect }) });
    request
      .then(res => {
        if (res.status === 401) { handleSessionExpired(); return; }
        if (!res.ok) throw new Error("failed");
      })
      .catch(() => {
        setBookmarks(prev => {
          const next = { ...prev };
          if (wasSaved) next[wordId] = true; else delete next[wordId];
          return next;
        });
        showToast("Couldn't update saved entries", "error");
      });
  }

  function handleGoogleSuccess(credentialResponse) {
    const credential = credentialResponse.credential;
    setAuthError(null);
    return fetch("/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // The age-screen answer from this tab (see components/AgeGate.js).
      body: JSON.stringify({ credential, birth: readAgeAnswer() }),
    })
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) {
          setAuthError(data.error || "Google sign-in failed");
          return { needsProfile: false, signedIn: false };
        }
        if (data.needsProfile) {
          setPendingGoogle({ credential, googleData: data.googleData });
          return { needsProfile: true, signedIn: false, googleData: data.googleData };
        }
        if (data.user) {
          localStorage.setItem("auth_token", data.token);
          sessionExpiredRef.current = false;
          setCurrentUser(data.user);
          const loaded = progressSync.loaded(data.user.id, data.user.progress);
          refreshOverlay();
          if (data.user.xp != null) setXp(data.user.xp);
          if (data.user.streak != null) setStreak(data.user.streak);
          if (data.user.lastDailyDate) {
            setLastDailyDate(data.user.lastDailyDate);
            // A streak day can come from contributing, so whether the
            // challenge itself is done comes from the server when it says.
            setDailyCompleted(data.user.challengeDoneToday ?? data.user.lastDailyDate === sgToday());
          }
          if (loaded) mergeGuestProgress();
          loadBookmarks(data.token);
          setRegisteredUsers(prev => prev.some(u => u.id === data.user.id) ? prev : [...prev, data.user]);
          setSuccessMessage(`Successfully signed in. Welcome, ${data.user.firstName}!`);
          setTimeout(() => setSuccessMessage(null), 4000);
        }
        return { needsProfile: false, signedIn: true };
      })
      .catch(err => {
        console.error("Google auth failed:", err);
        setAuthError("Google sign-in failed");
        return { needsProfile: false, signedIn: false };
      });
  }

  function completeProfile(profileData) {
    if (!pendingGoogle) return Promise.resolve(false);
    setAuthError(null);
    return fetch("/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // The ?from= label this tab arrived with (if any), so the new
      // account counts toward that link's daily sign-up total. It is not
      // saved with the account.
      body: JSON.stringify({ credential: pendingGoogle.credential, profileData, from: readReferralLabel(), birth: readAgeAnswer() }),
    })
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok || !data.user) {
          setAuthError(data.error || "Failed to complete profile");
          return false;
        }
        localStorage.setItem("auth_token", data.token);
        try { sessionStorage.removeItem(REFERRAL_SESSION_KEY); } catch { /* private mode */ }
        markNameNoteSeen(data.user.id); // they have just chosen their name
        sessionExpiredRef.current = false;
        setCurrentUser(data.user);
        if (progressSync.loaded(data.user.id, data.user.progress)) mergeGuestProgress();
        refreshOverlay();
        loadBookmarks(data.token);
        setRegisteredUsers(prev => prev.some(u => u.id === data.user.id) ? prev : [...prev, data.user]);
        setPendingGoogle(null);
        return true;
      })
      .catch(err => {
        console.error("Failed to complete profile:", err);
        setAuthError("Network error");
        return false;
      });
  }

  function saveProfile(profileForm) {
    const token = localStorage.getItem("auth_token");
    if (!token) return Promise.resolve(false);
    const {
      username, firstName, lastName, occupation, languageInterest, role, gender, dialectsKnown,
      intent, offerings, availability, formats, region, interests, proficiency, bio, huayKuan,
      heritageStory, leaderboardOptOut,
    } = profileForm;
    setAuthError(null);
    return fetch("/api/users/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        username, firstName, lastName, occupation, languageInterest, role, gender, dialectsKnown,
        intent, offerings, availability, formats, region, interests, proficiency, bio, huayKuan,
        heritageStory, leaderboardOptOut,
      }),
    })
      .then(res => res.json().then(data => ({ ok: res.ok, status: res.status, data })))
      .then(({ ok, status, data }) => {
        if (status === 401) { handleSessionExpired(); return false; }
        if (!ok) { setAuthError(data.error || "Failed to save profile"); return false; }
        setCurrentUser(prev => ({
          ...prev, username, firstName, lastName, occupation,
          languageInterest, dialectPicked: !!languageInterest, role, gender, dialectsKnown,
          intent, offerings, availability, formats, region, interests, proficiency, bio, huayKuan,
          heritageStory, leaderboardOptOut,
          avatar: getAvatar(gender, role),
        }));
        fetch("/api/users/profiles", { headers: { Authorization: `Bearer ${token}` } })
          .then(r => r.json())
          .then(users => setRegisteredUsers(Array.isArray(users) ? users : []))
          .catch(err => console.error("Failed to refresh profiles:", err));
        showToast("Profile saved", "success");
        return true;
      })
      .catch(() => { setAuthError("Network error"); return false; });
  }

  function handleLogout() {
    // This device stops getting the signed-out member's notifications.
    forgetDevice(localStorage.getItem("auth_token"));
    localStorage.removeItem("auth_token");
    localStorage.removeItem(GUEST_KEY);
    progressSync.clear();
    setCurrentUser(null);
    setPendingGoogle(null);
    setAuthError(null);
    setXp(0);
    setStreak(0);
    setDailyCompleted(false);
    setLastDailyDate(null);
    // Clear this user's learning state so it can't bleed into whoever signs
    // in next (or the next guest session) on this device.
    setKnownCards({});
    setProgress({});
    setSelectedDialect(null);
    setBookmarks({});
    // The member directory is for signed-in members only.
    setRegisteredUsers([]);
    profilesRequestedRef.current = false;
    // So are family names: reload the credits as a visitor sees them.
    refreshOverlay();
  }

  // The JWT is valid for 30 days with no refresh; nothing else in the app
  // inspects for 401s, so an expired token otherwise leaves the UI looking
  // "signed in" while every save silently fails. Called from every authed
  // persistence path below; ref-guarded so simultaneous 401s (progress + xp
  // firing around the same time) only sign the user out and toast once.
  const sessionExpiredRef = useRef(false);
  function handleSessionExpired() {
    if (sessionExpiredRef.current) return;
    sessionExpiredRef.current = true;
    handleLogout();
    showToast("Your session expired — please sign in again", "error");
  }

  function markIntroSeen() {
    try {
      localStorage.setItem("tiagong_onboarded", "1");
    } catch {
      // localStorage unavailable — the prompt just won't stay dismissed
      // across reloads; not worth surfacing to the user.
    }
    setIntroDismissed(true);
  }

  // Re-fetch the community overlay (accepted/published variants). Exposed
  // as refreshOverlay so a component can pull a just-submitted contribution
  // in immediately, rather than waiting out the cache TTL — most
  // contribution types now publish instantly (see api/contributions/route.js).
  // The response is cached for 30 seconds, so a refresh has to skip the
  // browser's copy; only the first load may use it.
  const refreshOverlay = useCallback(({ cached = false } = {}) => {
    // Signed-in members get full names where people chose to show them.
    const token = localStorage.getItem("auth_token");
    return fetch("/api/contributions/overlay", { cache: cached ? "default" : "reload", ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}) })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && data.variants) {
          setOverlay({ variants: shareMergedVariants(data.variants || {}), newWords: Array.isArray(data.newWords) ? data.newWords : [], recorded: data.recorded || null });
        }
      })
      .catch(() => {});
  }, []);

  // Loads the ~1.7MB dictionary.json — only the pages that actually read
  // apiWords call this on mount (dictionary, learn/[dialect], custodian,
  // community, about); every other route (people, profile, signin, …)
  // never pays the fetch/parse cost. Ref-guarded so multiple consumer pages
  // mounting don't refetch once it's loaded; a failed attempt clears the
  // ref so a retry can try again.
  const loadDictionary = useCallback(() => {
    if (wordsRequestedRef.current) return;
    wordsRequestedRef.current = true;
    setWordsLoading(true);
    setWordsError(false);
    fetch(DICTIONARY_URL)
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(data => setApiWords(data.words || []))
      .catch(() => { wordsRequestedRef.current = false; setWordsError(true); })
      .finally(() => setWordsLoading(false));
  }, []);

  // Loads the member directory — only community/people and member/[id] call this,
  // since they're the only consumers of registeredUsers. Requires a signed-
  // in session (the API is auth-gated); a no-op for guests.
  const loadProfiles = useCallback(() => {
    if (profilesRequestedRef.current) return;
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    profilesRequestedRef.current = true;
    setProfilesLoading(true);
    setProfilesError(false);
    fetch("/api/users/profiles", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(users => setRegisteredUsers(Array.isArray(users) ? users : []))
      .catch(err => { console.error("Failed to load profiles:", err); profilesRequestedRef.current = false; setProfilesError(true); })
      .finally(() => setProfilesLoading(false));
  }, []);

  // A tab left open keeps its old recordings and counts. Coming back to it
  // after 5 minutes fetches them again, so two pages can't disagree for long.
  const overlayAtRef = useRef(0);
  useEffect(() => {
    overlayAtRef.current = Date.now();
    const onReturn = () => {
      if (document.hidden || Date.now() - overlayAtRef.current < 5 * 60 * 1000) return;
      overlayAtRef.current = Date.now();
      refreshOverlay({ cached: true });
    };
    document.addEventListener("visibilitychange", onReturn);
    return () => document.removeEventListener("visibilitychange", onReturn);
  }, [refreshOverlay]);

  // Bootstrap: session restore only — dictionary and community profiles are
  // lazy-loaded by the pages that need them (see loadDictionary/loadProfiles
  // above).
  useEffect(() => {
    setIntroDismissed(localStorage.getItem("tiagong_onboarded") === "1");

    refreshOverlay({ cached: true });

    const token = localStorage.getItem("auth_token");
    if (token) {
      fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data?.user) {
            setCurrentUser(data.user);
            progressSync.loaded(data.user.id, data.user.progress);
            if (data.user.xp != null) setXp(data.user.xp);
            if (data.user.streak != null) setStreak(data.user.streak);
            if (data.user.lastDailyDate) {
              setLastDailyDate(data.user.lastDailyDate);
              // As in handleGoogleSuccess: a streak day isn't always a challenge.
              setDailyCompleted(data.user.challengeDoneToday ?? data.user.lastDailyDate === sgToday());
            }
            loadBookmarks(token);
            renewSessionDaily(token);
          } else {
            localStorage.removeItem("auth_token");
            restoreProgress(readGuestProgress());
          }
        })
        .catch(() => {})
        .finally(() => setReady(true));
    } else {
      const guest = readGuestProgress();
      if (guest) {
        restoreProgress(guest);
        if (guest.xp != null) setXp(guest.xp);
        if (guest.streak != null) setStreak(guest.streak);
        if (guest.lastDailyDate) {
          setLastDailyDate(guest.lastDailyDate);
          const today = sgToday();
          setDailyCompleted(guest.lastDailyDate === today);
        }
      }
      setReady(true);
    }
  }, []);

  // Debounced progress persistence
  useEffect(() => {
    if (!currentUser) return;
    const tid = setTimeout(() => {
      progressSync.save({ lastDialect: selectedDialect, knownCards, completedCategories: progress }).then(result => {
        if (result === "expired") handleSessionExpired();
        else if (result === "failed") showToast("Couldn't save your progress — check your connection", "error");
      });
    }, 1500);
    return () => clearTimeout(tid);
  }, [knownCards, progress, selectedDialect, currentUser]);

  // XP and streak are no longer synced here as a blind "current total" PATCH
  // — that accepted any client-supplied absolute number with no validation.
  // xp is now persisted per-event by awardXp() (POST /api/users/xp, amount
  // looked up server-side from a fixed source); streak is persisted by
  // markDailyComplete() (PATCH /api/users/xp, computed server-side).

  // Guest persistence: mirror the same progress/xp/streak into localStorage
  // when nobody's signed in, so it survives a reload. xp/streak here are
  // guest-local convenience only — mergeGuestProgress deliberately does NOT
  // carry them into an account on sign-in, since they're unvalidated.
  useEffect(() => {
    if (currentUser) return;
    const tid = setTimeout(() => {
      writeGuestProgress({ knownCards, completedCategories: progress, lastDialect: selectedDialect, xp, streak, lastDailyDate });
    }, 1500);
    return () => clearTimeout(tid);
  }, [knownCards, progress, selectedDialect, xp, streak, lastDailyDate, currentUser]);

  // The single owner of the daily-streak calculation: called once, exactly
  // when the learner finishes today's FIRST daily challenge run. Increments
  // the streak if yesterday was the last completion, resets to 1 otherwise,
  // and keeps lastDailyDate (both local state and currentUser) in sync so a
  // same-session "Try Again" replay reads the freshly-updated date instead of
  // a stale one.
  // A contribution kept today's streak: adopt the server's numbers. Leaves
  // dailyCompleted alone, so the challenge's reward is still there.
  function noteStreakDay(result) {
    if (!result || typeof result.streak !== "number") return;
    setStreak(result.streak);
    if (result.extended) announceStreakKept(result.streak);
    if (result.lastDailyDate) {
      setLastDailyDate(result.lastDailyDate);
      setCurrentUser(prev => prev ? { ...prev, lastDailyDate: result.lastDailyDate } : prev);
    }
  }

  function markDailyComplete() {
    setDailyCompleted(true);
    const today = sgToday();
    const yesterday = sgYesterday();
    if (lastDailyDate !== today) announceStreakKept(lastDailyDate === yesterday ? streak + 1 : 1);
    setStreak(prev => (lastDailyDate === yesterday ? prev + 1 : lastDailyDate === today ? prev : 1));
    setLastDailyDate(today);
    setCurrentUser(prev => prev ? { ...prev, lastDailyDate: today } : prev);
    const token = localStorage.getItem("auth_token");
    if (token) {
      fetch("/api/users/xp", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ lastDailyDate: today }),
      })
        .then(async res => {
          if (res.status === 401) { handleSessionExpired(); return; }
          if (!res.ok) { showToast("Your streak was updated locally but couldn't be saved", "error"); return; }
          // The server owns the streak; adopt its value so the two can't drift.
          const data = await res.json();
          if (typeof data.streak === "number") setStreak(data.streak);
        })
        .catch(() => showToast("Your streak was updated locally but couldn't be saved", "error"));
    }
  }

  const resolvedApiWords = useMemo(
    () => applyCustodianFixesToList(apiWords, overlay?.variants),
    [apiWords, overlay?.variants]
  );

  const value = {
    currentUser, setCurrentUser,
    registeredUsers, setRegisteredUsers, profilesLoading, profilesError, loadProfiles, overlay, refreshOverlay,
    bookmarks, toggleBookmark,
    introDismissed, markIntroSeen,
    xp, setXp, streak, setStreak,
    dailyCompleted, setDailyCompleted, markDailyComplete, lastDailyDate, noteStreakDay,
    streakKeptToday: lastDailyDate === sgToday(),
    progress, setProgress,
    knownCards, setKnownCards,
    selectedDialect, setSelectedDialect, dialect,
    apiWords: resolvedApiWords, wordsLoading, wordsError, loadDictionary,
    authError, setAuthError,
    successMessage, setSuccessMessage,
    pendingGoogle, setPendingGoogle,
    ready,
    awardXp, toast, showToast,
    handleGoogleSuccess, completeProfile, saveProfile, handleLogout, restoreProgress,
    XP_REWARDS,
  };

  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ""}>
      <AppContext.Provider value={value}>{children}</AppContext.Provider>
    </GoogleOAuthProvider>
  );
}
