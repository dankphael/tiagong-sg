// Fails if a public recording made from the 100-word list isn't heard on the
// dictionary entries that are the same word, or if sharing it there shows
// anything private, counts anything twice, or changes what a vote, a credit,
// a takedown or a delete does.
//
//   npm install --prefix scripts/local-e2e   (once)
//   node scripts/check-board-voices.mjs
//
// Needs no running site, and never connects to any other database.
import { readFileSync } from 'node:fs';
import { db, ok, req, P, sound, finish } from './lib/in-memory.mjs';

const { TERMS_VERSION } = await import('../src/lib/terms.js');
const { shareMergedVariants } = await import('../src/lib/mergedWords.js');
const { passesVoiceFilter, topPronunciation } = await import('../src/lib/topVoice.js');
const { liveState } = await import('../src/lib/sprintVoices.js');
const { sprintRecordings } = await import('../src/lib/sprintRecordings.js');
const { recordedDictionaryWordCount } = await import('../src/lib/recordedCount.js');
const O = await import('../src/app/api/contributions/overlay/route.js');
const C = await import('../src/app/api/contributions/route.js');
const D = await import('../src/app/api/contributions/[id]/route.js');
const T = await import('../src/app/api/variants/[id]/route.js');
const V = await import('../src/app/api/recordings/vote/route.js');
const A = await import('../src/app/api/audio/[id]/route.js');
const VC = await import('../src/app/api/users/voice-consent/route.js');
const ME = await import('../src/app/api/users/me/route.js');
const S = await import('../src/app/api/sprint/route.js');
const F = await import('../src/app/api/community/founders/route.js');
const ACT = await import('../src/app/api/community/activity/route.js');
const ST = await import('../src/app/api/review/status/route.js');

const json = f => JSON.parse(readFileSync(f, 'utf8'));
const { same, leftOut } = json('src/data/sprintDictionary.json');
const words = json('public/dictionary.json').words, inDictionary = new Set(words.map(w => w.id));
const entriesOf = (d, concept) => Object.keys(same[d]?.[concept] || {}).filter(id => inDictionary.has(id));

const y = new Date().getFullYear();
await db.query(`INSERT INTO users (id,email,password_hash,first_name,last_name,birth_year,birth_month,terms_version,custodian_dialects,credit_name_mode) VALUES
  (1,'me@x','g','Mei','Tan',$1,6,$3,'[]','full'),(2,'other@x','g','Oth','Lim',$1,6,$3,'[]','full'),(3,'teen@x','g','Teen','Ng',$2,6,$3,'[]','full'),
  (4,'no@x','g','Nora','Goh',$1,6,$3,'[]','full'),(5,'v5@x','g','A','B',$1,6,$3,'[]','full'),(6,'v6@x','g','A','B',$1,6,$3,'[]','full'),(7,'v7@x','g','A','B',$1,6,$3,'[]','full'),
  (8,'checker@x','g','Cus','Todian',$1,6,$3,'["hokkien","teochew"]','full')`, [y - 40, y - 15, TERMS_VERSION]);
await db.query('UPDATE users SET voice_public = false WHERE id = 4');

const record = async (user, dialect, wordId) => {
  await db.exec(`UPDATE contributions SET created_at = created_at - interval '2 days'`); // past the hourly limit
  const c = await (await C.POST(req('POST', { type: 'pronunciation_audio', dialect, wordId, payload: {}, ...sound }, user))).json();
  if (!c.id) throw new Error(`could not record ${wordId}: ${JSON.stringify(c)}`);
  return { ...c, clip: c.payload.audioClipId, variant: (await db.query(`SELECT id FROM word_variants WHERE contribution_id = $1`, [c.id])).rows[0]?.id };
};
// What the browser holds: the API's answer, then merged words shared (AppProvider).
const see = async user => { const o = await (await O.GET(req('GET', null, user))).json(); return { ...o, variants: shareMergedVariants(o.variants) }; };
const on = (o, id) => (o.variants[id] || []).filter(v => v.variant_type === 'pronunciation');
const has = (o, id, c) => on(o, id).filter(v => v.payload.audioClipId === c.clip).length;
const real = (o, id) => passesVoiceFilter('real-voice', o.variants[id]), needs = (o, id) => passesVoiceFilter('needs-voice', o.variants[id]);
const total = recordedDictionaryWordCount;
const play = async (clip, user) => (await A.GET(req('GET', null, user), P({ id: String(clip) }))).status;
const vote = (user, id, value) => V.POST(req('POST', { variantId: id, value }, user));
const board = async d => (await (await S.GET(req('GET', null, null, `http://t/x?dialect=${d}`))).json()).recorded;

