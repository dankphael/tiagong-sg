import { createCipheriv, createDecipheriv, hkdfSync } from 'node:crypto';

// Server only. Member pages live at /member/<code>, not /member/12, so
// nobody can count through the members. The code is the member's number,
// encrypted with a key made from JWT_SECRET: nothing is stored, and a made-up
// code never opens a page. Changing JWT_SECRET changes every address.
let cached = null;
function key() {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;
  if (cached?.secret !== secret) {
    cached = { secret, key: Buffer.from(hkdfSync('sha256', secret, '', 'member-address', 16)) };
  }
  return cached.key;
}

// One 16-byte block: 8 zero bytes (checked when reading), then the number.
export function memberCode(id) {
  const k = key(), n = Number(id);
  if (!k || !Number.isSafeInteger(n) || n <= 0) return null;
  const block = Buffer.alloc(16);
  block.writeBigUInt64BE(BigInt(n), 8);
  const c = createCipheriv('aes-128-ecb', k, null).setAutoPadding(false);
  return Buffer.concat([c.update(block), c.final()]).toString('base64url');
}

// The member's number, or null if it isn't one of our codes.
export function memberIdFromCode(code) {
  const k = key();
  if (!k || !/^[\w-]{22}$/.test(String(code))) return null;
  const d = createDecipheriv('aes-128-ecb', k, null).setAutoPadding(false);
  const block = Buffer.concat([d.update(Buffer.from(code, 'base64url')), d.final()]);
  return block.readBigUInt64BE(0) === 0n ? Number(block.readBigUInt64BE(8)) : null;
}

// What a public list sends for a member: their number to signed-in members
// (needed for blocking and "is this mine?"), only the code to everyone else.
export const memberRef = (id, signedIn) => (id == null ? null : signedIn ? id : memberCode(id));
