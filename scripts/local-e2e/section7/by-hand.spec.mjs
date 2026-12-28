// The checks the spec asks a person to make, as measurements.
import { one, fail, notAsked, open, openMode, startMode, flip, hokkienPairs, ROUTES, WORD } from '../part5/helpers.mjs';
import { cutOff, seams, boxesIn, hiddenControls, seeAll, movement } from './tools.mjs';

const is = (info, ...sizes) => sizes.includes(info.project.name);
const only = (info, why, ...sizes) => { if (!is(info, ...sizes)) notAsked(why); };
const THREE = ['1280x800', '1440x900', '390x844'];

for (const [path, first, what] of [['/dictionary', 'main article', 'entry'], ['/learn/hokkien', '.flashcard-shell', 'card']]) {
  one(`by hand: ${path}: the first ${what} starts within 260px`, async (page, info) => {
    only(info, 'asked at the three main sizes', ...THREE);
    await open(page, path);
    const el = page.locator(first).first(); await el.waitFor({ timeout: 8000 }).catch(() => fail(`no ${what} found`));
    const y = await el.evaluate(e => e.getBoundingClientRect().top + scrollY);
    fail(y > 260 && `it starts at ${Math.round(y)}px`);
  });
}

for (const path of ['/dictionary', '/associations', '/community', '/about']) {
  one(`by hand: ${path}: text is at least 350px wide`, async (page, info) => {
    only(info, 'asked at 390x844', '390x844');
    await open(page, path);
    const r = await page.evaluate(() => {
      const inner = e => { const s = getComputedStyle(e); return e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); };
      const entries = [...document.querySelectorAll('main article')].filter(e => e.checkVisibility());
      const prose = [...document.querySelectorAll('main p')].filter(e => e.checkVisibility() && e.textContent.trim().length >= 80 && !e.closest('article'));
      return [...entries, ...prose].map(e => ({ w: Math.round(inner(e)), t: e.textContent.trim().slice(0, 30) }));
    });
    if (!r.length) fail('no entry or paragraph found to measure');
    const bad = r.filter(x => x.w < 350);
    fail(bad.length && `${bad.length} of ${r.length} are narrower; the narrowest is ${Math.min(...bad.map(b => b.w))}px ("${bad.sort((a, b) => a.w - b.w)[0].t}")`);
  });
}

one('by hand: /: Sign in is painted before any script runs', async (page, info) => {
  only(info, 'asked on desktop', '1280x800', '1440x900');
  const context = await page.context().browser().newContext({ javaScriptEnabled: false, viewport: info.project.use.viewport, baseURL: info.project.use.baseURL });
  try {
    const p = await context.newPage(); await p.goto(process.env.PART5_URL + '/');
    const b = p.locator('header, nav').getByText(/^\s*sign in\s*$/i).first();
    if (!await b.isVisible().catch(() => false)) fail('there is no visible Sign in in the first paint');
    const r = await b.boundingBox(), opacity = await b.evaluate(e => { let o = 1; for (; e; e = e.parentElement) o *= getComputedStyle(e).opacity; return o; });
    fail([opacity < 0.99 && `it is ${opacity} opaque`, (r.y > 64 || r.x < info.project.use.viewport.width * 0.7) && `it is at ${Math.round(r.x)}, ${Math.round(r.y)}, not top right`]);
  } finally { await context.close(); }
});

for (const { path, as, status } of ROUTES.filter(r => !r.as)) {
  one(`by hand: ${path}: one Sign in, and the footer clears the bottom bar`, async (page, info) => {
    only(info, 'asked at 390x844', '390x844');
    await open(page, path, { as, status });
    const n = await page.evaluate(() => [...document.querySelectorAll('a, button')].filter(e => /^sign in( →)?$/i.test(e.innerText.trim().split('\n')[0]) && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).length);
    await seeAll(page);
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await page.waitForTimeout(200);
    const r = await page.evaluate(() => {
      const bar = document.querySelector('.tabbar'), foot = document.querySelector('footer'); if (!bar?.checkVisibility() || !foot?.checkVisibility()) return null;
      const w = document.createTreeWalker(foot, NodeFilter.SHOW_TEXT); let last = 0;
      while (w.nextNode()) if (w.currentNode.textContent.trim() && w.currentNode.parentElement.checkVisibility()) { const x = document.createRange(); x.selectNodeContents(w.currentNode); last = Math.max(last, x.getBoundingClientRect().bottom); }
      return { last, bar: bar.getBoundingClientRect().top };
    });
    fail([n > 1 && `${n} Sign in controls`, r && r.last > r.bar && `the footer's last line ends at ${Math.round(r.last)}, the bar starts at ${Math.round(r.bar)}`]);
  });
}

one('by hand: the paper background has no joins', async (page, info) => {
  only(info, 'asked at the three main sizes', ...THREE);
  await open(page, '/privacy'); fail(await seams(page));
});

one('by hand: /associations has 14 phone links and a WhatsApp link', async (page, info) => {
  only(info, 'asked at the three main sizes', ...THREE);
  await open(page, '/associations');
  const tel = await page.locator('a[href^="tel:"]').count(), wa = await page.locator('a[href^="https://wa.me/"]').count();
  fail([tel < 14 && `${tel} phone links`, wa < 1 && 'no WhatsApp link']);
});

