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

const b = await xp(2);
const r = await (await RA.POST(req('POST', { entryId: hk[0], answer: 'correct' }, 2))).json();
ok(await xp(2) - b === 10, `checking a word: ${await xp(2) - b}`);
// One paid before the change, undone after it, gives back what it paid.
await db.query(`UPDATE xp_events SET amount = 5 WHERE source = $1`, [`review:${r.id}`]);
await db.query(`UPDATE users SET xp = xp - 5 WHERE id = 2`);
await RU.DELETE(req('DELETE', undefined, 2), P({ id: String(r.id) }));
ok(await xp(2) === b, 'undoing an older check takes back only what it paid');
finish();
