import { ageFromBirth, ADULT_AGE } from '@/lib/age';

// Who may hear a member's own recordings (owner's rules, via the GM,
// 2026-12-23), wherever they record: Contribute, a word page or /check.
// Public only if the age screen says they're 18 or over and they haven't
// said No to "Can everyone hear your voice?". Everyone else's recordings
// are saved 'review_only': only the people checking words hear them, and
// they never become public later (the screens promise that).
// `m` is a users row with VOICE_COLUMNS.
export const VOICE_COLUMNS = 'birth_year, birth_month, voice_public';

export function isAdult(m) {
  return !!m && (ageFromBirth(m.birth_year, m.birth_month) ?? 0) >= ADULT_AGE;
}

// null when public, else why not: 'age' or 'said_no'. Sent to the member's
// own screens so they say the right thing before anyone records.
export function voicePrivateBecause(m) {
  if (!isAdult(m)) return 'age';
  return m.voice_public === false ? 'said_no' : null;
}
