// The round table of dialects on /learn: on a computer, and the plain list everywhere else.
import { one, fail, notAsked, open, startMode } from '../part5/helpers.mjs';
import { LARGEST } from './tools.mjs';

const NAMES = ['Hokkien', 'Cantonese', 'Teochew', 'Hakka', 'Hainanese']; // in the table's order
const SEALS = ['福', '广', '潮', '客', '海'];
const onTable = info => { if (!/^(1280x800|1440x900)$/.test(info.project.name)) notAsked('phones and tablets have the list'); };
const dish = (page, name) => page.getByRole('group', { name: 'Dialects' }).getByRole('button', { name, exact: true });
const go = page => page.locator('.susan').getByRole('link');
// What the table shows once it has stopped: every part must agree.
async function expectChosen(page, name, how) {
  await page.waitForTimeout(850);
  const s = await page.evaluate(() => {
    const table = document.querySelector('.susan-table'), t = table.getBoundingClientRect(), on = [...document.querySelectorAll('.susan-dish[aria-pressed="true"]')], d = on[0].getBoundingClientRect();
    return { on: on.map(e => e.innerText.trim()), h2: [...document.querySelectorAll('.susan h2')].filter(e => e.checkVisibility({ visibilityProperty: true })).map(e => e.innerText.split(' ')[0]), seal: document.querySelector('.susan-hub').innerText,
      right: d.x + d.width / 2 > t.x + t.width * 0.8 && Math.abs(d.y + d.height / 2 - t.y - t.height / 2) < 2,
      upright: [...document.querySelectorAll('.susan-dish')].every(e => { const m = new DOMMatrix(getComputedStyle(e).transform); return Math.abs(m.b) < 0.01 && m.a > 0.99; }) };
  });
  const links = await go(page).count(), href = links === 1 ? await go(page).getAttribute('href') : '';
  return [s.on.join() !== name && `${how}: ${s.on} is chosen, not ${name}`, s.h2.join() !== name && `${how}: the text is about ${s.h2}`, s.seal !== SEALS[NAMES.indexOf(name)] && `${how}: the middle shows ${s.seal}`,
    !s.right && `${how}: ${name} did not stop beside the text`, !s.upright && `${how}: a dish is tilted`, links !== 1 && `${how}: ${links} links beside the table`, !href.startsWith(`/learn/${name.toLowerCase()}`) && `${how}: Start goes to ${href}`];
}
const said = page => page.locator('.susan [aria-live]').innerText();

one('learn table: one version for each kind of screen', async (page, info) => {
  await open(page, '/learn');
  const table = await page.locator('.susan').isVisible(), list = await page.locator('.learn-list').isVisible(), computer = /^(1280|1440)/.test(info.project.name);
  const links = await page.locator('main').getByRole('link', { name: /Start/ }).count(), dishes = await page.getByRole('button', { name: 'Hakka', exact: true }).count();
  fail([table !== computer && `the table is ${table ? '' : 'not '}shown`, list === computer && `the list is ${list ? '' : 'not '}shown`, links !== (computer ? 1 : 5) && `${links} Start links`, dishes !== (computer ? 1 : 0) && `${dishes} dishes for a screen reader`]);
});

one('learn table: click, the two buttons and the arrow keys', async (page, info) => {
  onTable(info); await open(page, '/learn');
  const bad = [...await expectChosen(page, 'Hokkien', 'at first')];
  if (await said(page)) bad.push('it speaks before anyone touches it');
  await dish(page, 'Hakka').click(); bad.push(...await expectChosen(page, 'Hakka', 'click'));
  if (await said(page) !== 'Hakka, from Guangdong & Fujian') bad.push(`it says "${await said(page)}"`);
  await page.getByRole('button', { name: 'Next dialect' }).click(); bad.push(...await expectChosen(page, 'Hainanese', 'Next'));
  await page.getByRole('button', { name: 'Next dialect' }).click(); bad.push(...await expectChosen(page, 'Hokkien', 'Next, all the way round'));
  await page.getByRole('button', { name: 'Previous dialect' }).click(); bad.push(...await expectChosen(page, 'Hainanese', 'Previous'));
  await dish(page, 'Teochew').focus(); await page.keyboard.press('Enter'); bad.push(...await expectChosen(page, 'Teochew', 'Enter'));
  for (const [key, name] of [['ArrowRight', 'Hakka'], ['ArrowDown', 'Hainanese'], ['ArrowLeft', 'Hakka'], ['ArrowUp', 'Teochew']]) {
    await page.keyboard.press(key); bad.push(...await expectChosen(page, name, key));
    if (await page.evaluate(() => document.activeElement.innerText.trim()) !== name) bad.push(`${key}: the focus is not on ${name}`);
    if (await said(page)) bad.push(`${key}: the name is said twice`);
  }
  if (await dish(page, 'Teochew').evaluate(e => getComputedStyle(e).outlineStyle) !== 'solid') bad.push('no focus ring on the dish');
  fail(bad);
});

