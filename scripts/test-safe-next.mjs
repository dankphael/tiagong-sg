// Sign-in's ?next= only ever leads to this site (src/lib/safeNext.js).
// Run: node scripts/test-safe-next.mjs
import assert from "node:assert/strict";
import { safeNext } from "../src/lib/safeNext.js";

for (const bad of [
  null, "", undefined, ["/a"], "about", "https://evil.com", "javascript:alert(1)",
  "//evil.com", "///evil.com", "/\\evil.com", "\\\\evil.com", "/\t/evil.com", "/\n/evil.com", " //evil.com",
  "/.//evil.com", "/x/..//evil.com", "/./\\evil.com", "/%2e//evil.com", "/x/%2e%2e//evil.com", "/..//evil.com",
]) assert.equal(safeNext(bad), null, `should refuse ${JSON.stringify(bad)}`);

for (const ok of [
  "/", "/record/hokkien/grandfather-paternal", "/profile#family-link", "/contribute?mode=record",
  "/dictionary?word=n_12&add=pronunciation_audio", "/dictionary?q=%E6%B0%B4", "/about?u=//evil.com",
]) assert.equal(safeNext(ok), ok);

// Whatever comes back, following it (even twice) stays here.
for (const raw of ["/a//b", "/a/../b", "/%2F/evil.com", "/%5Cevil.com", "/.%2F/evil.com"]) {
  const got = safeNext(raw);
  if (got) assert.equal(new URL(got, "https://tiagongsg.com").origin, "https://tiagongsg.com", raw);
}
console.log("Return address after sign-in: all cases passed");
