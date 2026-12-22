// Runs before every `npm run build`. The site's contact address is set in one
// place, src/lib/contact.js. This stops a build for `main` while the
// "[project email]" placeholder is still there, and stops any build where a
// page has its own copy.
import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const HOME = 'src/lib/contact.js', PLACEHOLDER = '[project email]';
const files = readdirSync(new URL('src/', root), { recursive: true }).map(f => `src/${f}`).filter(f => /\.(js|jsx|json|css)$/.test(f));
const having = text => files.filter(f => readFileSync(new URL(f, root), 'utf8').includes(text));

const copies = having(PLACEHOLDER).filter(f => f !== HOME);
if (copies.length) {
  console.error(`Import CONTACT_EMAIL from ${HOME} instead of writing the placeholder in: ${copies.join(', ')}`);
  process.exit(1);
}
const CONTACT_EMAIL = readFileSync(new URL(HOME, root), 'utf8').match(/CONTACT_EMAIL = ["'`](.*)["'`]/)?.[1] || '';
const env = process.env;
const forMain = env.VERCEL_ENV === 'production' || env.GITHUB_REF === 'refs/heads/main' || env.GITHUB_BASE_REF === 'main';
if (!/^[^\s@[\]]+@[^\s@[\]]+\.[^\s@[\]]+$/.test(CONTACT_EMAIL)) {
  const note = `${HOME} doesn't have a real email address yet.`;
  if (forMain) { console.error(`${note} Set CONTACT_EMAIL there before this goes to main.`); process.exit(1); }
  console.warn(`Note: ${note} Builds for main will fail until it does.`);
}
