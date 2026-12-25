// Fails if a link maker's name or member id shows publicly on a family
// recording with the neutral credit, if anything but the saved credit shows,
// or if a recording from a speaker who said No is public anywhere.
// Walks the real API of a site on this machine: make link → consent →
// record (public at once on Yes) → read every public feed signed out,
// including what a sprint word's page shows.
//
//   . scripts/local-e2e/env.sh && node scripts/check-family-credit.mjs
//
// Needs the local setup in scripts/local-e2e (its seeded people) running.
import { createRequire } from 'node:module';
const jwt = createRequire(import.meta.url)('jsonwebtoken');
const { default: pg } = await import('pg');
const { memberIdFromCode } = await import('../src/lib/memberCode.js');
const { sprintRecordings } = await import('../src/lib/sprintRecordings.js');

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
async function clip(options, nickname, { yes = true, phoneSays = yes } = {}) {
  const link = await call('POST', '/api/family-links', { as: maker, body: { dialect: 'teochew', ...options } });
  made.links.push(link.id);
  const page = await call('GET', `/api/r/${link.token}`);
  ok(!JSON.stringify(page).includes(fullName) || options.creditMaker, 'speaker page does not name the maker');
  await call('POST', `/api/r/${link.token}/consent`, { body: { adult: true, voicePublic: yes } });
  await call('POST', `/api/r/${link.token}/clips`, { body: { wordId: page.words[0].id, nickname, voicePublic: phoneSays, audioData, audioMimeType: 'audio/webm', durationMs: 1500 } });
  const { rows } = await db.query('SELECT id, word_id, status, payload FROM contributions WHERE family_link_id = $1', [link.id]);
  made.clips.push(rows[0].id);
  const v = (await db.query('SELECT id, word_id FROM word_variants WHERE contribution_id = $1', [rows[0].id])).rows[0];
  await call('DELETE', `/api/family-links/${link.id}`, { as: maker });
  return { ...v, contribution: rows[0] };
}
async function seen(v) {
  const overlay = await call('GET', `/api/contributions/overlay?t=${Date.now()}`);
  const chip = overlay.variants[v.word_id].find(x => x.id === v.id);
  const item = (await call('GET', `/api/community/activity?t=${Date.now()}`)).find(x => x.wordId === v.word_id && x.kind === 'pronunciation');
  // What /record/<dialect>/<sprint word> lists.
  const sprint = v.word_id.startsWith('sprint:') ? sprintRecordings(overlay, v.word_id, 'teochew') : null;
  const founders = (await call('GET', `/api/community/founders?t=${Date.now()}`)).founders;
  return { overlay, chip, item, founders, sprint };
}
async function expectCredit(what, v, credit) {
  const { overlay, chip, item, sprint } = await seen(v);
  ok(sprint, `${what}: the link asked for a sprint word (${v.word_id})`);
  const row = sprint?.find(x => x.id === v.id);
  ok(row?.contributor_name === credit && row.contributor_id === null, `${what}: sprint page shows "${row?.contributor_name}", member id ${row?.contributor_id}`);
  if (!credit.includes(fullName)) ok(!JSON.stringify(sprint).includes(maker.last_name), `${what}: maker's name is nowhere in the sprint page's data`);
  ok(!sprintRecordings(overlay, v.word_id, 'hokkien').some(x => x.id === v.id), `${what}: not on the same word's page in another dialect`);
  ok(chip.contributor_name === credit && chip.contributor_id === null, `${what}: word shows "${chip.contributor_name}", member id ${chip.contributor_id}`);
  ok(item.name === credit && item.userId === null, `${what}: activity shows "${item.name}", member id ${item.userId}`);
  if (!credit.includes(fullName)) ok(!JSON.stringify([chip, item]).includes(maker.last_name), `${what}: maker's name is nowhere in either`);
}
const audioStatus = async c => (await fetch(`${SITE}/api/audio/${c.contribution.payload.audioClipId}`)).status;
// A clip that must never be public, before and after a checker approves it.
async function expectPrivate(what, c) {
  const { word_id: word, payload } = c.contribution;
  for (const when of ['sent', 'approved by a checker']) {
    if (when !== 'sent') await call('PATCH', `/api/contributions/${c.contribution.id}/review`, { as: checker, body: { action: 'accept' } });
    const overlay = await call('GET', `/api/contributions/overlay?t=${Date.now()}`);
    const activity = await call('GET', `/api/community/activity?t=${Date.now()}`);
    const shown = (overlay.variants[word] || []).some(x => x.payload?.audioClipId === payload.audioClipId) || activity.some(x => x.wordId === word && x.kind === 'pronunciation')
      || sprintRecordings(overlay, word, 'teochew').some(x => x.payload.audioClipId === payload.audioClipId);
    ok(!shown && [401, 403].includes(await audioStatus(c)), `${what}, ${when}: not in any feed, audio refused`);
  }
}
const isFounder = f => f.some(x => memberIdFromCode(x.userId) === maker.id || x.name === fullName);

try {
  await mode('full');
  const already = isFounder((await call('GET', '/api/community/founders')).founders);
  const neutral = await clip({});
  ok(neutral.contribution.status === 'published' && await audioStatus(neutral) === 200, 'speaker said Yes: public at once, audio plays');
  await expectCredit('neutral credit', neutral, 'A tiagongSG family');
  if (!already) ok(!isFounder((await seen(neutral)).founders), 'neutral credit: maker is not a Founding Contributor');
  await expectCredit('place credit', await clip({ place: 'Bedok AAC' }), 'Recorded at Bedok AAC');
  await expectCredit('nickname', await clip({}, 'Ah Huat'), 'Ah Huat (A tiagongSG family)');
  const named = await clip({ creditMaker: true });
  await expectCredit("maker's family credit", named, `${maker.first_name}'s family`); // never the family name
  ok(isFounder((await seen(named)).founders), "maker's family credit: counts for Founding Contributors");
  await mode('alias');
  await expectCredit('maker uses a nickname', await clip({ creditMaker: true }), "Kopi Kaki's family");
  await mode('none');
  await expectCredit('maker shows no name', await clip({ creditMaker: true }), 'A tiagongSG family');
  await mode('full');
  await expectPrivate('speaker said No', await clip({ creditMaker: true }, 'Ah Huat', { yes: false }));
  await expectPrivate('this phone said No, another said Yes', await clip({}, null, { phoneSays: false }));
} finally {
  await db.query('DELETE FROM word_variants WHERE contribution_id = ANY($1::int[])', [made.clips]);
  await db.query('DELETE FROM contributions WHERE id = ANY($1::int[])', [made.clips]);
  await db.query('DELETE FROM family_links WHERE id = ANY($1::int[])', [made.links]);
  await db.query("UPDATE users SET credit_name_mode = 'full', credit_alias = NULL, age = $2 WHERE id = $1", [maker.id, maker.age]);
  await db.end();
}
console.log(failed ? `\n${failed} FAILED` : '\nall passed');
process.exit(failed ? 1 : 0);
