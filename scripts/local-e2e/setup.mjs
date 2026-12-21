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
];
for (const p of people) {
  await run(`seed ${p.email} (${p.account_type}${p.custodian.length ? ', custodian ' + p.custodian : ''})`,
    `INSERT INTO users (email, password_hash, username, first_name, last_name, age, birth_year, birth_month,
       account_type, custodian_dialects, dialects_known, role)
     VALUES ($1, 'local-e2e-no-password', $2, $3, $4, 35, 1990, 6, $5, $6::jsonb, '["hokkien"]'::jsonb, 'learner')
     ON CONFLICT (email) DO NOTHING`,
    [p.email, p.email.split('@')[0], p.first, p.last, p.account_type, JSON.stringify(p.custodian)]);
}
const { rows } = await client.query(`SELECT id, email, account_type, custodian_dialects FROM users ORDER BY id`);
console.table(rows);
console.log('Guidelines and terms are left unanswered, so the first-time screens show. Sign in with: node token.mjs <email>');
await client.end();
