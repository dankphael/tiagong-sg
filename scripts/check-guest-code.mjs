// Fails if a guest's coded internet address outlives the day it's for
// (/privacy: "up to two days"), or if removing it breaks the daily limit.
//
//   npm install --prefix scripts/local-e2e   (once)
//   node scripts/check-guest-code.mjs
//
// Needs no running site, and never connects to any other database.
import { readFileSync } from 'node:fs';
import { db, ok, req, P, sound, finish } from './lib/in-memory.mjs';

process.env.CRON_SECRET = 'test-only';
process.env.GUEST_RECORDING = 'on';
const G = await import('../src/app/api/record/[id]/route.js');
const CR = await import('../src/app/api/cron/streak-reminders/route.js');
const ids = JSON.parse(readFileSync('public/dictionary.json', 'utf8')).words.filter(w => w.dialect === 'hokkien' && w.headword?.traditional).slice(0, 9).map(w => w.id);
const send = async (id, ip) => (await G.POST(req('POST', { adult: true, voicePublic: true, nickname: 'Ah Ma', ...sound }, null, 'http://t/x', ip), P({ id }))).status;
const codes = async () => (await db.query(`SELECT count(*)::int n FROM contributions WHERE payload ? 'guestKey'`)).rows[0].n;
const cron = async secret => { const r = await CR.GET(new Request('http://t/x', { headers: { authorization: `Bearer ${secret}` } })); return [r.status, await r.json()]; };
const age = days => db.query(`UPDATE contributions SET created_at = created_at - $1 * interval '1 day', payload = payload || jsonb_build_object('consentAt', $2::text)`, [days, new Date(Date.now() - days * 864e5).toISOString()]);

ok(await send(ids[0], '9.9.9.9') === 201 && await codes() === 1, 'a guest recording has a code on its own day');
const [st, today] = await cron('test-only');
ok(st === 200 && today.guestCodes === 0 && await codes() === 1, "the daily job leaves today's code");
await age(1);
ok((await cron('wrong'))[0] === 401 && await codes() === 1, 'the job needs its secret');
const [, next] = await cron('test-only');
const left = (await db.query(`SELECT payload FROM contributions`)).rows[0].payload;
ok(next.guestCodes === 1 && await codes() === 0 && left.deleteHash && left.nickname === 'Ah Ma' && left.audioClipId, "the next day's job removes only the code (push reminders off)");
await send(ids[1], '9.9.9.9'); await age(1); await send(ids[2], '8.8.8.8');
ok(await codes() === 1, "the next guest's recording removes older codes too");
const limit = []; for (const i of [3, 4, 5, 6, 7, 8]) limit.push(await send(ids[i], '7.7.7.7'));
ok(limit.join() === '201,201,201,201,201,429', `the daily limit still works: ${limit}`);
finish();
