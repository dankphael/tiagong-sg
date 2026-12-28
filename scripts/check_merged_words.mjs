// Checks src/data/mergedWords.json: every old id is the id the site gives that
// lesson phrase, and every target is a real dictionary entry.
//   node scripts/check_merged_words.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import os from "node:os";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "merged-"));
fs.copyFileSync(path.join(root, "src/lib/wordId.js"), path.join(tmp, "wordId.mjs"));
const { staticPhraseId } = await import(pathToFileURL(path.join(tmp, "wordId.mjs")));
fs.rmSync(tmp, { recursive: true });

const read = f => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const words = new Map(read("public/dictionary.json").words.map(w => [w.id, w]));
let bad = 0;
for (const [oldId, m] of Object.entries(read("src/data/mergedWords.json").merged)) {
  const word = words.get(m.into);
  const idOk = staticPhraseId(m.dialect, m.category, m.phrase) === oldId;
  const ok = idOk && word?.dialect === m.dialect;
  if (!ok) bad++;
  console.log(`${ok ? "ok " : "BAD"} ${oldId}  ${m.phrase} (${m.category}) -> ${word ? `${word.headword.traditional} ${word.headword.romanized}` : "no such entry"}`);
}
process.exit(bad ? 1 : 0);
