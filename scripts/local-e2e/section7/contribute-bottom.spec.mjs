// The lower half of /contribute, signed in. The member's contributions are
// made up here and handed to the page in place of the API's answer.
import { one, fail, open } from '../part5/helpers.mjs';
import { LARGEST, cutOff } from './tools.mjs';

const at = minutes => new Date(Date.parse('2026-12-20T10:00:00Z') - minutes * 60_000).toISOString();
const WORDS = [['蝦', 'hê', 'Prawn', 'shrimp'], ['豬', 'ti', 'Pig', 'pig'], ['牛', 'gû', 'Cow', 'cow'], ['菜', 'tshài', 'Vegetables', 'vegetables'], ['肉', 'bah', 'Meat', 'meat'], ['魚', 'hî', 'Fish', 'fish'], ['飯', 'pn̄g', 'Rice', 'rice'], ['食飽未', 'tsia̍h pá buē', 'Have you eaten?', 'rice-with-dishes'], ['茶', 'tê', 'Tea', 'tea'], ['卵', 'nn̄g', 'Egg', 'egg'], ['狗', 'káu', 'Dog', 'dog']];
let n = 500;
const row = (type, status, over = {}) => ({ id: n--, type, status, word_id: 'x', dialect: 'hokkien', payload: {}, reason: null, review_note: null, created_at: at(500 - n), duration_ms: null, family: false, xp_awarded: false, score: 0, xp_earned: 0, word_label: null, voice: null, ...over });
const rec = (i, over = {}, heard = 'public') => { const [characters, romanisation, english, photo] = WORDS[i]; return row('pronunciation_audio', 'published', { word_label: `${characters} ${romanisation}`, xp_earned: 10, voice: { clipId: 900 + n, key: `hokkien|${i}`, characters, romanisation, english, picture: `/images/words/${photo}.webp`, heard }, ...over }); };

// Ten paid the day's limit; three more earned nothing yet. 13 recordings of 11 words.
export const recordings = () => { n = 500; return [0, 1, 2].map(i => rec(i, { xp_earned: 0 })).concat([3, 3, 3, 4, 5, 6, 7, 8, 9, 10].map(i => rec(i))); };
export const mixed = () => { n = 500; return [
  rec(0, { status: 'review_only' }, 'checkers'),
  row('new_word', 'pending', { word_id: null, xp_earned: 10, payload: { romanized: 'kopitiam', traditional: '咖啡店', english: 'Coffee shop', audioClipId: 5 }, voice: { clipId: 77, key: 'hokkien|new', characters: '咖啡店', romanisation: 'kopitiam', english: 'Coffee shop', picture: null, heard: 'waiting' } }),
  rec(3, { xp_awarded: true, score: 1, xp_earned: 25 }), rec(3, { score: -1 }),
  row('new_word', 'rejected', { word_id: null, payload: { romanized: 'abc', english: 'Test' }, review_note: 'We already have this one.' }),
  row('usage_example', 'published', { word_id: '25d455c1-b75a-4368-9acc-cb92699464f7', word_label: '食 tsia̍h', payload: { exampleText: 'Lí tsia̍h pá buē?' }, xp_earned: 5 }),
  row('interpretation', 'published', { word_id: 'd0b37eb8-b296-439e-b982-b71d77f19515', word_label: '茶 tê', payload: { meaning: 'What my grandmother poured for every guest' }, xp_earned: 5, score: 0 }),
  row('correction', 'published', { word_id: '4a22cb5f-c5cb-4967-a2cc-9a9c377fcd80', word_label: '魚 hî', payload: { field: 'romanisation', proposedValue: 'hû' }, xp_earned: 5 }),
  row('error_flag', 'accepted', { word_id: 'fdd3930e-e64b-4a07-94a1-c01a16fbfbd4', word_label: '豬 ti', payload: { description: 'The photo shows a cow' }, xp_earned: 10 }),
  row('new_word', 'accepted', { word_id: null, payload: { traditional: '囝仔', romanized: 'gín-á', english: 'Child' }, xp_earned: 60 }),
  row('pronunciation_audio', 'removed', { word_label: '狗 káu' }),
  row('pronunciation_audio', 'pending', { word_label: '飯 pn̄g', family: true }),
]; };
export const SILENCE = Buffer.from('UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=', 'base64');

