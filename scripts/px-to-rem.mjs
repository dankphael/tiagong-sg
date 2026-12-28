#!/usr/bin/env node
// Converts font sizes from px to rem so the site-wide text-size control
// (A− / A+, src/lib/textSize.js) scales all text. 1rem = 16px at the default
// size, so nothing changes until someone picks a bigger size.
//
//   node scripts/px-to-rem.mjs          # rewrite files
//   node scripts/px-to-rem.mjs --check  # list what would change, exit 1 if any
//
// Safe to re-run (e.g. after other branches merge): it only touches plain
// numbers. It converts:
//   - globals.css: `font-size: 14px`, px inside font-size clamp()/calc(), and
//     the --text-* / --display-* size tokens
//   - JS inline styles: `fontSize: 14` (a bare number) -> fontSize: "0.875rem"
// It also raises any text under 14px (0.875rem) to 14px, the smallest size
// older readers manage. Count bubbles that must stay tiny say so with
// /* small ok */ on the same line of globals.css.
// It leaves alone expressions such as `fontSize: 20 * scale` (screens with
// their own scale) and every non-font size (padding, widths, icons).
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const check = process.argv.includes("--check");
const rem = px => `${+(px / 16).toFixed(4)}rem`;
let changed = [];

const MIN = 0.875;
const atLeastMin = value => value.replace(/^(0?\.\d+)rem$/, (m, n) => (parseFloat(n) < MIN ? `${MIN}rem` : m));

function cssPxToRem(value) {
  // Already in rem (converted before, or a deliberate cap like
  // min(1.25rem, 22px) on the header): leave it.
  if (value.includes("rem")) return value;
  return value.replace(/(\d+(?:\.\d+)?)px/g, (_, n) => rem(parseFloat(n)));
}

function convertCss(src) {
  let out = src.replace(/(font-size\s*:\s*)([^;}]+)/g, (m, pre, val) => pre + cssPxToRem(val));
  out = out.replace(/(--(?:text|display)-[\w-]+\s*:\s*)([^;]+)/g, (m, pre, val) => pre + cssPxToRem(val));
  out = out.split("\n").map(line => line.includes("/* small ok */") ? line
    : line.replace(/((?:font-size|--text-[\w-]+)\s*:\s*)([^;}]+)/g, (m, pre, val) => pre + atLeastMin(val.trim()))).join("\n");
  // font shorthand isn't used for sizes in this codebase; leave it.
  return out;
}

function convertJs(src) {
  // fontSize: 14   fontSize: 14.5   (followed by , } or end of line) — not 20 * scale
  let out = src.replace(/(\bfontSize\s*:\s*)(\d+(?:\.\d+)?)(?=\s*(?:[,}\n]|$))/g, (m, pre, n) => `${pre}"${rem(parseFloat(n))}"`);
  // fontSize: "clamp(28px, 5vw, 40px)" -> px inside the string
  out = out.replace(/(\bfontSize\s*:\s*)(["'`])([^"'`]*?\d+(?:\.\d+)?px[^"'`]*)\2/g, (m, pre, q, val) => `${pre}${q}${cssPxToRem(val)}${q}`);
  out = out.replace(/(\bfontSize\s*:\s*)(["'`])(0?\.\d+rem)\2/g, (m, pre, q, val) => `${pre}${q}${atLeastMin(val)}${q}`);
  return out;
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(js|jsx|mjs)$/.test(name)) apply(p, convertJs);
  }
}

function apply(path, fn) {
  const src = readFileSync(path, "utf8");
  const out = fn(src);
  if (out !== src) {
    changed.push(path.replace(ROOT, ""));
    if (!check) writeFileSync(path, out);
  }
}

apply(join(ROOT, "src/app/globals.css"), convertCss);
walk(join(ROOT, "src"));

console.log(`${check ? "Would change" : "Changed"} ${changed.length} file(s)`);
for (const f of changed) console.log("  " + f);
if (check && changed.length) process.exit(1);
