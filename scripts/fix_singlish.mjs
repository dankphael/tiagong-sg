// Apply a Singlish fix table (JSON: {withdraw:{id:reason}, set:{id:{field:value}}})
// to singlishPhrases in src/data/staticData.js. Dry run unless --write.
// Withdrawn phrases are appended to data-intake/withdrawn/singlish-2026-12.jsonl.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [table, flag] = process.argv.slice(2);
if (!table) { console.error("usage: node scripts/fix_singlish.mjs <table.json> [--write]"); process.exit(1); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const file = path.join(root, "src/data/staticData.js");
const src = fs.readFileSync(file, "utf8");
const start = src.indexOf("export const singlishPhrases = [");
const end = src.indexOf("\n];", start) + 3;
if (start < 0 || end < 3) throw new Error("singlishPhrases block not found");

const tmp = path.join(root, ".singlish-tmp.mjs");
fs.writeFileSync(tmp, src.slice(start, end) + "\n");
const { singlishPhrases } = await import(pathToFileURL(tmp).href);
fs.unlinkSync(tmp);

const t = JSON.parse(fs.readFileSync(table, "utf8"));
const byId = new Map(singlishPhrases.map(p => [String(p.id), p]));
const errors = [];
for (const id of [...Object.keys(t.withdraw || {}), ...Object.keys(t.set || {})])
  if (!byId.has(id)) errors.push(`no phrase with id ${id}`);
for (const [id, fields] of Object.entries(t.set || {}))
  for (const k of Object.keys(fields))
    if (!(k in byId.get(id) ?? {})) errors.push(`id ${id}: unknown field ${k}`);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }

const withdrawn = [];
const kept = [];
for (const p of singlishPhrases) {
  const id = String(p.id);
  if (t.withdraw?.[id]) { withdrawn.push({ ...p, withdrawn_reason: t.withdraw[id] }); continue; }
  kept.push(t.set?.[id] ? { ...p, ...t.set[id] } : p);
}
const body = JSON.stringify(kept, null, 2).replace(/^(\s*)"(\w+)":/gm, "$1$2:")
  .replace(/tags: \[\s*([^\]]*?)\s*\]/g, (_, xs) => "tags: [" + xs.split(/,\s*/).join(", ") + "]");
const out = src.slice(0, start) + "export const singlishPhrases = " + body + ";" + src.slice(end);
console.log(`${Object.keys(t.set || {}).length} phrases changed, ${withdrawn.length} withdrawn, ${kept.length} remain`);
if (flag === "--write") {
  fs.writeFileSync(file, out);
  fs.appendFileSync(path.join(root, "data-intake/withdrawn/singlish-2026-12.jsonl"),
    withdrawn.map(w => JSON.stringify(w)).join("\n") + "\n");
  console.log("wrote", path.relative(root, file));
} else console.log("dry run: add --write to save");
