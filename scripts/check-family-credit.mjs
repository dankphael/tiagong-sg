// Fails if a link maker's name or member id shows publicly on a family
// recording with the neutral credit, or anything but the saved credit shows.
// Walks the real API of a site on this machine: make link → consent →
// record → approve → read every public feed signed out.
//
//   . scripts/local-e2e/env.sh && node scripts/check-family-credit.mjs
//
// Needs the local setup in scripts/local-e2e (its seeded people) running.
import { createRequire } from 'node:module';
const jwt = createRequire(import.meta.url)('jsonwebtoken');
const { default: pg } = await import('pg');

const SITE = process.env.SITE || 'http://localhost:3124';
const local = u => ['localhost', '127.0.0.1'].includes(new URL(u).hostname);
if (!local(SITE) || !process.env.DATABASE_URL || !local(process.env.DATABASE_URL)) {
  console.error('Refusing to run: the site and database must be on this machine.'); process.exit(2);
}
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const person = async email => (await db.query('SELECT id, email, first_name, last_name, age FROM users WHERE email = $1', [email])).rows[0];
const maker = await person('member@local.test'), checker = await person('admin@local.test');
if (!maker || !checker) { console.error('Run scripts/local-e2e/setup.sh first.'); process.exit(2); }
const fullName = `${maker.first_name} ${maker.last_name}`;

let failed = 0;
const ok = (c, m) => { console.log(`${c ? 'ok   ' : 'FAIL '} ${m}`); if (!c) failed++; };
async function call(method, path, { as, body } = {}) {
  const res = await fetch(SITE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(as ? { Authorization: `Bearer ${jwt.sign({ userId: as.id, email: as.email }, process.env.JWT_SECRET)}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${JSON.stringify(data)}`);
  return data;
}
const audioData = Buffer.from('test tone'.repeat(40)).toString('base64');
const mode = m => db.query('UPDATE users SET credit_name_mode = $2, credit_alias = $3, age = 30 WHERE id = $1', [maker.id, m, m === 'alias' ? 'Kopi Kaki' : null]);

const made = { links: [], clips: [] };
async function approvedClip(options, nickname) {
  const link = await call('POST', '/api/family-links', { as: maker, body: { dialect: 'teochew', ...options } });
  made.links.push(link.id);
  const page = await call('GET', `/api/r/${link.token}`);
  ok(!JSON.stringify(page).includes(fullName) || options.creditMaker, 'speaker page does not name the maker');
  await call('POST', `/api/r/${link.token}/consent`, { body: { adult: true, voicePublic: true } });
  await call('POST', `/api/r/${link.token}/clips`, { body: { wordId: page.words[0].id, nickname, audioData, audioMimeType: 'audio/webm', durationMs: 1500 } });
  const { rows } = await db.query('SELECT id FROM contributions WHERE family_link_id = $1', [link.id]);
  made.clips.push(rows[0].id);
  await call('PATCH', `/api/contributions/${rows[0].id}/review`, { as: checker, body: { action: 'accept' } });
  const v = (await db.query('SELECT id, word_id FROM word_variants WHERE contribution_id = $1', [rows[0].id])).rows[0];
  await call('DELETE', `/api/family-links/${link.id}`, { as: maker });
  return v;
}
async function seen(v) {
  const overlay = await call('GET', `/api/contributions/overlay?t=${Date.now()}`);
  const chip = overlay.variants[v.word_id].find(x => x.id === v.id);
  const item = (await call('GET', `/api/community/activity?t=${Date.now()}`)).find(x => x.wordId === v.word_id && x.kind === 'pronunciation');
  const founders = (await call('GET', `/api/community/founders?t=${Date.now()}`)).founders;
  return { chip, item, founders };
}
async function expectCredit(what, v, credit) {
  const { chip, item } = await seen(v);
  ok(chip.contributor_name === credit && chip.contributor_id === null, `${what}: word shows "${chip.contributor_name}", member id ${chip.contributor_id}`);
  ok(item.name === credit && item.userId === null, `${what}: activity shows "${item.name}", member id ${item.userId}`);
  if (!credit.includes(fullName)) ok(!JSON.stringify([chip, item]).includes(maker.last_name), `${what}: maker's name is nowhere in either`);
}
const isFounder = f => f.some(x => x.userId === maker.id || x.name === fullName);

try {
  await mode('full');
  const already = isFounder((await call('GET', '/api/community/founders')).founders);
  const neutral = await approvedClip({});
  await expectCredit('neutral credit', neutral, 'A tiagongSG family');
  if (!already) ok(!isFounder((await seen(neutral)).founders), 'neutral credit: maker is not a Founding Contributor');
  await expectCredit('place credit', await approvedClip({ place: 'Bedok AAC' }), 'Recorded at Bedok AAC');
  await expectCredit('nickname', await approvedClip({}, 'Ah Huat'), 'Ah Huat (A tiagongSG family)');
  const named = await approvedClip({ creditMaker: true });
  await expectCredit("maker's family credit", named, `${fullName}'s family`);
  ok(isFounder((await seen(named)).founders), "maker's family credit: counts for Founding Contributors");
  await mode('alias');
  await expectCredit('maker uses a nickname', await approvedClip({ creditMaker: true }), "Kopi Kaki's family");
  await mode('none');
  await expectCredit('maker shows no name', await approvedClip({ creditMaker: true }), 'A tiagongSG family');
} finally {
  await db.query('DELETE FROM word_variants WHERE contribution_id = ANY($1::int[])', [made.clips]);
  await db.query('DELETE FROM contributions WHERE id = ANY($1::int[])', [made.clips]);
  await db.query('DELETE FROM family_links WHERE id = ANY($1::int[])', [made.links]);
  await db.query("UPDATE users SET credit_name_mode = 'full', credit_alias = NULL, age = $2 WHERE id = $1", [maker.id, maker.age]);
  await db.end();
}
console.log(failed ? `\n${failed} FAILED` : '\nall passed');
process.exit(failed ? 1 : 0);
