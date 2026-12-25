// Family links with chosen words, and the points each contribution earns.
// Needs no running site, and never connects to any other database.
import { readFileSync } from 'node:fs';
import { db, ok, req, P, sound, finish } from './lib/in-memory.mjs';

const { TERMS_VERSION } = await import('../src/lib/terms.js');
const y = new Date().getFullYear();
await db.query(`INSERT INTO users (id,email,password_hash,first_name,birth_year,birth_month,terms_version,custodian_dialects,voice_public) VALUES
  (1,'me@x','g','Mei',$1,6,$2,'[]',true),(2,'b@x','g','Bo',$1,6,$2,'[]',true)`, [y - 40, TERMS_VERSION]);
const L = await import('../src/app/api/family-links/route.js');
const G = await import('../src/app/api/r/[token]/route.js');
const C = await import('../src/app/api/contributions/route.js');
const V = await import('../src/app/api/recordings/vote/route.js');
const RA = await import('../src/app/api/review/answer/route.js');
const RU = await import('../src/app/api/review/answer/[id]/route.js');
const { memberCode } = await import('../src/lib/memberCode.js');
const { MAX_CLIPS, wordCard } = await import('../src/lib/familyLink.js');

const words = JSON.parse(readFileSync(new URL('../public/dictionary.json', import.meta.url))).words;
const of = d => words.filter(w => w.dialect === d && wordCard(w.id, d)).map(w => w.id);
const hk = of('hokkien'), tc = of('teochew');
const make = async (body, user = 1) => { const r = await L.POST(req('POST', { dialect: 'hokkien', ...body }, user)); return { status: r.status, ...await r.json() }; };
const seen = async t => (await (await G.GET(req('GET'), P({ token: t }))).json()).words.map(w => w.id);
const close = () => db.query(`UPDATE family_links SET closed_at = now()`);

const pick = [hk[7], hk[3], hk[5]];
const a = await make({ wordIds: pick });
ok(a.status === 201 && a.words === 3 && a.max_clips === 3 && JSON.stringify(await seen(a.token)) === JSON.stringify(pick), 'a link asks for exactly the chosen words, in order');
const next = await make({ replaces: a.id });
ok(next.status === 201 && JSON.stringify(await seen(next.token)) === JSON.stringify(pick), 'Next person gets the same words');
const twice = await make({ wordIds: [hk[1], hk[1], hk[2]] });
ok(twice.words === 2, 'a repeated word is asked once');
await close();
for (const [what, wordIds] of [['another dialect', [hk[0], tc[0]]], ['an unknown word', ['nope']], ['not text', [{}]], ['an empty list', []], ['too many', hk.slice(0, MAX_CLIPS + 1)], ['not a list', 'x']]) {
  const r = await make({ wordIds });
  ok(r.status === 400, `refused: ${what} (${r.status})`);
}
ok((await db.query(`SELECT count(*)::int n FROM family_links WHERE closed_at IS NULL`)).rows[0].n === 0, 'a refused list makes no link');
const three = await make({ wordCount: 3 });
ok(three.words === 3, 'without words: three picked when asked for three');
const full = await make({});
ok(full.words === MAX_CLIPS, `without either: ${full.words}, as before`);

// Points: what a confirmed contribution earns in all.
const xp = async u => (await db.query(`SELECT xp FROM users WHERE id=$1`, [u])).rows[0].xp || 0;
const earn = async (body, total) => {
  const before = await xp(1);
  const c = await (await C.POST(req('POST', { dialect: 'hokkien', wordId: hk[9], payload: {}, ...body }, 1))).json();
  const sent = await xp(1) - before;
  const v = (await db.query(`SELECT id FROM word_variants WHERE contribution_id=$1`, [c.id])).rows[0];
  if (v) await V.POST(req('POST', { variantId: v.id, value: 1 }, 2));
  const got = await xp(1) - before;
  ok(got === total && sent > 0 && sent < total, `${body.type}: ${sent} when sent, ${got} once confirmed (want ${total}) ${c.error || ''}`);
};
await earn({ type: 'pronunciation_audio', ...sound }, 25);
await earn({ type: 'usage_example', payload: { exampleText: 'Li ho', translation: 'Hello' } }, 15);
await earn({ type: 'correction', payload: { field: 'spelling', proposedValue: 'better' }, reason: 'It means this' }, 15);

