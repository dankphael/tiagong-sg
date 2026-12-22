// Fails if someone who isn't a known adult (18+) can have a recording made
// public from /check, Contribute or a word page, name themselves or a place on a family link, or make
// themselves an adult by sending an age. Also checks that recordings kept
// private for that reason can't become public later: /check promises it.
//
//   npm install --prefix scripts/local-e2e   (once)
//   node scripts/check-age-rule.mjs
//
// Calls the real API code against a throwaway in-memory database. Needs no
// running site, and never connects to any other database.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = new URL('../', import.meta.url);
process.chdir(fileURLToPath(ROOT));
delete process.env.DATABASE_URL;
process.env.JWT_SECRET = 'test-only';
process.env.NODE_ENV = 'production';

// Load the app's files the way Next does ("@/", no extensions, JSON), with
// lib/db swapped for the in-memory database.
const DB = `
  const wrap = r => ({ rows: r.rows, rowCount: r.affectedRows ?? r.rows.length });
  export const query = async (t, p) => wrap(await globalThis.testDb.query(t, p));
  export const withTransaction = fn => globalThis.testDb.transaction(tx => fn({ query: async (t, p) => wrap(await tx.query(t, p)) }));`;
const SRC = new URL('src/', ROOT).href;
const file = base => [base, `${base}.js`, `${base}/index.js`].find(f => /\.\w+$/.test(f) && existsSync(new URL(f)));
registerHooks({
  resolve(spec, ctx, next) {
    if (spec === '@/lib/db') return { url: 'test:db', shortCircuit: true };
    const ours = spec.startsWith('@/') ? new URL(spec.slice(2), SRC).href
      : spec.startsWith('.') && ctx.parentURL?.startsWith(SRC) ? new URL(spec, ctx.parentURL).href : null;
    const url = ours && file(ours);
    return url ? { url, shortCircuit: true } : next(spec, ctx);
  },
  load(url, ctx, next) {
    if (url === 'test:db') return { format: 'module', source: DB, shortCircuit: true };
    if (url.endsWith('.json') && url.startsWith(ROOT.href) && !url.includes('/node_modules/')) {
      return { format: 'module', source: `export default ${readFileSync(new URL(url), 'utf8')};`, shortCircuit: true };
    }
    if (url.startsWith(SRC)) return { format: 'module', source: readFileSync(new URL(url), 'utf8'), shortCircuit: true };
    return next(url, ctx);
  },
});

const jwt = createRequire(import.meta.url)('jsonwebtoken');
const { PGlite } = await import(pathToFileURL(createRequire(new URL('scripts/local-e2e/package.json', ROOT)).resolve('@electric-sql/pglite')).href);
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const db = globalThis.testDb = new PGlite();
await db.exec(readFileSync('db/schema.sql', 'utf8'));
const req = (method, body, user, url = 'http://t/x', ip = '1.1.1.1') => new Request(url, {
  method, headers: { 'Content-Type': 'application/json', 'x-forwarded-for': ip, ...(user ? { Authorization: `Bearer ${jwt.sign({ userId: user }, 'test-only')}` } : {}) },
  body: body ? JSON.stringify(body) : undefined,
});
const P = o => ({ params: Promise.resolve(o) });
const y = new Date().getFullYear();
await db.query(`INSERT INTO users (id,email,password_hash,first_name,birth_year,birth_month,age,voice_public,credit_name_mode) VALUES
 (1,'new@x','g','Mei',$1,6,NULL,true,'full'),(2,'teen@x','g','Kai',$2,6,30,true,'full'),(3,'old@x','g','Ann',NULL,NULL,30,true,'full'),(4,'none@x','g','Bo',NULL,NULL,NULL,true,'full'),(5,'no@x','g','Di',$1,6,NULL,false,'full')`, [y - 40, y - 15]);
