// Signs a session token for a seeded local user, the same shape the Google
// sign-in route issues ({ userId, email }), with the local-only JWT_SECRET
// from env.sh. It cannot sign anyone in anywhere else: no other server
// knows this secret. Usage: node token.mjs member@local.test
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';
import pg from 'pg';

const here = dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(execFileSync('sh', ['-c', `. "${join(here, 'env.sh')}"; env`], { encoding: 'utf8' })
  .split('\n').map(l => l.split(/=(.*)/s)).filter(([k]) => ['DATABASE_URL', 'JWT_SECRET'].includes(k)));
if (!/@(127\.0\.0\.1|localhost):/.test(env.DATABASE_URL)) { console.error('Refusing: not the local database.'); process.exit(1); }

const email = process.argv[2] || 'member@local.test';
const client = new pg.Client({ connectionString: env.DATABASE_URL });
await client.connect();
const user = (await client.query('SELECT id, email FROM users WHERE email = $1', [email])).rows[0];
await client.end();
if (!user) { console.error(`No local user ${email}. Run ./setup.sh first.`); process.exit(1); }
const token = jwt.sign({ userId: user.id, email: user.email }, env.JWT_SECRET, { expiresIn: '7d' });
console.log(`// Paste in the browser console on http://localhost:3124, then reload:`);
console.log(`localStorage.setItem('auth_token', ${JSON.stringify(token)})`);