// `rows`: a function, so the page sees what's left after a delete.
export async function asMember(page, rows, { status = 200, app = null, onApply, custodian } = {}) {
  let list = rows(); const log = { deleted: [], audio: [], applied: [] };
  await page.route('**/api/contributions', r => r.request().method() !== 'GET' ? r.continue() : status === 200 ? r.fulfill({ json: list }) : r.fulfill({ status, json: { error: 'Failed' } }));
  await page.route(/\/api\/contributions\/\d+$/, r => { const id = Number(r.request().url().split('/').pop()); log.deleted.push(id); list = list.filter(s => s.id !== id); return r.fulfill({ json: { deleted: true } }); });
  await page.route('**/api/audio/**', r => { log.audio.push([r.request().url().split('/').pop(), r.request().headers().authorization || '']); return r.fulfill({ contentType: 'audio/wav', body: SILENCE }); });
  await page.route('**/api/custodian/apply', r => { if (r.request().method() === 'GET') return r.fulfill({ json: app }); log.applied.push(r.request().postDataJSON()); return onApply ? onApply(r) : r.fulfill({ status: 201, json: { status: 'pending' } }); });
  await open(page, '/contribute', { as: custodian ? 'custodian' : 'member' });
  if (status === 200) await page.locator('.added-grid > li, .voice-none').first().waitFor();
  log.fix = () => { status = 200; };
  return log;
}
const mine = page => page.locator('section', { has: page.locator('#mine-title') });
const cards = page => mine(page).locator('.added-grid > li');
const card = (page, text) => cards(page).filter({ hasText: text });
const line = page => mine(page).locator('.words-head p').innerText();
const totalsOf = async page => (await mine(page).locator('.added-totals dd').allInnerTexts()).join();
const phone = info => /^(390|360)/.test(info.project.name);
const wrong = (what, got, want) => got !== want && `${what}: "${got}", not "${want}"`;

one('contribute bottom: totals and one card per word', async (page, info) => {
  await asMember(page, recordings);
  const shown = async () => (await cards(page).evaluateAll(l => l.filter(e => e.checkVisibility()).length));
  const bad = [wrong('the line', await line(page), 'All 13 recordings are live. Tap a picture to hear yourself. Each one earns 15 more points when someone upvotes it.'), wrong('totals', await totalsOf(page), '13,100,195'),
    wrong('cards', await cards(page).count(), 11), wrong('shown first', await shown(), phone(info) ? 6 : 8)];
  bad.push(!(await card(page, 'Prawn').innerText()).includes("No points yet. You'd reached the day's limit.") && 'the daily limit is not named', !(await card(page, 'Vegetables').innerText()).includes('+30 so far') && 'the three recordings are not added up');
  await mine(page).getByRole('button', { name: 'Show all 11 words' }).click(); await page.waitForTimeout(200);
  bad.push(wrong('shown after Show all', await shown(), 11), !await page.evaluate(() => document.activeElement.closest('.added-grid > li')) && 'the focus is not on a new card');
  fail(bad);
});

one('contribute bottom: several recordings of a word', async (page) => {
  const log = await asMember(page, recordings), c = card(page, 'Vegetables');
  await c.getByRole('button', { name: /^See all 3/ }).click();
  const rows = c.locator('.added-all > li'), bad = [wrong('rows', await rows.count(), 3)];
  for (let i = 0; i < 3; i++) await rows.nth(i).getByRole('button', { name: /^(Play|Stop)/ }).click();
  await page.waitForTimeout(300);
  bad.push(wrong('different recordings played', new Set(log.audio.map(a => a[0])).size, 3));
  await rows.nth(1).getByRole('button', { name: /^Delete/ }).click(); await rows.nth(1).getByRole('alertdialog').getByRole('button', { name: /Delete/ }).click();
  await c.getByRole('button', { name: /^(See all 2|Close)/ }).waitFor(); await page.waitForTimeout(300);
  bad.push(wrong('deleted', log.deleted.join(), '496'), wrong('rows left', await rows.count(), 2), wrong('totals after', await totalsOf(page), '12,90,180'));
  fail(bad);
});

