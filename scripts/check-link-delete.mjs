// Fails if a family-link speaker can't delete their own recording for good,
// or if anyone else holding the link can.
//
//   npm install --prefix scripts/local-e2e   (once)
//   node scripts/check-link-delete.mjs
//
// Needs no running site, and never connects to any other database.
import { db, ok, req, P, sound, finish } from './lib/in-memory.mjs';

const y = new Date().getFullYear();
const { CONTRIB_XP } = await import('../src/data/contribRules.js');
await db.query(`INSERT INTO users (id,email,password_hash,first_name,birth_year,birth_month) VALUES (1,'maker@x','g','Mei',$1,6),(2,'other@x','g','Oth',$1,6)`, [y - 40]);
const L = await import('../src/app/api/family-links/route.js');
const G = await import('../src/app/api/r/[token]/route.js');
const C = await import('../src/app/api/r/[token]/consent/route.js');
const K = await import('../src/app/api/r/[token]/clips/route.js');
const D = await import('../src/app/api/r/[token]/clips/[cid]/route.js');
const M = await import('../src/app/api/contributions/[id]/route.js');
const A = await import('../src/app/api/audio/[id]/route.js');
const V = await import('../src/app/api/recordings/vote/route.js');

const left = async cid => (await db.query(`SELECT (SELECT count(*) FROM contributions WHERE id=$1)::int + (SELECT count(*) FROM audio_clips WHERE contribution_id=$1)::int + (SELECT count(*) FROM word_variants WHERE contribution_id=$1)::int n`, [cid])).rows[0].n;
const xp = async () => (await db.query('SELECT COALESCE(xp,0) xp FROM users WHERE id=1')).rows[0].xp;
async function link(yes) {
  const { token } = await (await L.POST(req('POST', { dialect: 'hokkien' }, 1))).json();
  await C.POST(req('POST', { adult: true, voicePublic: yes }), P({ token }));
  return token;
}
const words = async token => (await (await G.GET(req('GET'), P({ token }))).json()).words.map(w => w.id);
async function send(token, yes, wordId) {
  await db.exec(`UPDATE contributions SET created_at = created_at - interval '1 minute'`); // past the 3-second gap
  return (await K.POST(req('POST', { wordId, voicePublic: yes, ...sound }), P({ token }))).json();
}
const del = async (token, cid, deleteToken) => (await D.DELETE(req('DELETE', { deleteToken }), P({ token, cid: String(cid) }))).status;

for (const yes of [true, false]) {
  const say = yes ? 'said Yes' : 'said No';
  const token = await link(yes), other = await link(yes);
  const [w1, w2] = await words(token);
  const a = await send(token, yes, w1), b = await send(token, yes, w2);
  const row = (await db.query('SELECT payload FROM contributions WHERE id=$1', [a.id])).rows[0].payload;
  const pub = (await db.query('SELECT payload FROM word_variants WHERE contribution_id=$1', [a.id])).rows[0]?.payload;
  ok(a.deleteToken?.length === 22 && !JSON.stringify(row).includes(a.deleteToken) && !JSON.stringify(pub || {}).includes('deleteHash'), `${say}: the secret is stored only as a hash, and not in the public row`);
  const tries = [await del(token, a.id), await del(token, a.id, token), await del(token, a.id, b.deleteToken), await del(token, a.id, row.deleteHash), await del(other, a.id, a.deleteToken), await del(token, 'x1', a.deleteToken)];
  ok(tries.every(s => s === 404) && await left(a.id) > 0, `${say}: no secret, the link's own token, another clip's secret, the hash, another link, a bad id: ${tries}`);
  if (yes) {
    const vid = (await db.query('SELECT id FROM word_variants WHERE contribution_id=$1', [a.id])).rows[0].id;
    const v = await V.POST(req('POST', { variantId: vid, value: 1 }, 2));
    ok(v.status < 300 && await xp() === CONTRIB_XP.pronunciation_audio.confirmed, `${say}: an upvote pays the maker ${await xp()}`);
  }
  await db.query('UPDATE family_links SET closed_at = now() WHERE token_hash = (SELECT token_hash FROM family_links WHERE id = (SELECT family_link_id FROM contributions WHERE id=$1))', [a.id]);
  const done = await del(token, a.id, a.deleteToken);
  const audio = (await A.GET(req('GET', null, 1), P({ id: String(row.audioClipId) }))).status;
  ok(done === 200 && await left(a.id) === 0 && audio === 404 && await xp() === 0, `${say}: own secret, after the link ended: ${done}, rows left ${await left(a.id)}, audio ${audio}, maker xp ${await xp()}`);
  ok(await left(b.id) > 0 && await del(token, a.id, a.deleteToken) === 404, `${say}: the other recording stays; deleting twice is 404`);
  await db.exec('UPDATE family_links SET closed_at = NULL');
  ok((await words(token)).includes(w1) && (await send(token, yes, w1)).ok, `${say}: the word can be recorded again`);
  const m = (await M.DELETE(req('DELETE', null, 1), P({ id: String(b.id) }))).status, o = (await M.DELETE(req('DELETE', null, 2), P({ id: String(a.id + 99) }))).status;
  ok(m === 200 && await left(b.id) === 0 && o === 404, `${say}: afterwards the maker can delete (${m}), nobody else (${o})`);
}
finish();
