// Builds the local test database: db/schema.sql, then every migration in
// supabase/migrations/ in filename order, then a small seed. Local only:
// it refuses any DATABASE_URL whose host is not 127.0.0.1 or localhost.
//
//   ./setup.sh          build (fails if the tables already exist)
//   ./setup.sh --reset  drop the public schema first, then build
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const url = process.env.DATABASE_URL || '';
const host = (() => { try { return new URL(url).hostname; } catch { return ''; } })();
if (!['127.0.0.1', 'localhost', '::1', '[::1]'].includes(host)) {
  console.error(`Refusing: DATABASE_URL host is "${host || '(none)'}", not this machine. Use ./setup.sh, which sets the local one.`);
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
const run = async (label, sql, values) => {
  try { await client.query(sql, values); console.log(`ok   ${label}`); }
  catch (e) { console.error(`FAIL ${label}: ${e.message}`); await client.end(); process.exit(1); }
};

if (process.argv.includes('--reset')) {
  await run('reset public schema', 'DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;');
}
// Supabase has these roles; the migrations' RLS lines don't name them, but
// create them so any GRANT/POLICY that does will still apply locally.
await run('roles', `DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN CREATE ROLE service_role NOLOGIN; END IF;
END $$;`);

await run('db/schema.sql', readFileSync(join(root, 'db', 'schema.sql'), 'utf8'));
const migDir = join(root, 'supabase', 'migrations');
for (const f of readdirSync(migDir).filter(f => f.endsWith('.sql')).sort()) {
  await run(`migration ${f}`, readFileSync(join(migDir, f), 'utf8'));
}

await run('schema-fixes.sql (known schema.sql drift)', readFileSync(join(here, 'schema-fixes.sql'), 'utf8'));

// Seed. Words are not in the database (they come from public/dictionary.json),
// so the seed is people: an admin, a member who makes family links, and a
// Hokkien custodian who approves clips. password_hash is a dummy: sign-in
// here is by token.mjs, never by password or Google.
const people = [
  { email: 'admin@local.test', first: 'Local', last: 'Admin', account_type: 'admin', custodian: [] },
  { email: 'member@local.test', first: 'Mei', last: 'Tan', account_type: 'user', custodian: [] },
  { email: 'custodian@local.test', first: 'Ah', last: 'Hock', account_type: 'user', custodian: ['hokkien'] },
  // Mei has just joined, with no dialect and no points; Siew Eng is a regular.
  { email: 'learner@local.test', first: 'Siew Eng', last: 'Lim', account_type: 'user', custodian: [], more: { dialect_group: 'Teochew', xp: 125, streak: 1, created_at: '2026-01-05' } },
];
// Only the columns this checkout's schema has: some (birth_year, ...) come
// from migrations that may not be on the branch being tested.
const have = new Set((await client.query(
  `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'users'`
)).rows.map(r => r.column_name));
for (const p of people) {
  const row = {
    email: p.email, password_hash: 'local-e2e-no-password', username: p.email.split('@')[0],
    first_name: p.first, last_name: p.last, age: 35, birth_year: 1990, birth_month: 6,
    account_type: p.account_type, custodian_dialects: JSON.stringify(p.custodian),
    dialects_known: '["hokkien"]', role: 'learner', ...p.more,
  };
  const cols = Object.keys(row).filter(c => have.has(c));
  await run(`seed ${p.email} (${p.account_type}${p.custodian.length ? ', custodian ' + p.custodian : ''})`,
    `INSERT INTO users (${cols.join(', ')}) VALUES (${cols.map((_, k) => `$${k + 1}`).join(', ')}) ON CONFLICT (email) DO NOTHING`,
    cols.map(c => row[c]));
}
const { rows } = await client.query(`SELECT id, email, account_type, custodian_dialects FROM users ORDER BY id`);
console.table(rows);
console.log('Guidelines and terms are left unanswered, so the first-time screens show. Sign in with: node token.mjs <email>');
await client.end();
