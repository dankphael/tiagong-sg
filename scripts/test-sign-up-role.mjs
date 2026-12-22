// Which role each sign-up answer saves (src/lib/signUpCopy.js).
// Run: node scripts/test-sign-up-role.mjs
import assert from "node:assert/strict";
import { roleFor } from "../src/lib/signUpCopy.js";

for (const [speaks, teach, role] of [
  ["speak", true, "mentor"], ["speak", false, "none"],
  ["both", true, "both"], ["both", false, "mentee"],
  ["learn", false, "mentee"], ["learn", true, "mentee"],
]) assert.equal(roleFor(speaks, teach), role, `${speaks}, teach ${teach}`);
console.log("Sign-up roles: all cases passed");
