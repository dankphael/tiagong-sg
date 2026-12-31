'use client';

import { useEffect, useState } from "react";
import { SquareCheck } from "lucide-react";

// The custodian verification status map (api/review/status: custodians' and
// admins' counted confirmations on entries as they stand today).
// Fetched once per page load and shared by every caller, with live updates
// when a custodian confirms an entry directly from a Dictionary word card.
let cache = null;
let pending = null;
const listeners = new Set();

function notify() {
  const snapshot = cache || {};
  for (const fn of listeners) fn(snapshot);
}

function load() {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = fetch("/api/review/status")
      .then(r => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then(data => {
        cache = data || {};
        pending = null;
        notify();
        return cache;
      });
  }
  return pending;
}

// Optimistically mark a word as verified by a custodian so the AI draft
// disclaimer disappears immediately across the modal and dictionary list.
export function markWordChecked(wordId) {
  if (!wordId) return;
  const base = cache ? { ...cache } : {};
  const cur = base[wordId];
  const speakers = Math.max(1, (cur?.speakers || 0) + 1);
  base[wordId] = {
    speakers,
    soundConfirmed: cur?.soundConfirmed || false,
    label: speakers >= 2 ? "checked_2" : "checked_1",
  };
  cache = base;
  notify();
}

// Force a fresh reload from the server (bypassing browser cache).
export function refreshCheckStatus() {
  pending = fetch("/api/review/status", { cache: "no-store" })
    .then(r => (r.ok ? r.json() : cache || {}))
    .catch(() => cache || {})
    .then(data => {
      cache = { ...(cache || {}), ...(data || {}) };
      pending = null;
      notify();
      return cache;
    });
  return pending;
}

// → { [wordId]: { speakers, soundConfirmed, label } } for every checked word.
export function useCheckMap() {
  const [map, setMap] = useState(() => cache || {});
  useEffect(() => {
    listeners.add(setMap);
    load().then(m => setMap(m));
    return () => { listeners.delete(setMap); };
  }, []);
  return map;
}

// "Checked" means at least one custodian or admin has confirmed the entry.
export const isChecked = status => (status?.speakers || 0) >= 1;

// → { speakers, soundConfirmed, label } for this word, or null.
export function useCheckStatus(wordId) {
  const [status, setStatus] = useState(() => (cache && wordId ? cache[wordId] || null : null));
  useEffect(() => {
    if (!wordId) { setStatus(null); return; }
    const onUpdate = m => setStatus(m[wordId] || null);
    listeners.add(onUpdate);
    load().then(onUpdate);
    return () => { listeners.delete(onUpdate); };
  }, [wordId]);
  return status;
}

export function CheckedBadge({ status }) {
  if (!isChecked(status)) return null;
  return (
    <span className="checked-badge" title={status.soundConfirmed ? "Verified by a dialect custodian, including pronunciation." : "Verified by a dialect custodian."}>
      <SquareCheck size={14} aria-hidden />
      Checked
    </span>
  );
}
