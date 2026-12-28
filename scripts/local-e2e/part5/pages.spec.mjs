// Part 5, items 1, 2, 7 (three pages answer 200) and 8.
import { test, one, check, fail, notAsked, open, openMode, startMode, settle, flip, NESTED, MODES, ROUTES } from './helpers.mjs';

const nested = async (page, where) => fail(await page.evaluate(([sel, w]) => {
  const all = [...document.querySelectorAll(sel)];
  return all.length ? [`${all.length} nested ${w}: ${[...new Set(all.map(e => `"${(e.innerText || e.getAttribute('aria-label') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 30)}"`))].slice(0, 3).join(', ')}`] : [];
}, [NESTED, where]));

for (const path of ['/', '/dictionary', '/associations', '/community', '/about']) {
  one(`5.1 no nested controls: ${path}`, async page => { await open(page, path); await nested(page, 'on the page'); });
}
one('5.1 no nested controls: /welcome', async page => {
  await open(page, '/welcome'); await nested(page, 'on step 1');
  await page.locator('main').getByRole('button', { name: /hokkien/i }).first().click();
  await settle(page); await nested(page, 'on step 2');
});
one('5.1 no nested controls: /singlish', async page => {
  await open(page, '/singlish'); await nested(page, 'on the flashcards');
  await page.getByRole('button', { name: /look up|smart search/i }).first().click();
  await settle(page); await nested(page, 'in the search');
});
for (const [name, mode] of MODES) {
  one(`5.1 no nested controls: /learn/hokkien, ${name}`, async page => {
    await openMode(page, mode); await nested(page, 'before starting');
    await startMode(page); await nested(page, 'while playing');
  });
}

const copy = async page => {
  const text = await page.evaluate(() => document.body.innerText);
  fail(['Custodiansfocus', 'Raphael ,', 'very_common', 'phrase s'].filter(s => text.includes(s)).map(s => `found "${s}" in "${text.slice(Math.max(0, text.indexOf(s) - 25), text.indexOf(s) + 30).replace(/\s+/g, ' ')}"`));
};

for (const { path, status, as } of ROUTES) {
  const label = `${path}${as ? ` (signed in, ${as})` : ''}`;
  test(label, async ({ page }, info) => {
    let missing = null;
    await open(page, path, { status, as }).catch(e => { missing = e; });
    const row = (title, fn) => check(page, info, `${title}: ${label}`, async () => { if (missing) throw missing; await fn(); });
    await row('5.2 one main, one h1 with text', async () => {
      const { mains, h1s } = await page.evaluate(() => ({ mains: document.querySelectorAll('main').length, h1s: [...document.querySelectorAll('h1')].map(h => h.innerText.trim()) }));
      fail([mains !== 1 && `${mains} <main>`, h1s.length !== 1 && `${h1s.length} <h1>${h1s.length ? `: ${h1s.join(' / ')}` : ''}`, h1s.length === 1 && !h1s[0] && 'the <h1> is empty']);
    });
    await row('5.8 no broken copy', () => copy(page));
    await row('5.6 main buttons are 44px tall', async () => {
      if (info.project.name !== '390x844') notAsked('the spec asks this at 390x844');
      fail(await page.locator('.btn-primary, .btn-ink, .entry-tool--record').evaluateAll(els => [...new Set(els.filter(e => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().height < 43.99)
        .map(e => `"${e.innerText.trim().replace(/\s+/g, ' ').slice(0, 32)}" ${e.getBoundingClientRect().height.toFixed(1)}px`))]));
    });
  });
}
for (const [name, mode] of MODES) {
  one(`5.8 no broken copy: /learn/hokkien, ${name}`, async page => {
    await openMode(page, mode); await copy(page); await startMode(page); await copy(page);
    if (/flashcards|reverse|review/.test(mode)) { await flip(page); await copy(page); }
  });
}

for (const path of ['/privacy', '/terms', '/how-we-write']) {
  one(`5.7 answers 200: ${path}`, async page => {
    const res = await page.request.get(path, { maxRedirects: 0 });
    fail(res.status() !== 200 && `answered ${res.status()}`);
  });
}
