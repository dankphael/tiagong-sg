// Part 5, items 3 to 6: first paint, contrast, clipping and touch size.
import { one, fail, notAsked, open, openMode, settle, flip, addTools, WORD } from './helpers.mjs';

const phone = info => info.project.name === '390x844';

one('5.3 Sign in is there on the first paint of /', async page => {
  // Notes every frame from the first one that has the bar, before React runs.
  await page.addInitScript(() => {
    window.frames5 = [];
    const look = () => {
      const bar = document.querySelector('nav[aria-label="Main"], header nav, nav');
      if (bar && window.frames5.length < 60) {
        const el = document.querySelector('.nav-cta') || [...bar.querySelectorAll('a, button')].find(e => /^sign in$/i.test(e.textContent.trim()));
        let opacity = el ? 1 : 0;
        for (let e = el; e; e = e.parentElement) opacity *= Number(getComputedStyle(e).opacity);
        const r = el?.getBoundingClientRect();
        window.frames5.push({ found: !!el, opacity, width: r?.width || 0, shown: !!el && getComputedStyle(el).visibility === 'visible' && r.right <= innerWidth && r.left >= 0 });
      }
      requestAnimationFrame(look);
    };
    look();
  });
  await open(page, '/');
  const frames = await page.evaluate(() => window.frames5);
  const bad = frames.findIndex(f => !f.found || f.opacity !== 1 || f.width < 72 || !f.shown);
  fail([!frames.length && 'the bar was never seen', bad >= 0 && `frame ${bad + 1}: ${JSON.stringify(frames[bad])}`]);
});

one('5.4 contrast: /learn/hokkien dark banner text is 4.5:1', async page => {
  await open(page, '/learn/hokkien'); await addTools(page);
  const dark = (await page.evaluate(() => P5.texts(document.querySelector('main')))).filter(t => t.dark);
  if (!dark.length) notAsked("there is no dark banner on this page to measure (today's version has a light one)");
  fail(dark.filter(t => t.ratio < 4.5).map(t => `"${t.text}" ${t.ratio.toFixed(2)}:1`));
});
one('5.4 contrast: /about "Join the Team" and its 5 cards', async page => {
  await open(page, '/about'); await addTools(page);
  const { eyebrow, cards } = await page.evaluate(() => {
    const e = [...document.querySelectorAll('main *')].find(x => !x.children.length && /^join the team$/i.test(x.textContent.trim()));
    return { eyebrow: e ? P5.texts(e) : [], cards: [...document.querySelectorAll('.monograph-custodians li')].map(c => P5.texts(c)) };
  });
  const low = t => t.ratio < (t.large ? 3 : 4.5);
  fail([!eyebrow.length && 'no "Join the Team" line', cards.length !== 5 && `${cards.length} cards, not 5`, ...[...eyebrow, ...cards.flat()].filter(low).map(t => `"${t.text}" ${t.ratio.toFixed(2)}:1`)]);
});
one('5.4 "How to earn Builder points" is not the browser\'s raw blue', async page => {
  await open(page, '/community/leaderboard');
  const link = page.getByRole('link', { name: 'How to earn Builder points' });
  if (!await link.count()) fail('the link is missing');
  const colour = await link.first().evaluate(e => getComputedStyle(e).color);
  fail(colour === 'rgb(0, 0, 238)' && `it is ${colour}`);
});

one('5.5 / scrolled to the end: the footer clears the bottom bar', async (page, info) => {
  if (!phone(info)) notAsked('the spec asks this of the phone size only; wider screens have no bottom bar');
  await open(page, '/'); await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const motto = document.createTreeWalker(document.querySelector('footer'), NodeFilter.SHOW_TEXT); let last = null;
    while (motto.nextNode()) if (/language lost|乡音无改/.test(motto.currentNode.textContent)) { const x = document.createRange(); x.selectNodeContents(motto.currentNode); last = Math.max(last ?? 0, x.getBoundingClientRect().bottom); }
    return { footer: document.querySelector('footer').getBoundingClientRect().bottom, bar: document.querySelector('.tabbar').getBoundingClientRect().top, motto: last };
  });
  fail([r.motto == null && 'the motto is missing', !(r.footer <= r.bar || (r.motto <= r.bar && r.motto < 783)) && `footer ends at ${r.footer.toFixed(1)}, motto at ${r.motto?.toFixed(1)}, bar starts at ${r.bar.toFixed(1)}`]);
});

