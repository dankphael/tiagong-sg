// A guest's recording visit on /record: they agree once, then record word
// after word with one delete code. Kept in sessionStorage, so it ends when
// the tab closes. Browsers can bring a closed tab back, and a shared phone
// can be left open, so it also ends after 30 minutes without a recording.
// { voicePublic, nickname, code, sent: [contribution ids], at }
const KEY = 'tg_guest_visit';
const IDLE_MS = 30 * 60 * 1000;

export const visitOver = v => !(Date.now() - v.at < IDLE_MS);

export function readVisit() {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (!v || typeof v.voicePublic !== 'boolean' || visitOver(v)) return null;
    return v;
  } catch {
    return null;
  }
}

// Saves the visit and returns it. With storage blocked, the page still
// works; the next word just asks again.
export function saveVisit(visit) {
  const v = { ...visit, at: Date.now() };
  try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch {}
  return v;
}

export function endVisit() {
  try { sessionStorage.removeItem(KEY); } catch {}
}
