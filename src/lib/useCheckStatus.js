'use client';

import { useEffect, useState } from "react";
import { SquareCheck } from "lucide-react";

// The "Checked by 1 / 2 speakers" labels from the word-check screen
// (api/review/status: custodians' answers on the entry as it is today).
// Fetched once per page load and shared by every caller.
let cache = null;
let pending = null;

function load() {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = fetch("/api/review/status")
      .then(r => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then(data => { cache = data || {}; return cache; });
  }
  return pending;
}

// → { [wordId]: { speakers, soundConfirmed, label } } for every checked word.
export function useCheckMap() {
  const [map, setMap] = useState(() => cache || {});
  useEffect(() => {
    let live = true;
    load().then(m => { if (live) setMap(m); });
    return () => { live = false; };
  }, []);
  return map;
}

// "Checked" means two custodians agreed. One is only on the way there.
export const isChecked = status => (status?.speakers || 0) >= 2;

// → { speakers, soundConfirmed, label } for this word, or null.
export function useCheckStatus(wordId) {
  const [status, setStatus] = useState(() => (cache && wordId ? cache[wordId] || null : null));
  useEffect(() => {
    if (!wordId) return;
    let live = true;
    load().then(map => { if (live) setStatus(map[wordId] || null); });
    return () => { live = false; };
  }, [wordId]);
  return status;
}

export function CheckedBadge({ status }) {
  const n = status?.speakers || 0;
  if (!n) return null;
  return (
    <span className="checked-badge" title={status.soundConfirmed ? "Dialect speakers said this is right, after hearing it said." : "Dialect speakers said this is right."}>
      {isChecked(status) && <SquareCheck size={14} aria-hidden />}
      {isChecked(status) ? "Checked" : "Checked by 1 speaker"}
    </span>
  );
}