one('5.5 /learn/hokkien flipped card: sounds, example and "Hear pronunciation" fit inside', async page => {
  await openMode(page, 'flashcards');
  // The spec's card is lí-hó, the first one in Greetings.
  await flip(page);
  // Our launch version keeps the sounds behind "More details": open it, the fullest the card gets.
  const more = page.locator('main details summary', { hasText: 'More details' });
  if (await more.count()) { await more.first().click(); await page.waitForTimeout(200); }
  fail(await page.evaluate(() => {
    const shell = document.querySelector('.flashcard-shell'), card = shell || document.querySelector('.flashcard'), out = [];
    if (!shell) out.push('there is no .flashcard-shell');
    if (!card) return out;
    const box = card.getBoundingClientRect();
    const seen = [...card.querySelectorAll('*')].filter(e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !e.closest('[aria-hidden="true"]'));
    const lowest = re => seen.filter(e => re.test(e.textContent) && ![...e.children].some(c => re.test(c.textContent))).at(-1);
    for (const [name, re] of [['the sounds', /\[li˧˥ ho˧˥\]/], ['the example', /Lí-hó!/], ['Hear pronunciation', /Hear pronunciation/]]) {
      const el = lowest(re);
      if (!el) { out.push(`${name}: not on the card`); continue; }
      const r = (el.closest('button') || el).getBoundingClientRect();
      if (r.bottom > box.bottom || r.top < box.top || r.left < box.left || r.right > box.right) out.push(`${name} ends at ${r.bottom.toFixed(0)}, the ${shell ? 'card' : 'old card'} at ${box.bottom.toFixed(0)}`);
    }
    return out;
  }));
});

one(`5.5 /dictionary?word=${WORD}: "Hear it" and "Record it" show without scrolling`, async page => {
  await open(page, `/dictionary?word=${WORD}`); await addTools(page);
  const dialog = page.getByRole('dialog'); await dialog.waitFor();
  const out = [];
  for (const name of [/hear it/i, /record it/i]) {
    const b = dialog.getByRole('button', { name }).or(dialog.getByRole('link', { name })).last();
    if (!await b.count()) { out.push(`${name.source}: missing`); continue; }
    const why = await b.evaluate(e => P5.covered(e)); if (why) out.push(`${name.source}: ${why}`);
  }
  fail(out);
});
one(`5.5 /dictionary?word=${WORD}: scrolling reaches Comment, nothing cut off`, async page => {
  await open(page, `/dictionary?word=${WORD}`); await addTools(page);
  const dialog = page.getByRole('dialog'); await dialog.waitFor();
  const comment = dialog.locator('button, a, h2, h3, h4, input, textarea').filter({ hasText: /comment/i }).last();
  if (!await comment.count()) fail('there is no Comment in the pop-up');
  const look = async state => {
    await dialog.evaluate(d => { for (const e of [d, ...d.querySelectorAll('*')]) if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = e.scrollHeight; });
    await page.waitForTimeout(250);
    const why = await comment.evaluate(e => P5.covered(e)); return why && `Comment ${state}: ${why}`;
  };
  const out = [await look('closed')];
  if (await comment.getAttribute('aria-expanded') === 'false') { await comment.click(); await settle(page); out.push(await look('opened')); }
  fail(out);
});

one('5.5 messages stay 12px inside the screen', async page => {
  await open(page, '/dictionary'); await page.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); });
  // Signed out, Save shows "Sign in to save entries" and stays on the page.
  // ("Suggest an edit" moves to /signin, and a change of page clears the message.)
  await open(page, `/dictionary?word=${WORD}`);
  await page.getByRole('dialog').getByRole('button', { name: /^save|bookmark/i }).first().click();
  const toast = page.locator('.toast-region .toast, .toast-in').first();
  await toast.waitFor({ timeout: 4000 }).catch(() => fail('no message appeared'));
  await page.waitForTimeout(350);
  const r = await toast.evaluate(e => ({ left: e.getBoundingClientRect().left, right: e.getBoundingClientRect().right, wide: innerWidth }));
  fail([r.left < 12 && `left edge at ${r.left}`, r.right > r.wide - 12 && `right edge at ${r.right} of ${r.wide}`]);
});

const short = els => els.filter(e => e.h < 43.99).map(e => `"${e.t}" ${e.h.toFixed(1)}px`);
const heights = loc => loc.evaluateAll(els => els.filter(e => e.checkVisibility({ visibilityProperty: true })).map(e => ({ t: (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 32), h: e.getBoundingClientRect().height })));
one('5.6 word pop-up actions are 44px tall', async (page, info) => {
  if (!phone(info)) notAsked('the spec asks this at 390x844');
  await open(page, `/dictionary?word=${WORD}`);
  const all = await heights(page.getByRole('dialog').locator('button, a'));
  fail([!all.length && 'no actions found', ...short(all)]);
});
one('5.6 footer links are 44px tall', async (page, info) => {
  if (!phone(info)) notAsked('the spec asks this at 390x844');
  await open(page, '/'); const all = await heights(page.locator('footer a'));
  fail([!all.length && 'no footer links', ...short(all)]);
});
one('5.6 /associations contact links are 44px tall', async (page, info) => {
  if (!phone(info)) notAsked('the spec asks this at 390x844');
  await open(page, '/associations');
  const all = await heights(page.locator('main').locator('a[href^="tel:"], a[href*="wa.me"], a[href^="mailto:"], a[href^="http"]'));
  fail([!all.length && 'no contact links', ...short(all)]);
});
one('5.6 /associations has 14 tel: links and a wa.me link', async page => {
  await open(page, '/associations');
  const tel = await page.locator('a[href^="tel:"]').count(), wa = await page.locator('a[href*="wa.me"]').count();
  fail([tel < 14 && `${tel} tel: links`, wa < 1 && 'no wa.me link']);
});