const Q = await import(`../src/app/api/review/queue/route.js`);
const A = await import(`../src/app/api/review/answer/route.js`);
const L = await import(`../src/app/api/family-links/route.js`);
const G = await import(`../src/app/api/r/[token]/route.js`);
const { TERMS_VERSION } = await import(`../src/lib/terms.js`);
await db.query(`UPDATE users SET guidelines_accepted_at = now(), terms_version = $1`, [TERMS_VERSION]);
for (const [id, name, adult, status] of [[1,'new adult (birth date only)',true,'published'],[2,'teen whose old age field says 30',false,'review_only'],[3,'older member (typed age only)',false,'review_only'],[4,'nothing saved',false,'review_only'],[5,'new adult who said No',true,'review_only']]) {
  const q = await (await Q.GET(req('GET', null, id, 'http://t/x?dialect=hokkien'))).json();
  ok(q.adult === adult, `${name}: adult ${q.adult}`);
  const w = q.words[0];
  const a = await A.POST(req('POST', { entryId: w.id, answer: 'correct', audioData: Buffer.alloc(8000, 1).toString('base64'), audioMimeType: 'audio/webm', durationMs: 2000 }, id));
  const st = (await db.query(`SELECT status FROM contributions WHERE user_id=$1 AND type='pronunciation_audio' ORDER BY id DESC LIMIT 1`, [id])).rows[0]?.status;
  ok(a.status < 300 && st === status, `${name}: recording ${st} (${a.status}) ${a.status > 299 ? await a.text() : ''}`);
  for (const [b, want] of [[{ place: 'Bedok AAC' }, 'Recorded at Bedok AAC'], [{ creditMaker: true }, 'family']]) {
    const r = await L.POST(req('POST', { dialect: 'hokkien', ...b }, id)); const d = await r.json();
    const g = await (await G.GET(req('GET'), P({ token: d.token || String(d.url).split('/r/')[1] }))).json();
    const neutral = g.credit === 'A tiagongSG family';
    ok(adult ? !neutral && g.credit.includes(want) : neutral && g.place === null, `${name}: ${Object.keys(b)[0]} -> ${g.credit} | place ${g.place}`);
  }
}
// The same rule for Contribute, word pages and a new word's own recording.
await db.exec(`INSERT INTO users (id,email,password_hash,custodian_dialects) VALUES (8,'c@x','g','["hokkien"]')`);
const C = await import(`../src/app/api/contributions/route.js`);
const RV = await import(`../src/app/api/contributions/[id]/review/route.js`);
const AUD = await import(`../src/app/api/audio/[id]/route.js`);
const sound = { audioData: Buffer.alloc(8000, 1).toString('base64'), audioMimeType: 'audio/webm', durationMs: 2000 };
const heard = async cid => {
  const c = (await db.query('SELECT payload FROM contributions WHERE id=$1', [cid])).rows[0];
  const clip = P({ id: String(c.payload.audioClipId) });
  return [(await AUD.GET(req('GET'), clip)).status, (await AUD.GET(req('GET', null, 8), clip)).status].join('/');
};
for (const [id, name, isPublic] of [[1,'new adult',true],[2,'teen',false],[3,'typed age only',false],[4,'nothing saved',false],[5,'adult who said No',false]]) {
  const r = await C.POST(req('POST', { type: 'pronunciation_audio', wordId: 'w1', dialect: 'hokkien', payload: {}, ...sound }, id)); const d = await r.json();
  const n = (await db.query('SELECT count(*)::int n FROM word_variants WHERE contribution_id=$1', [d.id])).rows[0].n;
  const h = await heard(d.id);
  ok(r.status === 201 && d.status === (isPublic ? 'published' : 'review_only') && n === (isPublic ? 1 : 0) && h === (isPublic ? '200/200' : '401/200') && d.xpAwarded > 0, `Contribute, ${name}: ${d.status}, public rows ${n}, audio signed out/checker ${h}, xp ${d.xpAwarded}`);
  const w = await (await C.POST(req('POST', { type: 'new_word', dialect: 'hokkien', payload: { romanized: `sin${id}`, audioPrivate: false }, ...sound }, id))).json();
  const ac = await RV.PATCH(req('PATCH', { action: 'accept' }, 8), P({ id: String(w.id) }));
  const v = (await db.query(`SELECT variant_type, payload FROM word_variants WHERE contribution_id=$1 OR (payload->>'audioClipId')::int = $2`, [w.id, w.payload.audioClipId])).rows;
  const nw = await heard(w.id);
  ok(ac.status === 200 && v.some(x => x.variant_type === 'new_word') && v.some(x => x.variant_type === 'pronunciation') === isPublic && (isPublic || !JSON.stringify(v).includes('audio')) && nw === (isPublic ? '200/200' : '401/200'), `new word approved, ${name}: ${v.map(x => x.variant_type).join('+')}, audio ${nw}`);
}
// promise: a non-adult's recording never becomes public later
const V = await import(`../src/app/api/contributions/[id]/review/route.js`);
const AU = await import(`../src/app/api/audio/[id]/route.js`);
for (const id of [2, 3, 4]) {
  await db.query('UPDATE users SET birth_year=$1, birth_month=6, age=40, voice_public=true WHERE id=$2', [y - 40, id]);
  const c = (await db.query(`SELECT id, status, payload FROM contributions WHERE user_id=$1 AND type='pronunciation_audio' ORDER BY id LIMIT 1`, [id])).rows[0];
  const r = await V.PATCH(req('PATCH', { action: 'accept' }, 8), P({ id: String(c.id) }));
  const st = (await db.query('SELECT status FROM contributions WHERE id=$1', [c.id])).rows[0].status;
  const n = (await db.query('SELECT count(*)::int n FROM word_variants WHERE contribution_id=$1', [c.id])).rows[0].n;
  const clip = P({ id: String(c.payload.audioClipId) });
  const out = (await AU.GET(req('GET'), clip)).status, other = (await AU.GET(req('GET', null, 1), clip)).status, cus = (await AU.GET(req('GET', null, 8), clip)).status;
  ok(r.status === 409 && st === 'review_only' && n === 0 && out === 401 && other === 403 && cus === 200, `promise, user ${id}: now adult, checker accept ${r.status}, ${st}, public rows ${n}, audio signed out ${out} / member ${other} / checker ${cus}`);
}
// An age sent to the profile is ignored, so it can't make anyone an adult.
const PR = await import(`../src/app/api/users/profile/route.js`);
await db.exec(`INSERT INTO users (id,email,password_hash,voice_public) VALUES (9,'typed@x','g',true)`);
const saved = await PR.PATCH(req('PATCH', { firstName: 'Lee', age: 30, occupation: 'Student', bio: 'Hi', heritageStory: 'Story' }, 9));
const u = (await db.query('SELECT first_name, age, occupation, bio, heritage_story, role FROM users WHERE id = 9')).rows[0];
ok(saved.status === 200 && u.age === null && u.first_name === 'Lee' && u.occupation === 'Student' && u.bio === 'Hi' && u.heritage_story === 'Story' && u.role === 'mentee', `typing age 30 in the profile: ${saved.status} ${JSON.stringify(u)}`);
ok((await (await Q.GET(req('GET', null, 9, 'http://t/x?dialect=hokkien'))).json()).adult === false, 'typing age 30 in the profile: still not an adult');
// Signing up: Google's reply is faked here, nothing leaves this machine.
process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID = 'test-client';
const realFetch = globalThis.fetch;
globalThis.fetch = async () => Response.json({ aud: 'test-client', email: 'signup@x', email_verified: 'true', name: 'Siew Ling Tan', given_name: 'Siew Ling', family_name: 'Tan' });
await db.exec(`SELECT setval('users_id_seq', 100)`);
const SU = await import(`../src/app/api/auth/google/route.js`);
const up = await SU.POST(req('POST', { credential: 'x', birth: { birthYear: y - 15, birthMonth: 6 }, profileData: { username: 'siewling', age: 30, occupation: 'Student', bio: 'Hi', huayKuan: 'Ann Kway' } }));
globalThis.fetch = realFetch;
const n = (await db.query(`SELECT username, first_name, last_name, age, occupation, bio, huay_kuan, verified, birth_year, birth_month FROM users WHERE email = 'signup@x'`)).rows[0];
ok(up.status === 201 && n?.age === null && n.birth_year === y - 15 && n.birth_month === 6 && n.username === 'siewling' && n.first_name === 'Siew Ling' && n.last_name === 'Tan' && n.occupation === 'Student' && n.bio === 'Hi' && n.huay_kuan === 'Ann Kway' && n.verified === false, `signing up aged 15 while sending age 30: ${up.status} ${JSON.stringify(n)}`);
console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