one('by hand: a turned flashcard shows everything', async page => {
  await openMode(page, 'flashcards'); await flip(page);
  const shell = page.locator('.flashcard-shell').first(); if (!await shell.count()) fail('no card found');
  const r = await shell.evaluate(s => ({ text: s.innerText, inner: [...s.querySelectorAll('*')].filter(e => /auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2 && e.clientHeight > 2 && !e.closest('[aria-hidden="true"], .sr-only')).map(e => String(e.className).slice(0, 30)) }));
  fail([!/example/i.test(r.text) && 'no example on the back', !/hear/i.test(r.text) && 'no Hear button', ...r.inner.map(c => `${c} scrolls or cuts off inside the card`), ...await cutOff(page, '.flashcard-shell')]);
});
one('by hand: Start Speed Round starts question 1', async page => {
  await openMode(page, 'speed-round');
  const start = page.locator('main').getByRole('button', { name: /start speed round/i }); if (!await start.count()) fail('no Start Speed Round button');
  await start.first().click(); await page.waitForTimeout(400);
  const t = await page.locator('main').innerText();
  fail([!/question\s*1\b|\b1\s*(\/|of)\s*\d+/i.test(t) && 'question 1 did not appear', await start.count() && 'the start screen is still there']);
});
one('by hand: Reverse Cards shows the English first', async page => {
  await openMode(page, 'reverse-cards'); await startMode(page);
  const front = (await page.locator('main').innerText()).split('\n').map(s => s.trim()), hits = (await hokkienPairs()).filter(p => front.includes(p.english));
  fail([!hits.length && 'no English meaning on the front', hits.some(p => front.includes(p.phrase)) && 'the front already gives the answer']);
});

const drawer = async (page, d) => {
  await d.waitFor({ timeout: 8000 }).catch(() => fail('it did not open')); await page.waitForTimeout(500);
  const boxes = await boxesIn(d);
  fail([boxes.length && `${boxes.length} boxes inside: ${boxes.slice(0, 5).join(', ')}`, ...await hiddenControls(page, d)]);
};
one('by hand: the open word has no boxes inside and every control shows', async page => { await open(page, `/dictionary?word=${WORD}`); await drawer(page, page.getByRole('dialog').first()); });
// The owner's choice, 28 December 2026: a word opens in the middle of the page, not in a side drawer.
const wordWindow = async (page, how) => {
  const d = page.getByRole('dialog').first();
  await d.waitFor({ timeout: 8000 }).catch(() => fail(`${how}: it did not open`)); await page.waitForTimeout(400);
  const bad = [], b = await d.boundingBox(), { width: W, height: H } = page.viewportSize();
  if (Math.abs(b.x + b.width / 2 - W / 2) > 1 || Math.abs(b.y + b.height / 2 - H / 2) > 1) bad.push(`${how}: not in the middle`);
  if (b.width > 641 || b.x < 8 || b.y < 8 || (W >= 768 && b.height > H * 0.88 + 1)) bad.push(`${how}: ${Math.round(b.width)}x${Math.round(b.height)} is too large`);
  for (const end of [false, true]) {
    await d.locator('.drawer-body').evaluate((e, end) => { e.scrollTop = end ? e.scrollHeight : 0; }, end);
    for (const name of [/^close$/i, /^hear it/i, /^record it$/i]) {
      const r = await d.getByRole('button', { name }).last().evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { in: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && e.contains(at), cut: e.scrollWidth > e.clientWidth + 1 }; });
      if (!r.in || r.cut) bad.push(`${how}: ${name} is ${r.cut ? 'cut off' : 'not in view'}${end ? ' after scrolling' : ''}`);
    }
  }
  return bad;
};
one('by hand: a word opens in the middle by tap, keyboard and link, and closes every way', async page => {
  const bad = [], d = page.getByRole('dialog'), gone = async how => { await page.waitForTimeout(400); if (await d.count() || /word=/.test(page.url())) bad.push(`${how} did not close it`); if (!/\/dictionary/.test(page.url())) bad.push(`${how} left the dictionary`); };
  await open(page, '/dictionary'); const word = page.locator('.entry .card-open').nth(1); await word.waitFor();
  const back = async how => { if (!await word.evaluate(e => e === document.activeElement)) bad.push(`${how}: focus did not go back to the card`); };
  await word.click(); bad.push(...await wordWindow(page, 'tap'));
  if (!/word=/.test(page.url())) bad.push('the address has no ?word=');
  await page.keyboard.press('Escape'); await gone('Escape'); await back('Escape');
  await word.focus(); await page.keyboard.press('Enter'); bad.push(...await wordWindow(page, 'keyboard'));
  await d.getByRole('button', { name: 'Close' }).click(); await gone('the x'); await back('the x');
  await word.click(); await d.waitFor(); await page.goBack(); await gone('Back');
  await word.click(); await d.waitFor(); await page.mouse.click(4, 4); await gone('a tap outside');
  await open(page, `/dictionary?word=${WORD}`); bad.push(...await wordWindow(page, 'link'));
  await d.getByRole('button', { name: 'Close' }).click(); await gone('the x, after a link');
  fail(bad);
});
one('by hand: the filter sheet has no boxes inside and every control shows', async (page, info) => {
  only(info, 'phones only: wider screens have the filters beside the list', '390x844', '360-largest');
  await open(page, '/dictionary'); await page.locator('main').getByRole('button', { name: /^filters/i }).first().click();
  await drawer(page, page.locator('[role="dialog"]:visible, #dictionary-filters:visible').first());
});

for (const [path, as] of [['/'], ['/', 'member'], ['/', 'learner'], ['/dictionary']]) one(`network: ${path}${as ? ` (signed in, ${as})` : ''}: the layout moves less than 0.05`, async (page, info) => {
  only(info, 'asked at the three main sizes', ...THREE);
  const { sum, m } = await movement(page, path, as);
  fail(sum >= 0.05 && `${sum.toFixed(3)}, mostly ${String(m.sort((a, b) => b[0] - a[0])[0][1]).slice(0, 120)}`);
});