const single = d => Object.keys(same[d]).filter(c => entriesOf(d, c).length === 1);
const [h1, h2, h3, h4, h5, h6] = single('hokkien');
const entry = c => entriesOf('hokkien', c)[0];

// 1. Every list word with a dictionary entry, in both dialects.
{
  const before = await see();
  ok(real(before, entry(h1)) === false && needs(before, entry(h1)) && total(before) === 0, 'nothing recorded: the entry needs a voice, count 0');
  // As recordings already on the live site are stored: a row under the list's id.
  const pairs = Object.keys(same).flatMap(d => Object.keys(same[d]).filter(c => entriesOf(d, c).length).map(c => [d, c]));
  const { rows } = await db.query(`INSERT INTO contributions (user_id, type, word_id, dialect, payload, status)
    SELECT 1, 'pronunciation_audio', 'sprint:' || (x->>1), x->>0, jsonb_build_object('audioClipId', 90000 + n), 'published' FROM jsonb_array_elements($1::jsonb) WITH ORDINALITY t(x, n) RETURNING id`, [JSON.stringify(pairs)]);
  await db.query(`INSERT INTO word_variants (contribution_id, word_id, dialect, variant_type, payload) SELECT id, word_id, dialect, 'pronunciation', payload FROM contributions WHERE id = ANY($1::int[])`, [rows.map(r => r.id)]);
  const o = await see(), wrong = [];
  for (const [d, c] of pairs) for (const id of entriesOf(d, c)) {
    const list = on(o, id);
    if (list.length !== 1 || list[0].word_id !== `sprint:${c}` || list[0].dialect !== d || !real(o, id) || needs(o, id)) wrong.push(`${d} ${c} ${id}: ${list.map(v => `${v.dialect} ${v.word_id}`)}`);
  }
  ok(!wrong.length, `recordings already saved: ${pairs.length} list words are heard on their entries, once each, in their own dialect${wrong.length ? `. Wrong: ${wrong.slice(0, 5).join('; ')}` : ''}`);
  const mapped = new Set(pairs.flatMap(([d, c]) => entriesOf(d, c)));
  const extra = words.filter(w => !mapped.has(w.id) && on(o, w.id).length);
  ok(!extra.length, `no other dictionary entry gets a voice (${extra.length})`);
  const out = Object.values(leftOut).flatMap(x => Object.values(x)).flatMap(Object.keys);
  ok(out.length > 0 && out.every(id => !on(o, id).length && needs(o, id)), `the ${out.length} entries the CLO left out still need a voice`);
  ok(total(o) === pairs.length, `count: ${pairs.length} recordings, ${total(o)} words, though ${mapped.size} entries play one`);
  for (const d of Object.keys(same)) ok(await board(d) === pairs.filter(p => p[0] === d).length, `${d} list: ${await board(d)} recorded`);
  await db.exec('DELETE FROM word_variants; DELETE FROM contributions');
}

