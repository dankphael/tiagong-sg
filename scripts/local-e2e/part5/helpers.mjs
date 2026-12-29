import { readFileSync } from 'node:fs';
import { test as base } from '@playwright/test';

export const WORD = 's_15ema1b'; // lí-hó 你好, the word the prescription names
export const NESTED = 'button button, [role="button"] button, a button, button a';
export const DIALECTS = ['hokkien', 'teochew', 'cantonese', 'hakka', 'hainanese'];
const root = new URL('../../../', import.meta.url);

// The seven modes: ?mode= opens one, `start` begins it where it has a start screen.
export const MODES = [
  ['Flashcards', 'flashcards'], ['Story Quiz', 'situational-quiz'], ['Fill in Blank', 'completing-sentence'],
  ['Speed Round', 'speed-round'], ['Daily', 'daily-challenge'], ['Reverse Cards', 'reverse-cards'], ['Review', 'review'],
];

// "Every route" for the landmark and copy checks. 404 is the one page that
// isn't a 200. `as` is a made-up person to sign in as.
export const ROUTES = [
  '/', '/welcome', '/learn', ...DIALECTS.map(d => `/learn/${d}`), '/dictionary', `/dictionary?word=${WORD}`, '/singlish',
  '/associations', '/community', '/community/leaderboard', '/community/people', '/community/people?show=sinsehs', '/about',
  '/contribute', '/profile', '/signin', '/family', '/privacy', '/terms', '/how-we-write', '/member/<code>', '/member/2', '/sprint', '/sprint/hokkien',
  `/record/${WORD}`, `/word/fdb18a9d-72fd-4293-bc84-826a97b4a584`, '/delete-account', '/offline', '/check',
].map(path => ({ path })).concat(
  [{ path: '/no-such-page', status: 404 }],
  ['/contribute', '/profile', '/messages', '/community/people', '/member/3'].map(path => ({ path, as: 'member' })),
  [{ path: '/custodian', as: 'custodian' }],
  ['member', 'learner'].map(as => ({ path: '/', as })),
);

// Nothing leaves this computer: any request to another address is dropped.
export const test = base.extend({
  page: async ({ page, baseURL }, provide) => {
    await page.route(u => u.origin !== baseURL && !['data:', 'blob:'].includes(u.protocol), r => r.abort());
    await provide(page);
  },
});

// Records one assertion as a row. A failure doesn't stop the test, so Chrome
// isn't restarted for each one and the rest of the page is still checked.
class NotAsked extends Error {}
export const notAsked = why => { throw new NotAsked(why); };
export async function check(page, info, title, fn) {
  let status = 'pass', why = '';
  try { await fn(); } catch (e) {
    status = e instanceof NotAsked ? 'n/a' : 'FAIL';
    why = e.message.replace(/\u001b\[[0-9;]*m/g, '').split('\n').slice(0, 3).join(' ').slice(0, 500);
    if (status === 'FAIL') await page.screenshot({ path: `${process.env.PART5_OUT}/shots/${title.replace(/[^a-z0-9]+/gi, '-').slice(0, 80)}-${info.project.name}.png` }).catch(() => {});
  }
  info.annotations.push({ type: 'row', description: JSON.stringify({ title, status, why }) });
}
export const one = (title, fn) => test(title, async ({ page }, info) => check(page, info, title, () => fn(page, info)));

export function fail(problems) {
  const list = [problems].flat().filter(Boolean);
  if (list.length) throw new Error(list.slice(0, 6).join('; ') + (list.length > 6 ? `; and ${list.length - 6} more` : ''));
}

export async function open(page, path, { status = 200, as } = {}) {
  if (as) {
    const tokens = JSON.parse(process.env.PART5_TOKENS);
    await page.addInitScript(t => localStorage.setItem('auth_token', t), tokens[as]);
  }
  const res = await page.goto(path.replace('<code>', process.env.PART5_MEMBER), { waitUntil: 'load' });
  if (res.status() !== status) fail(`${path} answered ${res.status()}, not ${status}`);
  await settle(page);
}

// Data loaded and drawn: no requests for half a second, then two frames.
export async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 15_000 });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
}

export const openMode = (page, mode) => open(page, `/learn/hokkien?mode=${mode}`);
export async function startMode(page) {
  const start = page.locator('main').getByRole('button', { name: /^(start|begin|practi[sc]e again)\b(?! with)/i }).first();
  if (await start.isVisible().catch(() => false)) { await start.click(); await page.waitForTimeout(300); }
}

