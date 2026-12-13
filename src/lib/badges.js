import { getLevel } from "@/data/xpSystem";

// Pure badge computation, shared by the public member page and (later) the
// owner's own profile page — same rules everywhere.
// `art` is an enamel-pin illustration in /public/images; badges without one
// render the emoji `icon` in a CSS medallion styled to match (see Badge.js).
export const BADGE_DEFS = [
  { id: 'custodian', icon: '🏮', label: 'Custodian', art: '/images/badge-custodian.webp', test: (c, ctx) => !!ctx.isCustodian },
  { id: 'sinseh', icon: '🧑‍🏫', label: 'Sin Seh', art: '/images/badge-elder.webp', test: (c, ctx) => ctx.role === 'mentor' || ctx.role === 'both' },
  { id: 'first_word', icon: '📝', label: 'First Word', test: c => (c.new_word || 0) >= 1 },
  { id: 'archivist', icon: '📚', label: 'Archivist', art: '/images/badge-ten-words.webp', test: c => totalAccepted(c) >= 10 },
  { id: 'first_voice', icon: '🎙️', label: 'First Voice', art: '/images/badge-first-voice.webp', test: c => (c.pronunciation_audio || 0) >= 1 },
  { id: 'chorus', icon: '🎶', label: 'Chorus', art: '/images/badge-top-voice.webp', test: c => (c.pronunciation_audio || 0) >= 5 },
  { id: 'flame_7', icon: '🔥', label: '7-Day Flame', art: '/images/badge-streak.webp', test: (c, ctx) => (ctx.streak || 0) >= 7 },
  { id: 'flame_30', icon: '🔥', label: '30-Day Flame', art: '/images/badge-streak.webp', test: (c, ctx) => (ctx.streak || 0) >= 30 },
  { id: 'apprentice', icon: '🎓', label: 'Apprentice', test: (c, ctx) => getLevel(ctx.xp || 0).name !== 'Beginner' && getLevel(ctx.xp || 0).minXP >= 300 },
  { id: 'fluent', icon: '🌟', label: 'Fluent', test: (c, ctx) => getLevel(ctx.xp || 0).minXP >= 1500 },
];

function totalAccepted(contributions) {
  return Object.values(contributions || {}).reduce((sum, n) => sum + n, 0);
}

// contributions: {type: count} of ACCEPTED contributions (from
// /api/users/[id]/public). ctx: {xp, streak, isCustodian, role}.
export function computeBadges(contributions, ctx = {}) {
  return BADGE_DEFS.filter(b => b.test(contributions || {}, ctx));
}