one('learn table: drag to spin, and leave the page alone', async (page, info) => {
  onTable(info); await open(page, '/learn');
  const b = await page.locator('.susan-table').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2, r = b.width * 0.33, bad = [];
  const at = deg => [x + r * Math.cos(deg * Math.PI / 180), y + r * Math.sin(deg * Math.PI / 180)];
  const drag = async (from, to) => { await page.mouse.move(...at(from)); await page.mouse.down(); for (let i = 1; i <= 12; i++) await page.mouse.move(...at(from + (to - from) * i / 12)); await page.mouse.up(); };
  await drag(72, 10); bad.push(...await expectChosen(page, 'Cantonese', 'a drag of 62 degrees')); // from one dish, not quite to the next place
  if (!(await said(page)).startsWith('Cantonese')) bad.push(`after a drag it says "${await said(page)}"`);
  await drag(0, 20); bad.push(...await expectChosen(page, 'Cantonese', 'a small drag springs back'));
  await drag(30, 174); bad.push(...await expectChosen(page, 'Hainanese', 'two places back'));
  await dish(page, 'Teochew').click(); bad.push(...await expectChosen(page, 'Teochew', 'a click after a drag'));
  // A drag from outside, over the table.
  await page.mouse.move(b.x + b.width + 40, b.y + 10); await page.mouse.down(); await page.mouse.move(x, y - r, { steps: 6 }); await page.mouse.move(x - r, y, { steps: 6 }); await page.mouse.up();
  bad.push(...await expectChosen(page, 'Teochew', 'a drag from outside'));
  // The wheel over the table belongs to the page.
  await page.mouse.move(x, y - r); await page.mouse.wheel(0, 300); await page.waitForTimeout(400);
  if (!await page.evaluate(() => scrollY)) bad.push('the wheel over the table does not scroll the page');
  bad.push(...await expectChosen(page, 'Teochew', 'scrolling'));
  fail(bad);
});

one('learn table: ?mode= opens that game', async (page, info) => {
  onTable(info); await open(page, '/learn?mode=speed-round'); const bad = [];
  for (const name of NAMES) {
    await dish(page, name).click(); await page.waitForTimeout(100);
    const href = await go(page).getAttribute('href'), text = await go(page).innerText();
    if (href !== `/learn/${name.toLowerCase()}?mode=speed-round` || !/^Start Speed Round/.test(text)) bad.push(`${name}: "${text}" goes to ${href}`);
  }
  if (await page.getByRole('status').filter({ hasText: 'Pick a dialect to start Speed Round' }).count() !== 1) bad.push('the line about the game is not there once');
  await dish(page, 'Teochew').click(); await go(page).click(); await page.waitForURL('**/learn/teochew?mode=speed-round'); await startMode(page);
  if (!await page.locator('main .answer-grid').count()) bad.push('Speed Round did not start');
  // Only Hokkien and Cantonese have stories; the others start as usual.
  await open(page, '/learn?mode=story-quiz'); await dish(page, 'Hakka').click(); await page.waitForTimeout(100);
  if (await go(page).getAttribute('href') !== '/learn/hakka') bad.push(`Story Quiz sends Hakka to ${await go(page).getAttribute('href')}`);
  fail(bad);
});

one('learn table: starts on your own dialect, without spinning there', async (page, info) => {
  onTable(info);
  await page.addInitScript(() => localStorage.setItem('tiagong_guest_progress', JSON.stringify({ lastDialect: 'hakka', completedCategories: { 'hakka-greetings': true }, knownCards: {} })));
  await open(page, '/learn'); const bad = await expectChosen(page, 'Hakka', 'at first');
  if (!/^Continue where you left off/.test(await go(page).innerText())) bad.push(`the button says "${await go(page).innerText()}"`);
  if (await said(page)) bad.push('it speaks before anyone touches it');
  if (await page.locator('.susan-table.is-live').count()) bad.push('it spins by itself');
  fail(bad);
});

one('learn table: reduced motion, no JavaScript, and room for all of it', async (page, info) => {
  onTable(info); const bad = [];
  await page.emulateMedia({ reducedMotion: 'reduce' }); await open(page, '/learn'); await dish(page, 'Teochew').click();
  const y = await dish(page, 'Teochew').evaluate(e => new Promise(r => requestAnimationFrame(() => { const d = e.getBoundingClientRect(), t = e.parentElement.getBoundingClientRect(); r(Math.abs(d.y + d.height / 2 - t.y - t.height / 2)); })));
  if (y > 2) bad.push('with reduced motion it still spins');
  for (const scale of ['1', '1.45']) {
    if (scale !== '1') await page.addInitScript(LARGEST);
    await open(page, '/learn');
    if (!await page.locator('.susan').isVisible()) { bad.push(`text ${scale}: no table`); continue; }
    for (const name of NAMES) {
      await dish(page, name).click(); await page.waitForTimeout(60);
      const low = await page.evaluate(() => Math.max(...[...document.querySelectorAll('.susan-table, .susan-side')].map(e => e.getBoundingClientRect().bottom)) - innerHeight);
      if (low > 0) bad.push(`text ${scale}, ${name}: ${Math.round(low)}px below the screen`);
    }
  }
  const context = await page.context().browser().newContext({ javaScriptEnabled: false, viewport: info.project.use.viewport });
  try {
    const p = await context.newPage(); await p.goto(process.env.PART5_URL + '/learn');
    const links = await p.locator('main a[href^="/learn/"]').evaluateAll(a => a.filter(e => e.checkVisibility()).length);
    if (links !== 5) bad.push(`${links} of 5 links without JavaScript`);
    if (await p.locator('.susan').isVisible()) bad.push('the table shows without JavaScript');
  } finally { await context.close(); }
  fail(bad);
});
