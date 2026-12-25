// For the scripts/check-*.mjs tests: calls the real API code against a
// throwaway in-memory database. Import this first, then import() routes.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = new URL('../../', import.meta.url);
process.chdir(fileURLToPath(ROOT));
delete process.env.DATABASE_URL;
process.env.JWT_SECRET = 'test-only';
process.env.NODE_ENV = 'production';

// Load the app's files the way Next does ("@/", no extensions, JSON), with
// lib/db swapped for the in-memory database.
const DB = `
  const wrap = r => ({ rows: r.rows, rowCount: r.affectedRows ?? r.rows.length });
  export const query = async (t, p) => wrap(await globalThis.testDb.query(t, p));
  export const withTransaction = fn => globalThis.testDb.transaction(tx => fn({ query: async (t, p) => wrap(await tx.query(t, p)) }));`;
const SRC = new URL('src/', ROOT).href;
const file = base => [base, `${base}.js`, `${base}/index.js`].find(f => /\.\w+$/.test(f) && existsSync(new URL(f)));
registerHooks({
  resolve(spec, ctx, next) {
    if (spec === '@/lib/db') return { url: 'test:db', shortCircuit: true };
    const ours = spec.startsWith('@/') ? new URL(spec.slice(2), SRC).href
      : spec.startsWith('.') && ctx.parentURL?.startsWith(SRC) ? new URL(spec, ctx.parentURL).href : null;
    const url = ours && file(ours);
    return url ? { url, shortCircuit: true } : next(spec, ctx);
  },
  load(url, ctx, next) {
    if (url === 'test:db') return { format: 'module', source: DB, shortCircuit: true };
    if (url.endsWith('.json') && url.startsWith(ROOT.href) && !url.includes('/node_modules/')) {
      return { format: 'module', source: `export default ${readFileSync(new URL(url), 'utf8')};`, shortCircuit: true };
    }
    if (url.startsWith(SRC)) return { format: 'module', source: readFileSync(new URL(url), 'utf8'), shortCircuit: true };
    return next(url, ctx);
  },
});

const jwt = createRequire(import.meta.url)('jsonwebtoken');
const { PGlite } = await import(pathToFileURL(createRequire(new URL('scripts/local-e2e/package.json', ROOT)).resolve('@electric-sql/pglite')).href);
let fails = 0;
export const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
export const db = globalThis.testDb = new PGlite();
await db.exec(readFileSync('db/schema.sql', 'utf8'));
export const req = (method, body, user, url = 'http://t/x', ip = '1.1.1.1') => new Request(url, {
  method, headers: { 'Content-Type': 'application/json', 'x-forwarded-for': ip, ...(user ? { Authorization: `Bearer ${jwt.sign({ userId: user }, 'test-only')}` } : {}) },
  body: body ? JSON.stringify(body) : undefined,
});
export const P = o => ({ params: Promise.resolve(o) });
export const sound = { audioData: Buffer.alloc(8000, 1).toString('base64'), audioMimeType: 'audio/webm', durationMs: 2000 };
export function finish() { console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0); }