// 2. Public: heard signed out, and one recording everywhere.
{
  const c = await record(1, 'hokkien', `sprint:${h1}`), o = await see(), id = entry(h1);
  ok(has(o, id, c) === 1 && has(o, `sprint:${h1}`, c) === 1 && await play(c.clip) === 200 && topPronunciation(o.variants[id]).payload.audioClipId === c.clip, 'a new board recording plays on the entry, signed out');
  ok(real(o, id) && !needs(o, id) && total(o) === 1 && o.recorded.hokkien === 1, 'it is under "Real voices", not under "Needs a voice", and counts once');
  ok(sprintRecordings(o, `sprint:${h1}`, 'hokkien').length === 1 && !sprintRecordings(o, `sprint:${h1}`, 'teochew').length, "the list word's own page is as before");
  const own = await record(2, 'hokkien', id), p = await see();
  ok(on(p, id).length === 2 && total(p) === 1 && sprintRecordings(p, `sprint:${h1}`, 'hokkien').length === 1, "with one of the entry's own: 2 recordings, still 1 word; the list's page doesn't get the dictionary's");
  const [act, founders] = [await (await ACT.GET(req('GET'))).json(), (await (await F.GET(req('GET'))).json()).founders];
  ok(act.filter(x => x.kind === 'pronunciation').length === 2 && new Set(founders.map(f => f.userId)).size === founders.length, 'activity shows each recording once');
  await D.DELETE(req('DELETE', null, 2), P({ id: String(own.id) }));

  // Votes stay with the one recording.
  await vote(2, c.variant, 1);
  const v = await see();
  ok(on(v, id)[0].score === 1 && on(v, `sprint:${h1}`)[0].score === 1 && on(v, id)[0].id === c.variant, 'an upvote shows on both, from one row');
  const mine = await vote(1, c.variant, 1);
  ok(mine.status >= 400, `the speaker still can't vote for it (${mine.status})`);
  await vote(2, c.variant, 1);
  for (const u of [2, 5, 6]) await vote(u, c.variant, -1);
  const down = await see();
  ok(on(down, id)[0].score === -3 && !real(down, id) && needs(down, id), 'voted down to hidden: the entry needs a voice again');
  for (const u of [2, 5, 6]) await vote(u, c.variant, -1);
  const xp = async () => (await db.query('SELECT COALESCE(xp,0) xp FROM users WHERE id=1')).rows[0].xp;
  const xp0 = await xp(); await see(); ok(await xp() === xp0, 'being heard in two places pays no points');

  // Checks belong to the word they were made on.
  const { rows } = await db.query(`SELECT count(*)::int n FROM word_variants`);
  ok(rows[0].n === 1 && !Object.hasOwn(await (await ST.GET(req('GET'))).json(), id), "nothing is copied in the database, and the entry isn't marked checked");

  // Credit follows the member's current choice.
  const named = async (mode, alias = null) => {
    await db.query('UPDATE users SET credit_name_mode = $1, credit_alias = $2 WHERE id = 1', [mode, alias]);
    const [out, inn] = [await see(), await see(2)];
    return [out, inn].flatMap(x => [on(x, id)[0], on(x, `sprint:${h1}`)[0]]).map(r => `${r.contributor_name}/${r.contributor_id ? 'link' : 'no link'}`);
  };
  for (const [mode, alias] of [['full'], ['first'], ['alias', 'Kopi Kaki'], ['none']]) {
    const [a, b, d, e] = await named(mode, alias);
    ok(a === b && d === e && (!['alias', 'none'].includes(mode) || !/Mei|Tan|\/link/.test(a + d)), `credit "${mode}": ${a} signed out, ${d} signed in, the same in both places`);
  }
  ok(!/first_name|last_name|credit_alias|member_id/.test(JSON.stringify(on(await see(), id))), 'no name fields are sent');

  // Another member can't delete it; the speaker can, everywhere at once.
  const no = (await T.DELETE(req('DELETE', null, 2), P({ id: String(c.variant) }))).status;
  const yes = (await T.DELETE(req('DELETE', null, 1), P({ id: String(c.variant) }))).status, gone = await see();
  ok(no === 403 && yes === 200 && !on(gone, id).length && !on(gone, `sprint:${h1}`).length && await play(c.clip) === 404 && total(gone) === 0 && needs(gone, id), `deleted from the entry: another member ${no}, own ${yes}, gone from both places, audio ${await play(c.clip)}`);
}

