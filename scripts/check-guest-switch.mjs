// Fails if someone who isn't signed in can record while GUEST_RECORDING is
// off or missing, or if turning it off breaks family links or delete codes.
//
//   npm install --prefix scripts/local-e2e   (once)
//   node scripts/check-guest-switch.mjs
//
// Needs no running site, and never connects to any other database.
import { readFileSync } from 'node:fs';
import { db, ok, req, P, sound, finish } from './lib/in-memory.mjs';

const G = await import('../src/app/api/record/[id]/route.js');
const D1 = await import('../src/app/api/record/guest/[cid]/route.js');
const DA = await import('../src/app/api/record/guest/route.js');
const F = await import('../src/app/api/r/[token]/clips/route.js');
const ids = JSON.parse(readFileSync('public/dictionary.json', 'utf8')).words.filter(w => w.dialect === 'hokkien' && w.headword?.traditional).slice(0, 6).map(w => w.id);
const count = async () => (await db.query('SELECT count(*)::int n FROM contributions')).rows[0].n;
let ip = 10;
const guest = async (id, body = {}) => { const r = await G.POST(req('POST', { adult: true, voicePublic: true, dialect: 'hokkien', ...sound, ...body }, null, 'http://t/x', `9.9.9.${ip++}`), P({ id })); return { status: r.status, ...(await r.json()) }; };
const set = v => { if (v === undefined) delete process.env.GUEST_RECORDING; else process.env.GUEST_RECORDING = v; };

set('on');
const a = await guest(ids[0]), b = await guest(ids[1]);
ok(a.status === 201 && b.status === 201 && a.deleteToken && await count() === 2, 'on: a guest can record');

for (const v of [undefined, 'off', '', 'true', 'ON', '1']) {
  set(v);
  const r = await guest(ids[2]);
  const r2 = await guest(ids[2], { visitCode: a.deleteToken });
  ok(r.status === 403 && r2.status === 403 && await count() === 2, `${v === undefined ? 'missing' : `"${v}"`}: refused, with or without a delete code, and nothing saved`);
}

set(undefined);
const wrong = await D1.DELETE(req('DELETE', { token: b.deleteToken }), P({ cid: String(a.id) }));
ok(wrong.status >= 400 && await count() === 2, "off: another recording's code deletes nothing");
const one = await D1.DELETE(req('DELETE', { token: a.deleteToken }), P({ cid: String(a.id) }));
ok(one.status === 200 && await count() === 1, 'off: one recording can still be deleted with its code');
const all = await DA.DELETE(req('DELETE', { code: b.deleteToken }));
ok(all.status === 200 && await count() === 0, 'off: a whole visit can still be deleted with its code');

await db.query(`INSERT INTO users (id,email,password_hash,first_name,birth_year,birth_month) VALUES (1,'maker@x','g','Mei',1980,6)`);
const L = await import('../src/app/api/family-links/route.js');
const T = await import('../src/app/api/r/[token]/route.js');
const C = await import('../src/app/api/r/[token]/consent/route.js');
const { token } = await (await L.POST(req('POST', { dialect: 'hokkien' }, 1))).json();
await C.POST(req('POST', { adult: true, voicePublic: true }), P({ token }));
const [w] = (await (await T.GET(req('GET'), P({ token }))).json()).words;
const f = await F.POST(req('POST', { wordId: w.id, voicePublic: true, ...sound }), P({ token }));
ok([200, 201].includes(f.status) && await count() === 1, `off: a family link still records without signing in: ${f.status}`);
finish();
