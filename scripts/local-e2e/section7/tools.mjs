import { open, settle } from '../part5/helpers.mjs';

// Sets the site's Largest text before the page draws, the way A+ does.
export const LARGEST = `localStorage.setItem('tg_text_scale', '1.45')`;

// Scrolls through the page so late pictures load, then back to the top.
export async function seeAll(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight && y < 30000; y += innerHeight) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 40)); }
    scrollTo({ top: 0, behavior: 'instant' });
    await Promise.race([Promise.all([...document.images].map(i => i.complete || new Promise(r => { i.onload = i.onerror = r; }))), new Promise(r => setTimeout(r, 4000))]);
  });
}

// Text that runs past the screen or is hidden by its own box.
export const cutOff = (page, within = 'body') => page.evaluate(sel => {
  const out = new Set(), W = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > W) out.add(`the page is ${document.documentElement.scrollWidth - W}px wider than the screen`);
  const root = document.querySelector(sel), w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const el = w.currentNode.parentElement, text = w.currentNode.textContent.trim();
    if (!text || el.closest('.sr-only, script, style, noscript, option, .skip-link') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const range = document.createRange(); range.selectNodeContents(w.currentNode);
    const rects = [...range.getClientRects()].filter(r => r.width > 1 && r.height > 1); if (!rects.length) continue;
    const t = { left: Math.min(...rects.map(r => r.left)), right: Math.max(...rects.map(r => r.right)), top: Math.min(...rects.map(r => r.top)), bottom: Math.max(...rects.map(r => r.bottom)) };
    let slides = false;
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const s = getComputedStyle(e), b = e.getBoundingClientRect();
      if (b.width <= 2 || b.height <= 2) { slides = true; break; } // screen-reader text
      if (/auto|scroll/.test(s.overflowX) && e.scrollWidth > e.clientWidth) { slides = true; }
      const hidesX = /hidden|clip/.test(s.overflowX) && !slides, hidesY = /hidden|clip/.test(s.overflowY);
      if (hidesX && (t.right > b.right + 1.5 || t.left < b.left - 1.5)) { out.add(`"${text.slice(0, 40)}" is cut off at the side`); break; }
      if (hidesY && (t.bottom > b.bottom + 3 || t.top < b.top - 3)) { out.add(`"${text.slice(0, 40)}" is cut off ${t.bottom > b.bottom + 3 ? 'below' : 'above'}`); break; }
      if (/auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1) break;
      if (s.position === 'fixed') break;
    }
    if (!slides && (t.right > W + 1.5 || t.left < -1.5)) out.add(`"${text.slice(0, 40)}" runs off the screen`);
  }
  return [...out];
}, within);

// Lines in the page background where one tile meets the next. Paints only the
// page's own background, then compares each row and column of pixels with the
// one before it: a join stands out from the usual difference between neighbours.
export async function seams(page) {
  await page.evaluate(() => { document.body.replaceChildren(); document.body.style.minHeight = '1500px'; });
  await page.addStyleTag({ content: '* { animation: none !important; transition: none !important }' });
  await page.waitForTimeout(300);
  const shot = (await page.screenshot({ fullPage: true, scale: 'css' })).toString('base64');
  return page.evaluate(async b64 => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }), g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height, L = (x, y) => { const i = 4 * (y * W + x); return (d[i] + d[i + 1] + d[i + 2]) / 3; };
    const look = (n, m, at, word) => {
      const step = []; for (let a = 1; a < n; a++) { let s = 0; for (let b = 0; b < m; b++) s += Math.abs(at(a, b) - at(a - 1, b)); step.push(s / m); }
      const mid = [...step].sort((p, q) => p - q)[step.length >> 1];
      return step.map((s, i) => [s, i + 1]).filter(([s]) => s > 0.4 && s > mid * 1.8).map(([s, i]) => `${word} at ${i}px (${s.toFixed(1)} against the usual ${mid.toFixed(1)})`);
    };
    return [...look(H, W, (y, x) => L(x, y), 'line across'), ...look(W, H, (x, y) => L(x, y), 'line down')];
  }, shot);
}

// Boxes inside a drawer: anything with its own background or a border on all
// four sides that isn't a control, a picture or a small stamp.
export const boxesIn = dialog => dialog.evaluate(d => {
  const clear = c => c === 'rgba(0, 0, 0, 0)' || c === 'transparent', paper = getComputedStyle(d).backgroundColor;
  return [...d.querySelectorAll('*')].filter(e => {
    if (e.closest('button, a, input, textarea, select, img, svg, summary') || !e.checkVisibility()) return false;
    const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (r.width <= 140 || r.height <= 40) return false;
    const framed = ['Top', 'Right', 'Bottom', 'Left'].every(k => parseFloat(s[`border${k}Width`]) > 0 && !clear(s[`border${k}Color`]));
    const filled = !clear(s.backgroundColor) && s.backgroundColor !== paper || s.backgroundImage.includes('gradient');
    // The panel itself, and a bar across its full width, are not boxes in it.
    return framed || (filled && r.width < d.getBoundingClientRect().width - 24);
  }).map(e => `${e.tagName.toLowerCase()}.${String(e.className).slice(0, 30)} "${e.innerText.trim().slice(0, 24)}"`);
});

// Every control in a drawer can be scrolled to, and then is all on screen.
export async function hiddenControls(page, dialog) {
  const out = [];
  for (const b of await dialog.locator('button, a[href], input, select, textarea').all()) {
    if (!await b.isVisible()) continue;
    const why = await b.evaluate(el => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      const r = el.getBoundingClientRect(), name = (el.getAttribute('aria-label') || el.innerText || el.type).trim().slice(0, 30);
      if (r.width < 2 || r.height < 2 || el.closest('.sr-only')) return '';
      let left = 0, top = 0, right = innerWidth, bottom = innerHeight;
      if (r.left < left - 1 || r.right > right + 1 || r.top < top - 1 || r.bottom > bottom + 1) return `"${name}" runs off the screen`;
      const at = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
      return at && (el.contains(at) || at.contains(el) || el.labels && [...el.labels].some(l => l.contains(at))) ? '' : `"${name}" is covered`;
    });
    if (why) out.push(why);
  }
  return out;
}

// How far the page jumps about while it loads.
export async function movement(page, path, as) {
  // At the speed of an ordinary phone connection, so late parts arrive late.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 100, downloadThroughput: 1.1e6, uploadThroughput: 5e5 });
  await page.addInitScript(() => { window.moved = []; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.moved.push([e.value, e.sources?.map(s => s.node?.className || s.node?.nodeName).join(' + ')]); }).observe({ type: 'layout-shift', buffered: true }); });
  await open(page, path, { as }); await settle(page); await page.waitForTimeout(800);
  const m = await page.evaluate(() => window.moved), sum = m.reduce((a, [v]) => a + v, 0);
  return { sum, m };
}
