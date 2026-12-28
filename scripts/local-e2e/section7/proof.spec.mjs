// Plants a fault for each measurement and checks that it is noticed.
// Only runs when asked: SECTION7_PROOF=1 ./section7.sh -g proof
import { readFileSync } from 'node:fs';
import { one, fail, open, WORD } from '../part5/helpers.mjs';
import { cutOff, seams, boxesIn, hiddenControls, movement } from './tools.mjs';

const GATE = `(${readFileSync(new URL('gate.js.txt', import.meta.url), 'utf8').trim()})()`;
if (process.env.SECTION7_PROOF) {
  one('proof: the gate script notices each fault', async page => {
    await open(page, '/privacy');
    const before = await page.evaluate(GATE);
    await page.evaluate(() => {
      const add = (html, where = document.querySelector('main')) => where.insertAdjacentHTML('beforeend', html);
      const b = document.createElement('div'); b.setAttribute('role', 'button'); b.innerHTML = '<button>x</button>'; document.querySelector('main').append(b);
      add('<div style="background:#fff;width:300px;height:200px;border-radius:16px">very_common</div><section style="opacity:.5">x</section><a class="btn-primary" style="border-radius:999px">x</a><div class="signboard--wood">x</div>'); add('<main></main>', document.body);
    });
    const r = await page.evaluate(GATE);
    fail(Object.keys(r).filter(k => k.startsWith('PASS_') && r[k]).map(k => `${k} did not notice (was ${before[k]})`));
  });
  one('proof: cut-off text is noticed', async page => {
    await open(page, '/privacy');
    for (const [what, html] of [['side', '<div style="width:100px;overflow:hidden;white-space:nowrap">a long line that does not fit in here</div>'], ['below', '<div style="height:20px;overflow:hidden">one<br>two<br>three</div>'], ['screen', '<div style="width:3000px;white-space:nowrap">x<span style="margin-left:2500px">far away</span></div>']]) {
      const n = (await cutOff(page)).length; await page.evaluate(h => { document.querySelector('main').insertAdjacentHTML('beforeend', `<div id="planted">${h}</div>`); }, html);
      const m = (await cutOff(page)).length; await page.evaluate(() => document.getElementById('planted').remove());
      if (m <= n) fail(`${what} was not noticed`);
    }
  });
  one('proof: a join in the paper is noticed', async page => {
    await open(page, '/privacy');
    await page.addStyleTag({ content: 'body { background-image: linear-gradient(90deg, #f4ede1, #ece4d6) !important; background-size: 512px 512px !important; background-repeat: repeat !important; }' });
    if (!(await seams(page)).length) fail('not noticed');
  });
  one('proof: a jump in the layout is noticed', async page => {
    await page.addInitScript(() => addEventListener('load', () => setTimeout(() => document.querySelector('main').insertAdjacentHTML('afterbegin', '<div style="height:400px">late</div>'), 1500)));
    if ((await movement(page, '/privacy')).sum < 0.05) fail('not noticed');
  });
  one('proof: a box and a hidden control in the open word are noticed', async page => {
    await open(page, `/dictionary?word=${WORD}`); const d = page.getByRole('dialog').first(); await d.waitFor(); await page.waitForTimeout(400);
    const [a, b] = [(await boxesIn(d)).length, (await hiddenControls(page, d)).length];
    await d.evaluate(e => e.insertAdjacentHTML('beforeend', '<div style="background:#ffeecc;width:200px;min-width:200px;height:80px;flex:none">box</div><button style="position:fixed;left:-60px;top:10px;width:90px;height:44px">gone</button>'));
    fail([(await boxesIn(d)).length <= a && 'the box was not noticed', (await hiddenControls(page, d)).length <= b && 'the control was not noticed']);
  });
}