// Checking words: Builder points, up to the day's limit.
const LB = await import('../src/app/api/community/leaderboard/route.js');
const board = async (d, user) => (await (await LB.GET(new Request('http://t/?board=builders' + (d ? '&dialect=' + d : ''), user ? { headers: req('GET', undefined, user).headers } : undefined))).json());
const score = async d => (await board(d)).top.find(x => x.userId === memberCode(2))?.score || 0;
const b = await xp(2);
const check = async id => (await RA.POST(req('POST', { entryId: id, answer: 'correct' }, 2))).json();
const undo = r => RU.DELETE(req('DELETE', undefined, 2), P({ id: String(r.id) }));
const r = await check(hk[0]);
ok(r.xpAwarded === 10 && await xp(2) - b === 10 && await score() === 10, 'a check earns 10, on the Builders board too');
await check(tc[0]);
ok(await score('Hokkien') === 10 && await score('Teochew') === 10 && await score('Hakka') === 0, 'each check counts for its own dialect');
await undo(r);
ok(await xp(2) - b === 10 && await score() === 10 && await score('Hokkien') === 0, 'undoing one takes its 10 back');
const rs = [];
for (let i = 20; i < 31; i++) rs.push(await check(hk[i]));
ok(await xp(2) - b === 100 && rs.at(-1).xpAwarded === 0 && rs.at(-1).id > 0, `no more than 100 a day (${await xp(2) - b}); later checks still save`);
await undo(rs.at(-1));
ok(await xp(2) - b === 100, 'undoing one that earned nothing takes nothing');

// Family names: signed-in members only, even for someone who chose "full name".
await db.query(`UPDATE users SET last_name = 'Lim', credit_name_mode = 'full' WHERE id = 1`);
await db.query(`INSERT INTO word_comments (word_id, dialect, user_id, body) VALUES ($1, 'hokkien', 1, 'Nice word')`, [hk[9]]);
const get = async (path, url, user, params) => {
  const m = await import('../src/app/api/' + path + '/route.js');
  const res = await m.GET(new Request('http://t/' + url, user ? { headers: req('GET', undefined, user).headers } : undefined), params);
  return { text: await res.text(), cache: res.headers.get('cache-control') };
};
for (const [what, ...a] of [['recordings', 'contributions/overlay', ''], ['comments', 'comments', '?wordId=' + hk[9]], ['leaderboard', 'community/leaderboard', '?board=builders'], ['member page', 'users/[id]/public', '']]) {
  const [path, url] = a, p = P({ id: memberCode(1) });
  const out = await get(path, url, null, p), member = await get(path, url, 2, p);
  ok(out.text.includes('Mei') && !out.text.includes('Lim') && /public/.test(out.cache), `${what}, signed out: first name only`);
  ok(member.text.includes('Lim') && /no-store/.test(member.cache), `${what}, signed in: full name, never cached for others`);
}
for (const path of ['community/activity', 'community/founders']) ok(!(await get(path, '')).text.includes('Lim'), `${path}: never a family name`);
ok((await db.query(`SELECT 1 FROM word_variants WHERE contributor_name LIKE '%Lim%'`)).rows.length === 0, 'no family name is saved with a recording');

// Member addresses: codes for visitors, and plain numbers tell them nothing.
const { memberIdFromCode } = await import('../src/lib/memberCode.js');
const page = (id, user) => get('users/[id]/public', '', user, P({ id }));
ok(memberIdFromCode(memberCode(1)) === 1 && !['1', 'x', '', 'A'.repeat(22), memberCode(1).slice(0, 21) + (memberCode(1)[21] === 'A' ? 'Q' : 'A')].some(memberIdFromCode), 'a code opens its own member; made-up codes open none');
ok((await page('1')).text === (await page('999999')).text && /signInToSee/.test((await page('1')).text), 'signed out: every number gets the same answer');
ok(JSON.parse((await page('1', 2)).text).code === memberCode(1), 'signed in: a number still works and gives the new address');
ok(!('id' in JSON.parse((await page(memberCode(1))).text)), "signed out: the page doesn't give the number");
for (const [path, url, key] of [['community/leaderboard', '?board=builders', 'userId'], ['community/activity', '', 'userId'], ['community/founders', '', 'userId'], ['comments', '?wordId=' + hk[9], 'authorId'], ['contributions/overlay', '', 'contributor_id']]) {
  const { text } = await get(path, url);
  ok(!new RegExp(`"${key}":\\d`).test(text), `${path}, signed out: no member numbers`);
}
finish();
