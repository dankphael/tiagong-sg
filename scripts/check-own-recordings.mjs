// Fails if a member can't delete everything they added (with its audio), if
// changing the voice answer to No leaves any of their recordings public, or
// if a recording a checker took down still plays for everyone.
//
//   npm install --prefix scripts/local-e2e   (once)
//   node scripts/check-own-recordings.mjs
//
// Needs no running site, and never connects to any other database.
import { db, ok, req, P, sound, finish } from './lib/in-memory.mjs';

const { TERMS_VERSION } = await import('../src/lib/terms.js');
const y = new Date().getFullYear();
await db.query(`INSERT INTO users (id,email,password_hash,first_name,birth_year,birth_month,terms_version,custodian_dialects) VALUES
  (1,'me@x','g','Mei',$1,6,$2,'[]'),(2,'other@x','g','Oth',$1,6,$2,'[]'),(8,'checker@x','g','Cus',$1,6,$2,'["hokkien"]')`, [y - 40, TERMS_VERSION]);
const C = await import('../src/app/api/contributions/route.js');
const D = await import('../src/app/api/contributions/[id]/route.js');
const R = await import('../src/app/api/contributions/[id]/review/route.js');
const T = await import('../src/app/api/variants/[id]/route.js');
const A = await import('../src/app/api/audio/[id]/route.js');
const VC = await import('../src/app/api/users/voice-consent/route.js');
const ME = await import('../src/app/api/users/me/route.js');
const L = await import('../src/app/api/family-links/route.js');
const G = await import('../src/app/api/r/[token]/route.js');
const FC = await import('../src/app/api/r/[token]/consent/route.js');
const K = await import('../src/app/api/r/[token]/clips/route.js');

let n = 0;
const add = async (user, body) => (await C.POST(req('POST', { dialect: 'hokkien', payload: {}, ...body }, user))).json();
const record = user => add(user, { type: 'pronunciation_audio', wordId: `w${++n}`, ...sound });
const newWord = user => add(user, { type: 'new_word', payload: { romanized: `sin${++n}` }, ...sound });
const approve = id => R.PATCH(req('PATCH', { action: 'accept' }, 8), P({ id: String(id) }));
const row = async id => (await db.query('SELECT status, payload FROM contributions WHERE id=$1', [id])).rows[0];
const play = async (clip, user) => (await A.GET(req('GET', null, user), P({ id: String(clip) }))).status;
const rows = async clip => (await db.query(`SELECT id, variant_type FROM word_variants WHERE payload->>'audioClipId' = $1`, [String(clip)])).rows;
const answer = async (user, voicePublic) => (await VC.POST(req('POST', { voicePublic }, user))).json();

// 1. Delete, whatever the status.
const make = {
  public: () => record(1),
  'taken down': async () => { const c = await record(1); await T.DELETE(req('DELETE', null, 8), P({ id: String((await rows(c.payload.audioClipId))[0].id) })); return c; },
  'waiting (new word)': () => newWord(1),
  'approved (new word)': async () => { const c = await newWord(1); await approve(c.id); return c; },
  'turned down (new word)': async () => { const c = await newWord(1); await R.PATCH(req('PATCH', { action: 'reject' }, 8), P({ id: String(c.id) })); return c; },
};
for (const [name, fn] of Object.entries(make)) {
  const c = await fn(), clip = c.payload.audioClipId, st = (await row(c.id)).status;
  const other = (await D.DELETE(req('DELETE', null, 2), P({ id: String(c.id) }))).status;
  const mine = (await D.DELETE(req('DELETE', null, 1), P({ id: String(c.id) }))).status;
  ok(other === 404 && mine === 200 && !(await row(c.id)) && await play(clip, 1) === 404 && !(await rows(clip)).length, `delete, ${name} [${st}]: another member ${other}, own ${mine}, audio ${await play(clip, 1)}, public rows ${(await rows(clip)).length}`);
}

// 2. A checker takes down only an approved new word's recording.
{
  const c = await newWord(1); await approve(c.id);
  const clip = c.payload.audioClipId, before = await play(clip);
  const pron = (await rows(clip)).find(v => v.variant_type === 'pronunciation');
  await T.DELETE(req('DELETE', null, 8), P({ id: String(pron.id) }));
  ok(before === 200 && await play(clip) === 401 && await play(clip, 2) === 403 && await play(clip, 1) === 200 && (await row(c.id)).status === 'accepted', `taken down, a new word's recording: signed out ${before} then ${await play(clip)}, own ${await play(clip, 1)}, word still ${(await row(c.id)).status}`);
}