one('contribute bottom: delete asks first', async page => {
  const log = await asMember(page, recordings), c = card(page, 'Meat'), bad = [];
  await c.getByRole('button', { name: 'Delete: Recording of 肉, Meat' }).click();
  const ask = c.getByRole('alertdialog'); if (!(await ask.innerText()).includes("You can't get it back. The 10 points it earned go too.")) bad.push(`it asks: ${await ask.innerText()}`);
  if (!await ask.getByRole('button', { name: /Keep it/ }).evaluate(e => e === document.activeElement)) bad.push('Keep it is not focused');
  await ask.getByRole('button', { name: /Keep it/ }).click(); if (log.deleted.length) bad.push('Keep it deleted the recording');
  await c.getByRole('button', { name: /^Delete/ }).click(); await ask.getByRole('button', { name: /Delete/ }).click(); await c.waitFor({ state: 'detached' });
  bad.push(wrong('deleted', log.deleted.length, 1), !await page.evaluate(() => document.activeElement.id === 'mine-title') && 'the focus is lost after a delete');
  fail(bad);
});

one('contribute bottom: a private recording is fetched as the member', async page => {
  const log = await asMember(page, mixed), bad = [];
  await card(page, 'Prawn').getByRole('button', { name: /^Play 蝦, Prawn, Not public/ }).click(); await page.waitForTimeout(400);
  await card(page, 'Vegetables').getByRole('button', { name: /^Play/ }).first().click(); await page.waitForTimeout(400);
  bad.push(!log.audio[0]?.[1].startsWith('Bearer ') && 'the private one was asked for without the member\'s key', log.audio[1]?.[1] && 'the public one was sent the key', !(await card(page, 'Prawn').innerText()).includes('Only you and the people checking words can hear it') && 'no privacy note on the card');
  fail(bad);
});

one('contribute bottom: every type and status is there', async page => {
  await asMember(page, mixed); const all = mine(page).getByRole('button', { name: /^Show all/ }); if (await all.isVisible()) await all.click();
  await card(page, 'Vegetables').getByRole('button', { name: /^See all 2/ }).click();
  const text = await mine(page).innerText(), want = ['6 live, 2 waiting for a custodian, 1 kept for checking only, 1 approved, 1 not added, 1 taken down', 'Kept for checking only (not public)', 'Waiting for a custodian', 'Waiting for a check. Not public yet.', 'Live · the community upvoted it', 'Live · score -1', 'Not added', "Custodian's note: We already have this one.", 'Approved', 'Taken down by a checker (not public)', 'Family recording', 'New word', 'Example sentence', 'Meaning', 'Correction', 'Reported problem', 'Lí tsia̍h pá buē?', 'The photo shows a cow', "+70 when it's approved"];
  fail([...want.filter(w => !text.includes(w)).map(w => `missing: ${w}`), /\ball\b.*\blive\b/i.test(await line(page)) && 'it says all are live', wrong('cards', await cards(page).count(), 11)]);
});

one('contribute bottom: the word\'s photo, or its character', async page => {
  await asMember(page, mixed); const all = mine(page).getByRole('button', { name: /^Show all/ }); if (await all.isVisible()) await all.click();
  const bad = [wrong('heading', await page.locator('#mine-title').innerText(), 'Your contributions')];
  for (const [kind, file] of [['Meaning', 'tea-plain'], ['Correction', 'fish'], ['Reported problem', 'pig']]) await card(page, kind).locator(`.added-photo img[src*="${file}.webp"]`).waitFor({ timeout: 10000 }).catch(() => bad.push(`${kind}: no ${file} photo`));
  bad.push(wrong('a word without a photo', await card(page, 'Example sentence').locator('.added-photo').innerText(), '食'));
  const c = card(page, 'Example sentence'), round = async l => (await l.evaluateAll(b => b.map(e => getComputedStyle(e).borderRadius))).join();
  bad.push(wrong('Delete corners', await round(c.getByRole('button')), '10px')); await c.getByRole('button', { name: /^Delete/ }).click();
  bad.push(wrong('corners of its question', await round(c.getByRole('alertdialog').getByRole('button')), '10px,10px'));
  fail(bad);
});