// Turns a card over: the button under it where there is one, else the card.
export async function flip(page) {
  const main = page.locator('main');
  const button = main.getByRole('button', { name: /^show the /i }).first();
  if (await button.isVisible()) await button.click();
  else await main.locator('.flashcard-shell .flashcard-face:not([aria-hidden="true"]), .flashcard-shell').first().click({ position: { x: 40, y: 60 } });
  await page.waitForTimeout(900);
}

// The built-in phrases, to check that a card's front and back belong together.
export async function hokkienPairs() {
  const src = readFileSync(new URL('src/data/staticData.js', root), 'utf8').replace(/^import .*$/gm, '');
  const { lessons } = await import('data:text/javascript,' + encodeURIComponent(src));
  const pairs = Object.values(lessons.hokkien).flat().map(p => ({ english: p.meaning, phrase: p.phrase, hanzi: p.chinese }));
  const dict = JSON.parse(readFileSync(new URL('public/dictionary.json', root), 'utf8'));
  const words = Object.values(dict).find(Array.isArray).filter(w => w.dialect === 'hokkien');
  for (const w of words) for (const d of w.definitions || []) pairs.push({ english: d.english, phrase: w.headword.romanized, hanzi: w.headword.traditional });
  return pairs;
}

// In-page tools. Contrast: every piece of visible text under `els`, against
// the worst colour that can be behind it (every stop of a gradient counts).
export async function addTools(page) {
  await page.evaluate(() => {
    const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    const rgba = c => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
    const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const COLOUR = /(?:rgba?|hsla?|color|oklab|oklch|color-mix)\((?:[^()]|\([^()]*\))*\)|#[0-9a-f]{3,8}/gi;
    function behind(el) {
      let layers = [];
      for (let e = el; e; e = e.parentElement) {
        const s = getComputedStyle(e), here = [];
        if (s.backgroundImage.includes('gradient')) here.push(...(s.backgroundImage.match(COLOUR) || []).map(rgba));
        const flat = rgba(s.backgroundColor);
        if (flat[3] > 0) { if (here.length) layers.push(here.map(c => over(c, flat).slice(0, 3).concat(Math.max(c[3], flat[3])))); else layers.push([flat]); }
        else if (here.length) layers.push(here);
        if (layers.length && layers.at(-1).every(c => c[3] >= 0.999)) break;
      }
      let base = [[255, 255, 255, 1]];
      for (const l of layers.reverse()) base = l.flatMap(c => base.map(b => over(c, b)));
      return base;
    }
    const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
    window.P5 = {
      visible, lum,
      texts(rootEl) {
        const out = [], w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) {
          const el = w.currentNode.parentElement, text = w.currentNode.textContent.trim();
          if (!text || !visible(el) || el.closest('.sr-only')) continue;
          const s = getComputedStyle(el), bgs = behind(el), fg = rgba(s.color);
          const px = parseFloat(s.fontSize), large = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700);
          out.push({ text: text.slice(0, 40), color: s.color, large, ratio: Math.min(...bgs.map(b => ratio(over(fg, b), b))), dark: Math.max(...bgs.map(lum)) < 0.03 });
        }
        return out;
      },
      rect: el => { const { left, right, top, bottom, width, height } = el.getBoundingClientRect(); return { left, right, top, bottom, width, height }; },
      // Fully on screen, and nothing else is drawn over its middle or corners.
      covered(el) {
        const r = el.getBoundingClientRect(), i = 6;
        if (r.top < 0 || r.left < 0 || r.bottom > innerHeight + 0.5 || r.right > innerWidth + 0.5) return `runs off the screen (top ${Math.round(r.top)}, bottom ${Math.round(r.bottom)} of ${innerHeight})`;
        for (const [x, y] of [[(r.left + r.right) / 2, (r.top + r.bottom) / 2], [r.left + i, r.bottom - i], [r.right - i, r.bottom - i], [r.left + i, r.top + i], [r.right - i, r.top + i]]) {
          const at = document.elementFromPoint(x, y);
          if (at && !el.contains(at) && !at.contains(el)) return `covered by ${at.tagName.toLowerCase()}.${String(at.className?.baseVal ?? at.className).slice(0, 40)}`;
        }
        return '';
      },
    };
  });
}