// 3. Changing to No hides what's public; changing back doesn't undo that.
{
  const a = await record(1), waiting = await newWord(1), w = await newWord(1); await approve(w.id);
  const others = await record(2);
  const { token } = await (await L.POST(req('POST', { dialect: 'hokkien' }, 1))).json();
  await FC.POST(req('POST', { adult: true, voicePublic: true }), P({ token }));
  const g = await (await G.GET(req('GET'), P({ token }))).json();
  const f = await (await K.POST(req('POST', { wordId: g.words[0].id, voicePublic: true, ...sound }), P({ token }))).json();
  const fclip = (await row(f.id)).payload.audioClipId;
  const clips = [a, w].map(c => c.payload.audioClipId);
  const heard = async () => (await Promise.all(clips.map(c => play(c)))).join();
  const xp = async () => (await db.query('SELECT xp FROM users WHERE id=1')).rows[0].xp;
  const before = await heard(), xp0 = await xp();
  const no = await answer(1, false);
  const word = (await db.query(`SELECT payload FROM word_variants WHERE contribution_id=$1`, [w.id])).rows[0];
  ok(before === '200,200' && await heard() === '401,401' && no.voicePrivate === 'said_no' && (await row(a.id)).status === 'review_only', `No: own recordings, signed out ${before} then ${await heard()}`);
  ok(word && !word.payload.audioClipId && await play(clips[1], 8) === 200 && await play(clips[1], 1) === 200, 'No: the approved word stays, without its recording; the member and checkers can still play it');
  ok(await play(fclip) === 200 && await play(others.payload.audioClipId) === 200, "No: a family link speaker's and another member's recordings stay public");
  ok(await xp() === xp0, `No: XP kept (${xp0})`);
  const later = await record(1);
  ok(later.status === 'review_only' && await play(later.payload.audioClipId) === 401, `No: a new recording is ${later.status}`);
  const yes = await answer(1, true); await approve(waiting.id); const fresh = await record(1);
  ok(yes.voicePrivate === null && await heard() === '401,401' && await play(later.payload.audioClipId) === 401 && await play(waiting.payload.audioClipId) === 401, 'back to Yes: earlier recordings stay private, even on a word approved afterwards');
  ok(fresh.status === 'published' && await play(fresh.payload.audioClipId) === 200, 'back to Yes: a new recording is public');
}

// 3b. Under 18, or no known age: can hide old public recordings, can't undo it.
for (const [who, birth] of [['aged 15', y - 15], ['no known age', null]]) {
  await db.query(`UPDATE users SET birth_year=$1, voice_public=NULL WHERE id=2`, [y - 40]);
  const c = await record(2), clip = c.payload.audioClipId;
  await db.query(`UPDATE users SET birth_year=$1 WHERE id=2`, [birth]);
  const state = async () => (await VC.GET(req('GET', null, 2))).json();
  const was = await state(), heard = await play(clip);
  const no = await answer(2, false), now = await state();
  ok(was.publicRecordings > 0 && heard === 200 && no.voicePrivate === 'age' && now.publicRecordings === 0 && await play(clip) === 401, `${who}: No hides old recordings (public ${was.publicRecordings} then ${now.publicRecordings})`);
  ok(await play(clip, 2) === 200 && await play(clip, 8) === 200, `${who}: they and the checkers can still hear it`);
  const back = await VC.POST(req('POST', { voicePublic: true }, 2));
  ok(back.status === 403 && (await state()).voicePublic === false && await play(clip) === 401, `${who}: can't change it back to Yes: ${back.status}`);
}

// 4. Deleting the account leaves nothing behind.
{
  const w = await newWord(1); await approve(w.id);
  const had = (await rows(w.payload.audioClipId)).length;
  const del = await ME.DELETE(req('DELETE', { confirm: 'delete' }, 1));
  ok(had > 0 && del.status === 200 && !(await rows(w.payload.audioClipId)).length && await play(w.payload.audioClipId) === 404, `account deleted: public rows ${had} then ${(await rows(w.payload.audioClipId)).length}`);
}
finish();
