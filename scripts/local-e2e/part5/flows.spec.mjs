// Part 5, item 7: state and flow.
import { one, fail, open, openMode, startMode, settle, flip, hokkienPairs, WORD } from './helpers.mjs';

// The pop-up may show a built-in phrase under its dictionary id, so the id it
// put in the address counts as the same word.
const toSignIn = async (page, ...ids) => {
  await page.waitForURL(u => !u.pathname.startsWith('/dictionary'), { timeout: 8000 }).catch(() => {});
  const u = new URL(page.url()), next = u.searchParams.get('next') || '';
  fail([u.pathname !== '/signin' && `went to ${u.pathname}, not /signin`, u.pathname === '/signin' && !ids.some(id => id && next.includes(id)) && `next is "${next}", without ${ids.join(' or ')}`]);
};
one('5.7 signed out, "Record it" in the pop-up goes to sign-in with the word', async page => {
  await open(page, `/dictionary?word=${WORD}`);
  const d = page.getByRole('dialog'); await d.waitFor();
  const shown = new URL(page.url()).searchParams.get('word');
  await d.getByRole('button', { name: /record it/i }).or(d.getByRole('link', { name: /record it/i })).last().click();
  await toSignIn(page, WORD, shown, 'fdb18a9d-72fd-4293-bc84-826a97b4a584');
});
one('5.7 signed out, "Record" on a row goes to sign-in with the word', async page => {
  await open(page, '/dictionary');
  const row = page.locator('.entry').first();
  await row.waitFor();
  const record = row.getByRole('button', { name: /^record( it)?$/i });
  if (!await record.count()) fail('the row has no "Record"');
  // Open the word once to learn its id, then come back.
  await row.locator('.card-open').click();
  await page.waitForURL(/word=/, { timeout: 8000 }); const id = new URL(page.url()).searchParams.get('word');
  await open(page, '/dictionary');
  await record.click();
  await toSignIn(page, id);
});

one('5.7 /welcome: step 2 starts at the top', async page => {
  await open(page, '/welcome');
  const last = page.locator('main').getByRole('button', { name: /hainanese/i }).last();
  await last.scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  const before = await page.evaluate(() => scrollY);
  // Read two frames after step 2 is drawn: 3.4 A1 asks for an instant reset, not a glide.
  const y = await last.evaluate(async b => {
    const step1 = b.closest('main').innerText; b.click();
    while (document.querySelector('main').innerText === step1) await new Promise(r => requestAnimationFrame(r));
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    return scrollY;
  });
  const t0 = Date.now(); while (y !== 0 && await page.evaluate(() => scrollY) !== 0 && Date.now() - t0 < 3000) await page.waitForTimeout(50);
  const end = await page.evaluate(() => scrollY);
  fail(y !== 0 && `step 2 opens at ${Math.round(y)} (step 1 was at ${Math.round(before)}) and ${end === 0 ? 'glides to the top' : `stays at ${Math.round(end)}`}`);
});

one('5.7 /learn/hokkien: the Greetings count matches the deck', async page => {
  await openMode(page, 'flashcards');
  const pill = await page.locator('main button', { hasText: /greetings/i }).filter({ hasText: /\d+ cards/ }).first().innerText();
  const deck = await page.locator('main').getByText(/Card\s+\d+\s*(\/|of)\s*\d+/i).first().innerText();
  const n = Number(pill.match(/(\d+) cards/)?.[1]), total = Number(deck.match(/(?:\/|of)\s*(\d+)/)?.[1]);
  fail((!n || n !== total) && `the topic button says ${n}, the deck ${total}`);
});