one('contribute bottom: loading failed, and nothing yet', async page => {
  const log = await asMember(page, recordings, { status: 500 }), bad = [wrong('failed', await line(page), "Couldn't load what you've added. It's still saved.")];
  log.fix(); await mine(page).getByRole('button', { name: 'Try again' }).click(); await cards(page).first().waitFor();
  await page.unrouteAll(); await page.route('**/api/contributions', r => r.fulfill({ json: [] })); await page.reload(); await mine(page).getByText('Record your first word').waitFor();
  bad.push(await mine(page).locator('.added-totals').count() && 'totals of nothing are shown');
  await mine(page).getByRole('button', { name: 'Choose a word to say' }).click(); await page.locator('#record-title').waitFor();
  fail(bad);
});

one('contribute bottom: points and the rules', async page => {
  await asMember(page, () => []); const s = page.locator('#points'), text = (await s.innerText()).replace(/\s+/g, ' '), bad = ['+25 Record a word +10 now +15 later', '+15 Add an example or fix +5 now +10 later', '+10 Check a draft word +10 now'].filter(w => !text.includes(w)).map(w => `missing: ${w}`);
  await s.locator('summary').click(); const rules = await s.locator('details').innerText();
  bad.push(...['Suggest a correction', 'capped at 100 a day', 'Living Archive (1500 points)'].filter(w => !rules.includes(w)).map(w => `missing from the rules: ${w}`));
  const small = await s.evaluate(e => [...e.querySelectorAll('*')].filter(x => x.checkVisibility() && parseFloat(getComputedStyle(x).fontSize) < 16).length); if (small) bad.push(`${small} things under 16px`);
  fail(bad);
});

one('contribute bottom: applying to be a custodian', async page => {
  const log = await asMember(page, () => []), s = page.locator('.custodian'), bad = [];
  const dish = name => s.getByRole('button', { name, exact: true });
  await s.getByRole('button', { name: 'Apply to help' }).click(); await page.waitForTimeout(150);
  if (!await page.evaluate(() => document.activeElement.id === 'ca-background')) bad.push('the focus is not in the form');
  const send = () => s.getByRole('button', { name: 'Apply to Become a Custodian' }).click();
  await send(); await page.getByText('Select at least one dialect').waitFor();
  await dish('Hokkien').click(); await dish('Hakka').click(); await dish('Teochew').click(); await dish('Teochew').click();
  bad.push(wrong('pressed', (await s.locator('[aria-pressed="true"]').allInnerTexts()).map(t => t.trim()).join(), 'Hokkien,Hakka'));
  await send(); await page.getByText('Please share your dialect background').waitFor(); if (log.applied.length) bad.push('it was sent with something missing');
  await s.getByLabel('Your dialect background').fill('Spoke it at home'); await s.getByLabel('Credentials (optional)').fill('None'); await s.getByLabel('Huay kuan affiliation (optional)').fill('Test Huay Kuan');
  await send(); await s.getByText('Your application is pending.').waitFor();
  bad.push(wrong('sent', JSON.stringify(log.applied), JSON.stringify([{ dialects: ['hokkien', 'hakka'], background: 'Spoke it at home', credentials: 'None', huayKuan: 'Test Huay Kuan' }])), await s.locator('form, [aria-pressed]').count() && 'the form is still there');
  fail(bad);
});

one('contribute bottom: already applied, and already a custodian', async (page, info) => {
  await asMember(page, () => [], { app: { status: 'rejected' } }); const s = page.locator('.custodian');
  const bad = [!(await s.innerText()).includes('Your application is rejected.') && 'the application is not shown', await s.getByRole('button').count() && 'they can apply again'];
  await page.unrouteAll(); await asMember(page, () => [], { custodian: true });
  bad.push(!(await s.innerText()).includes("You're a Language Custodian for hokkien.") && 'the custodian message is missing', await s.getByRole('button').count() && 'a custodian is asked to apply');
  fail(bad);
});

one('contribute bottom: nothing is cut off, normal and Largest text', async page => {
  await page.addInitScript(LARGEST); const bad = [];
  for (const rows of [recordings, mixed]) {
    await page.unrouteAll(); await asMember(page, rows);
    const all = mine(page).getByRole('button', { name: /^Show all/ }); if (await all.isVisible()) await all.click();
    await mine(page).getByRole('button', { name: /^See all/ }).click(); await card(page, 'Prawn').getByRole('button', { name: /^Delete/ }).click();
    await page.locator('.custodian').getByRole('button', { name: 'Apply to help' }).click(); await page.locator('#points summary').click();
    bad.push(...await cutOff(page, 'main'));
  }
  fail(bad);
});
