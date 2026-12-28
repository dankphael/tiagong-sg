// Every page, one load each: the gate script, what the network did, whether
// anything is cut off, and a full-page picture.
import { mkdirSync, readFileSync } from 'node:fs';
import { test, check, fail, notAsked, open, settle, startMode, ROUTES, MODES } from '../part5/helpers.mjs';
import { LARGEST, seeAll, cutOff } from './tools.mjs';

// Exactly the script in the spec. Never edit it.
const GATE = `(${readFileSync(new URL('gate.js.txt', import.meta.url), 'utf8').trim()})()`;
const PAGES = [
  ...ROUTES, { path: '/404', status: 404 },
  ...MODES.map(([, mode]) => ({ path: `/learn/hokkien?mode=${mode}` })),
  { path: '/learn/hokkien?mode=speed-round', name: '/learn/hokkien speed round, first question', then: startMode },
];
const RULES = {
  PASS_nested: ['no button inside a button', 'nestedInteractive'], PASS_noPureWhiteCards: ['no pure white boxes', 'pureWhiteBoxes'],
  PASS_noBloatedRadius: ['no corners of 14px or more', 'bloatedRadiusCards'], PASS_noPillCTAs: ['no pill buttons', 'pillCTAs'],
  PASS_noGhostOpacity: ['nothing faded', 'ghostSections'], PASS_noRecycledSignboard: ['no wooden signboard', 'woodSignboards'],
  PASS_landmarks: ['one main, one h1 with text', 'mainCount'], PASS_copy: ['no broken copy', 'badCopy'],
};

for (const p of PAGES) {
  const name = p.name || p.path + (p.as ? ` (signed in, ${p.as})` : '');
  test(`${name} `, async ({ page }, info) => {
    const size = info.project.name, large = size.endsWith('-largest');
    const missing = new Set(), dropped = [], widths = new Set();
    page.on('response', r => { const u = new URL(r.url()); if (r.status() === 404 && u.pathname !== p.path) missing.add(u.pathname); });
    page.on('requestfailed', r => { if (r.url().includes('_rsc=')) dropped.push(r.url()); });
    if (large) await page.addInitScript(LARGEST);

    let answered = true, early;
    await check(page, info, `network: ${name}: opens`, async () => {
      answered = false;
      page.once('load', async () => { early = page.evaluate(GATE).catch(() => null); });
      await open(page, p.path, p); if (p.then) { await p.then(page); await settle(page); }
      answered = true;
    });
    if (answered && !large) {
      const r = await page.evaluate(GATE);
      for (const [key, [title, count]] of Object.entries(RULES)) await check(page, info, `gate: ${name}: ${title}`, () => {
        const seen = [].concat(r[count]).join(', ');
        fail(r[key] !== true && `${count} ${seen}${key === 'PASS_landmarks' ? `, h1 "${r.h1Text}"` : ''}`);
      });
      const first = await early;
      await check(page, info, `by hand: ${name}: nothing faded at the moment it loads`, () => { if (!first) notAsked('the page moved on before it could be read'); fail(!first.PASS_noGhostOpacity && `${first.ghostSections} faded parts`); });
    }
    if (answered) {
      await seeAll(page);
      if (large) await check(page, info, `Largest text: ${name}: nothing cut off, nothing slides sideways`, async () => fail(await cutOff(page)));
      else {
        await check(page, info, `network: ${name}: nothing stays invisible`, async () => fail(await page.evaluate(() => {
          const bad = [...document.querySelectorAll('main *')].filter(e => !e.children.length && e.textContent.trim() && !e.closest('[aria-hidden="true"], .sr-only') && e.checkVisibility() && !e.checkVisibility({ opacityProperty: true }));
          return bad.map(e => `"${e.textContent.trim().slice(0, 30)}"`);
        })));
        await check(page, info, `network: ${name}: small pictures ask for 640 or less`, async () => {
          const seen = await page.evaluate(() => [...document.images].map(i => ({ shown: i.getBoundingClientRect().width, w: Number(new URL(i.currentSrc || 'x:/', location.href).searchParams.get('w')), src: decodeURIComponent(i.currentSrc).split('/').pop().split('&')[0] })).filter(i => i.w && i.shown > 0 && i.shown <= 220));
          if (!seen.length) notAsked('no resized picture is shown at 220px or less');
          for (const i of seen) widths.add(i.w);
          fail(seen.filter(i => i.w > 640).map(i => `${i.src} is ${Math.round(i.shown)}px wide but asks for w=${i.w}`));
        });
      }
      const dir = `${process.env.PART5_OUT}/pages/${size}`; mkdirSync(dir, { recursive: true });
      // Only a picture for people to look at: five long pages drawn at once can take over 8 seconds.
      await page.screenshot({ timeout: 30_000, path: `${dir}/${name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'}.png`, fullPage: true, scale: 'css', animations: 'disabled' });
    }
    if (!large) await check(page, info, `network: ${name}: nothing it asks for is missing`, () => fail([...missing].map(m => `${m} answered 404`)));
    if (dropped.length) info.annotations.push({ type: 'row', description: JSON.stringify({ title: `network: ${name}: page previews dropped`, status: 'n/a', why: `${dropped.length} dropped; the spec gives no limit` }) });
  });
}
