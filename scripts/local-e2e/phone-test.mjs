// Writes the phone test's start page: one button per step, for each phone.
// Its sign-ins only work on this run's database, with this run's secret.
import { writeFileSync } from 'node:fs';
import jwt from 'jsonwebtoken';
import pg from 'pg';

if (!/@127\.0\.0\.1:/.test(process.env.DATABASE_URL || '')) { console.error('Refusing: not the local database.'); process.exit(1); }
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { rows } = await client.query(`SELECT id, email FROM users WHERE email IN ('member@local.test', 'custodian@local.test') ORDER BY id`);
await client.end();
const [iphone, android] = rows.map(u => jwt.sign({ userId: u.id, email: u.email }, process.env.JWT_SECRET, { expiresIn: '12h' }));

const phone = (name, token) => `<h2>${name}</h2>
<button data-t="${token}" data-k="${name}-yes">1. The Yes link</button>
<button data-t="${token}" data-k="${name}-no">2. The No link</button>
<button data-t="${token}">3. Signed in</button>`;
writeFileSync(process.argv[2], `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>tiagongSG phone test</title>
<style>body{font:20px/1.5 system-ui;margin:0 auto;padding:20px;max-width:480px;background:#FFF7EA;color:#1B1511}button{display:block;width:100%;min-height:60px;margin:0 0 12px;font:600 20px system-ui;border:0;border-radius:14px;background:#1B1511;color:#fff}</style>
<h1>tiagongSG phone test</h1><p>Made-up people only. Nothing here reaches the real site. Come back to this page for each button.</p>
${phone('iPhone', iphone)}${phone('Android', android)}<p id="m" role="alert"></p>
<script>
document.querySelectorAll('button').forEach(b => b.onclick = async () => {
  const { t, k } = b.dataset;
  if (!k) { localStorage.setItem('auth_token', t); location.href = '/contribute'; return; }
  localStorage.removeItem('auth_token');
  let path = localStorage.getItem(k);
  if (!path) {
    const r = await fetch('/api/family-links', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify({ dialect: 'hokkien' }) });
    const d = await r.json();
    if (!r.ok) { document.getElementById('m').textContent = d.error; return; }
    path = d.path; localStorage.setItem(k, path);
  }
  location.href = path;
});
</script></html>`);
