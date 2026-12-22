// A guest's recording visit on /record: they agree once, then record word
// after word with one delete code. Kept only in this page's memory, never in
// storage, because the consent text says it ends when they close the page
// (a browser can bring back a closed tab with its storage). Going to the
// next word keeps it; closing or reloading ends it. A shared phone can be
// left open, so it also ends after 30 minutes without a recording.
// { voicePublic, nickname, code, sent: [contribution ids], at }
const IDLE_MS = 30 * 60 * 1000;
let current = null;

export const visitOver = v => !(Date.now() - v.at < IDLE_MS);

export function readVisit() {
  if (current && visitOver(current)) current = null;
  return current;
}

// Starts a visit, or adds a recording to it: the 30 minutes run from here.
export function saveVisit(visit) {
  current = { ...visit, at: Date.now() };
  return current;
}

// After deleting: keeps the time of the last recording, so deleting doesn't
// make a visit last longer.
export function updateVisit(visit) {
  current = visitOver(visit) ? null : visit;
  return visit;
}

export function endVisit() {
  current = null;
}