// 3. A checker takes it down from the entry.
{
  const c = await record(1, 'hokkien', `sprint:${h2}`);
  const st = (await T.DELETE(req('DELETE', null, 8), P({ id: String(c.variant) }))).status, o = await see();
  ok(st === 200 && !on(o, entry(h2)).length && !on(o, `sprint:${h2}`).length && await play(c.clip) === 401 && await play(c.clip, 2) === 403, `taken down by a checker: gone from both, audio ${await play(c.clip)}`);
}

// 4. Private stays private, whoever is looking.
for (const [who, user, h] of [['said No', 4, h3], ['aged 15', 3, h4]]) {
  const c = await record(user, 'hokkien', `sprint:${h}`), views = [await see(), await see(2), await see(user), await see(8)];
  ok(c.status === 'review_only' && !c.variant && views.every(o => !JSON.stringify(o).includes(`"audioClipId":${c.clip}`) && !on(o, entry(h)).length && needs(o, entry(h)) && !real(o, entry(h)) && total(o) === 0), `${who}: in nobody's public recordings, and the entry still needs a voice`);
  ok(await play(c.clip) === 401 && await play(c.clip, 2) === 403 && await play(c.clip, user) === 200, `${who}: audio signed out ${await play(c.clip)}, another member ${await play(c.clip, 2)}, own ${await play(c.clip, user)}`);
}

// 5. Changing to No, then deleting the account.
{
  const c = await record(1, 'hokkien', `sprint:${h5}`), was = real(await see(), entry(h5));
  await VC.POST(req('POST', { voicePublic: false }, 1)); const o = await see();
  ok(was && !on(o, entry(h5)).length && needs(o, entry(h5)) && await play(c.clip) === 401, `changed to No: off the entry, audio ${await play(c.clip)}`);
  await VC.POST(req('POST', { voicePublic: true }, 1));
  ok(!on(await see(), entry(h5)).length, 'back to Yes: the old one stays private');
  const d = await record(1, 'hokkien', `sprint:${h6}`), had = real(await see(), entry(h6));
  const del = (await ME.DELETE(req('DELETE', { confirm: 'delete' }, 1))).status;
  ok(had && del === 200 && !on(await see(), entry(h6)).length && await play(d.clip) === 404, `account deleted (${del}): off the entry, audio ${await play(d.clip)}`);
}

// 6. A list word with no entry, the wrong dialect, and two entries for one word.
{
  const concept = json('src/data/sprint/first-100.json').concepts.find(c => c.hokkien && !entriesOf('hokkien', c.id).length).id;
  const c = await record(2, 'hokkien', `sprint:${concept}`), o = await see();
  ok(has(o, `sprint:${concept}`, c) === 1 && !words.some(w => on(o, w.id).length) && total(o) === 0 && liveState(o, 'hokkien', { id: `sprint:${concept}`, state: 'needed' }) === 'recorded', `"${concept}", on no entry: recorded on the list only, as before`);
  const both = Object.keys(same.hokkien).find(x => entriesOf('hokkien', x).length && entriesOf('teochew', x).length);
  const t = await record(2, 'teochew', `sprint:${both}`), q = await see();
  ok(has(q, entriesOf('teochew', both)[0], t) === 1 && entriesOf('hokkien', both).every(id => !on(q, id).length), `Teochew "${both}" is not heard on the Hokkien entry`);
  const twin = Object.keys(same.hokkien).find(x => entriesOf('hokkien', x).length > 1), ids = entriesOf('hokkien', twin), n = total(q);
  const w = await record(2, 'hokkien', `sprint:${twin}`), r = await see();
  ok(ids.every(id => has(r, id, w) === 1) && total(r) === n + 1, `"${twin}" has ${ids.length} entries: heard on each, counted once`);
  await record(5, 'hokkien', ids[0]);
  ok(total(await see()) === n + 2, 'one of them gets its own recording too: 2 recordings, 2 words');
}

// 7. Meanings, examples and other suggestions are never shared, only recordings.
{
  await db.query(`INSERT INTO word_variants (word_id, dialect, variant_type, payload) VALUES ($1, 'hokkien', 'usage_example', '{"exampleText":"x"}')`, [`sprint:${h1}`]);
  ok(!(await see()).variants[entry(h1)]?.length, 'an example saved under a list word stays there');
}
finish();
