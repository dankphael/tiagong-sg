// Can people record a word without signing in? Off unless the environment
// variable GUEST_RECORDING is exactly "on" (Vercel → Settings → Environment
// Variables, then redeploy: next.config.mjs fixes the value at build time, so
// the pages and the API can never disagree). Nobody can turn it on from a phone.
// Family links (/r) don't use this. Deleting with a delete code always works.
// Turned on and then off again, there will be guest recordings already here:
// put their part of /privacy back first.
export function guestRecordingOn() {
  return process.env.GUEST_RECORDING === 'on';
}