one('5.7 Speed Round: the question gives no sounds or romanisation', async page => {
  await openMode(page, 'speed-round'); await startMode(page);
  const out = new Set(); let asked = 0;
  for (let i = 0; i < 40; i++) {
    const q = await page.evaluate(() => {
      const grid = document.querySelector('main .answer-grid'); if (!grid) return null;
      const label = [...document.querySelectorAll('main *')].find(e => !e.children.length && /what is this in/i.test(e.textContent));
      const box = label?.parentElement; if (!box) return null;
      return { text: box.innerText, options: [...grid.querySelectorAll('button')].map(b => b.innerText.trim().split('\n')[0]) };
    });
    if (!q) break;
    asked++;
    const spoiler = q.text.match(/\[[^\]]+\]|[˥˦˧˨˩ɔəŋʰɕʔ]+/)?.[0];
    if (spoiler) out.add(`shows ${spoiler}`);
    // Whole words only: "hun" isn't in "hundred".
    const leak = q.options.find(o => o.length > 2 && new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${o.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{M}\\p{N}])`, 'u').test(q.text)); if (leak) out.add(`shows "${leak}"`);
    await page.locator('main .answer-grid button').first().click(); await page.waitForTimeout(60);
  }
  fail([!asked && 'no question appeared', ...out]);
});

one('5.7 Reverse Cards: the front is the English meaning, and the back matches it', async page => {
  const pairs = await hokkienPairs();
  await openMode(page, 'reverse-cards'); await startMode(page);
  const text = () => page.locator('main').innerText();
  const out = [];
  for (let i = 0; i < 5; i++) {
    const front = (await text()).split('\n').map(s => s.trim());
    const hits = pairs.filter(p => front.includes(p.english));
    if (!hits.length) { const at = front.findIndex(s => /^tap to reveal/i.test(s)); out.push(`card ${i + 1}: no English meaning on the front (it shows: ${front.slice(at, at + 6).filter(Boolean).join(' / ')})`); break; }
    if (hits.some(p => front.includes(p.phrase))) out.push(`card ${i + 1}: the front already shows the phrase`);
    await flip(page);
    const back = (await text()).split('\n').map(s => s.trim());
    if (!hits.some(p => back.includes(p.phrase))) out.push(`card ${i + 1}: "${hits[0].english}" does not turn over to "${hits[0].phrase}"`);
    await flip(page);
    await page.locator('main').getByRole('button', { name: /^next/i }).first().click(); await page.waitForTimeout(300);
  }
  fail(out);
});

one('5.7 Review with nothing known does not say "All caught up!"', async page => {
  await openMode(page, 'review');
  const before = await page.locator('main').innerText(); await startMode(page);
  const after = await page.locator('main').innerText();
  fail([/all caught up/i.test(before) && 'it does before starting', /all caught up/i.test(after) && 'it does after starting']);
});

one('5.7 /singlish: a search does not quietly filter the flashcards', async page => {
  await open(page, '/singlish');
  const total = async () => (await page.locator('main').getByText(/^\d+\s*\/\s*\d+$/).first().innerText()).split('/')[1].trim();
  const all = await total();
  await page.getByRole('button', { name: /look up|smart search/i }).first().click();
  await page.locator('main input').first().fill('bored'); await settle(page);
  await page.getByRole('button', { name: /flashcards/i }).first().click(); await page.waitForTimeout(300);
  const now = await total(), told = await page.locator('main').getByText(/filtered by|bored.*clear/i).first().isVisible().catch(() => false);
  fail(now !== all && !told && `the deck went from ${all} cards to ${now} with no filter shown`);
});

one('Contribute: a tile puts its word in the panel, ready to record', async page => {
  await open(page, '/contribute', { as: 'member' });
  const tile = page.locator('.word-tile[aria-label^="阿公,"]');
  await tile.waitFor();
  await tile.click();
  const out = [];
  if (!/阿公/.test(await page.locator('#say-panel-title').innerText())) out.push('the panel shows another word');
  if (await page.evaluate(() => document.activeElement?.id) !== 'say-panel-title') out.push('focus did not move to the panel');
  if (await tile.getAttribute('aria-pressed') !== 'true') out.push('the tile is not marked as chosen');
  const href = await page.locator('.say-panel-mic').getAttribute('href');
  if (!/^\/record\/[a-z]+\/grandfather-paternal$/.test(href || '')) out.push(`the button goes to ${href}`);
  const phone = page.viewportSize().width < 768, tiles = page.locator('.word-board > *:visible');
  if (await tiles.count() !== (phone ? 30 : 100)) out.push(`${await tiles.count()} tiles show`);
  if (phone) { await page.getByRole('button', { name: 'Show all 100 words' }).click(); if (await tiles.count() !== 100) out.push('"Show all" does not show 100'); }
  fail(out);
});

one('Profile: changes are kept until saved, and leaving asks first', async (page, info) => {
  // The sizes run at once, so each has its own member: one's save would leave another nothing to change.
  const as = { '1280x800': 'member', '1440x900': 'learner', '390x844': 'custodian' }[info.project.name], job = `Hawker ${Date.now()}`;
  await open(page, '/profile', { as });
  const field = page.locator('#profile-occupation'), ask = page.locator('.edit-ask');
  await page.locator('#open-edit').click();
  await field.fill(job);
  const out = [];
  await page.getByRole('button', { name: 'Cancel' }).click();
  if (!await ask.isVisible()) out.push('Cancel does not ask');
  await page.getByRole('button', { name: 'Keep editing' }).click();
  await page.goBack();
  await ask.waitFor({ timeout: 5000 }).catch(() => out.push('Back does not ask'));
  await page.getByRole('button', { name: 'Keep editing' }).click();
  if (await field.inputValue() !== job) out.push('the change was lost');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await page.locator('.me').waitFor({ timeout: 10000 }).catch(() => out.push('Save does not go back to the profile'));
  await page.reload();
  await page.locator('.me', { hasText: job }).waitFor({ timeout: 10000 }).catch(() => out.push('the change was not saved'));
  fail(out);
});
