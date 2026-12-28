#!/usr/bin/env python3
"""
Apply a hand-checked fix table to public/dictionary.json.

    python3 scripts/apply_fixes.py data-intake/fixes/<table>.csv           # dry run
    python3 scripts/apply_fixes.py data-intake/fixes/<table>.csv --write   # save

The table is CSV with a header row: id,field,old,new,reason
  id      the entry's full id
  field   a dotted path into the entry, list positions as numbers, e.g.
          headword.romanized, pronunciations.0.romanization,
          definitions.0.examples.0.text_source_lang, headword.sg_spelling
  old     the value it must have now; the row is refused if it doesn't
          (empty old = the field must be missing or empty)
  new     the new value; a value starting with [" or [] is read as a JSON list
  reason  why, kept in the entry's review_notes for custodians

Nothing is written unless every row applies. Changed entries stay
"AI draft" (verified_by is never touched) and get a dated line in
review_notes so custodians see what changed.
"""
import argparse
import csv
import json
import sys
from datetime import date, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DICT = ROOT / "public" / "dictionary.json"


def walk(obj, path):
    """Return (parent, key) for a dotted path, or raise KeyError."""
    parts = path.split(".")
    for p in parts[:-1]:
        obj = obj[int(p)] if isinstance(obj, list) else obj[p]
    last = parts[-1]
    return obj, (int(last) if isinstance(obj, list) else last)


def same(current, old):
    if current in (None, "", []):
        return old == ""
    if isinstance(current, list):
        return json.dumps(current, ensure_ascii=False) == old
    return str(current) == old


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("table")
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()

    data = json.loads(DICT.read_text(encoding="utf-8"))
    by_id = {w["id"]: w for w in data["words"]}
    rows = list(csv.DictReader(open(args.table, encoding="utf-8")))
    refused, changes, reasons = [], [], {}

    for n, r in enumerate(rows, 2):
        w = by_id.get(r["id"])
        if not w:
            refused.append((n, r["id"], "no entry with this id"))
            continue
        try:
            parent, key = walk(w, r["field"])
            current = parent[key] if (isinstance(parent, list) or key in parent) else None
        except (KeyError, IndexError, ValueError):
            refused.append((n, r["id"], f"no field {r['field']}"))
            continue
        if not same(current, r["old"]):
            refused.append((n, r["id"], f"{r['field']} is {current!r}, table expects {r['old']!r}"))
            continue
        new = json.loads(r["new"]) if r["new"].startswith(("[\"", "[]")) else r["new"]
        changes.append((w, parent, key, current, new, r))
        reasons.setdefault(w["id"], []).append(r["reason"])

    for w, parent, key, current, new, r in changes:
        print(f"{w['dialect']:10s} {w['headword'].get('traditional') or '-':8s} {r['field']}: {current!r} -> {new!r}")
    print(f"{len(changes)} changes to {len(reasons)} entries; {len(refused)} rows refused")
    for n, i, why in refused:
        print(f"  line {n}: {i}: {why}")

    if refused:
        print("nothing written: fix the table first")
        return 1
    if not args.write:
        print("dry run: add --write to save")
        return 0

    now = datetime.now().isoformat()
    for w, parent, key, current, new, r in changes:
        parent[key] = new
    for i, why in reasons.items():
        w = by_id[i]
        line = f"{date.today().isoformat()} CLO fix ({Path(args.table).name}): " + "; ".join(dict.fromkeys(why))
        w["review_notes"] = (w.get("review_notes") + "\n" + line) if w.get("review_notes") else line
        w["updated_at"] = now
    data.setdefault("metadata", {})["last_updated"] = now
    DICT.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"wrote {DICT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
