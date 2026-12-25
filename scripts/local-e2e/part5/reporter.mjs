// Prints one line per assertion with a result for each screen size, and
// writes the same to results.md and results.json. Exits 1 if any fails.
import { writeFileSync } from 'node:fs';

const PART5_SIZES = ['1280x800', '1440x900', '390x844'];
const strip = s => (s || '').replace(/\u001b\[[0-9;]*m/g, '');

export default class Part5Reporter {
  rows = new Map();
  constructor({ sizes = PART5_SIZES } = {}) { this.sizes = sizes; }
  put(title, size, status, why) {
    if (!this.rows.has(title)) this.rows.set(title, {});
    this.rows.get(title)[size] = { status, why };
  }
  onTestEnd(test, result) {
    const size = test.parent.project().name;
    for (const a of result.annotations) if (a.type === 'row') { const r = JSON.parse(a.description); this.put(r.title, size, r.status, r.why); }
    const stopped = this.rows.get(`SCRIPT STOPPED: ${test.title}`);
    if (stopped) { delete stopped[size]; if (!Object.keys(stopped).length) this.rows.delete(`SCRIPT STOPPED: ${test.title}`); }
    if (result.status !== 'passed') this.put(`SCRIPT STOPPED: ${test.title}`, size, 'FAIL', strip(result.error?.message).split('\n')[0].slice(0, 200));
  }
  onError(e) { console.error(strip(e.message)); this.broken = true; }
  onEnd() {
    const SIZES = this.sizes;
    const out = [`| Assertion | ${SIZES.join(' | ')} |`, `|---|${SIZES.map(() => '---|').join('')}`];
    const notes = [], total = {};
    for (const [title, row] of [...this.rows].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true }))) {
      out.push(`| ${title} | ${SIZES.map(s => row[s]?.status || '-').join(' | ')} |`);
      const seen = new Map();
      for (const s of SIZES) {
        const r = row[s]; if (!r) continue;
        total[r.status] = (total[r.status] || 0) + 1;
        if (r.why) seen.set(r.why, [...(seen.get(r.why) || []), s]);
      }
      for (const [why, at] of seen) notes.push(`- **${title}** (${at.join(', ')}): ${why}`);
    }
    const text = `${out.join('\n')}\n\nTotals: ${JSON.stringify(total)}\n\n## Reasons\n\n${notes.join('\n')}\n`;
    writeFileSync(`${process.env.PART5_OUT}/results.md`, text);
    writeFileSync(`${process.env.PART5_OUT}/results.json`, JSON.stringify([...this.rows], null, 1));
    console.log(text);
    return { status: this.broken || total.FAIL ? 'failed' : 'passed' };
  }
}
