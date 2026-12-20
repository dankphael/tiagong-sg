#!/usr/bin/env python3
"""
Correct or withdraw the hand-written lesson phrases in src/data/staticData.js
(`lessons`), the ~1,600 cards the dictionary page and the games show next to
public/dictionary.json. Same rules as fix tables (#39) and withdrawals (#41):
nothing is written unless every row applies.

    python3 scripts/fix_static_phrases.py TABLE.csv            # dry run
    python3 scripts/fix_static_phrases.py TABLE.csv --write

TABLE.csv columns: dialect,category,phrase,action,field,old,new,reason
  action = set       -> change `field` (phrase|chinese|meaning|romanisation)
                        from `old` to `new` (old must match exactly)
  action = mark_unchecked -> add `checked: false` to the card (the site labels
                        it "Unchecked"); field/old/new empty
  action = withdraw  -> remove the card; field/old/new empty. The card is kept
                        in data-intake/withdrawn/static-lessons-<YYYY-MM>.jsonl
`phrase` is the card's current phrase (its id is built from it). Rows for the
same card apply in order (a phrase that appears twice in a category: each row
acts on the first remaining copy); after a `set` of phrase, later rows use the
new phrase.

Each card is one line: { phrase: "...", chinese: "...", meaning: "...", romanisation: "..." },
"""
import argparse
import csv
import json
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "data" / "staticData.js"
FIELDS = ("phrase", "chinese", "meaning", "romanisation")
CARD = re.compile(r'^\s*\{ phrase: ".*\},?\s*$')


def parse(line):
    return {f: m.group(1) for f in FIELDS if (m := re.search(rf'\b{f}: "((?:[^"\\]|\\.)*)"', line))}


def locate(lines):
    """(dialect, category, phrase) -> [line index, ...] inside `export const lessons`."""
    start = next(i for i, l in enumerate(lines) if l.startswith("export const lessons"))
    end = next(i for i in range(start + 1, len(lines)) if lines[i].startswith("export const"))
    idx, dialect, cat = {}, None, None
    for i in range(start, end):
        l = lines[i]
        if m := re.match(r"^  (\w+): \{", l):
            dialect = m.group(1)
        elif m := re.match(r"^    (\w+): \[", l):
            cat = m.group(1)
        elif CARD.match(l):
            idx.setdefault((dialect, cat, parse(l)["phrase"]), []).append(i)
    return idx


def esc(s):
    return s.replace("\\", "\\\\").replace('"', '\\"')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("table")
    ap.add_argument("--write", action="store_true")
    a = ap.parse_args()
    lines = SRC.read_text(encoding="utf-8").split("\n")
    idx = locate(lines)
    rows = list(csv.DictReader(open(a.table, encoding="utf-8")))
    errors, removed, sets = [], [], 0
    for n, r in enumerate(rows, 2):
        key = (r["dialect"], r["category"], r["phrase"])
        if key not in idx:
            errors.append(f"row {n}: card not found {key}")
            continue
        i = idx[key][0]
        card = parse(lines[i])
        if r["action"] == "withdraw":
            removed.append({"withdrawn_at": datetime.now().date().isoformat(), "reason": r["reason"],
                            "dialect": key[0], "category": key[1], "card": card})
            lines[i] = None
            idx[key].pop(0)
            if not idx[key]:
                del idx[key]
        elif r["action"] == "set":
            f = r["field"]
            if f not in FIELDS or card.get(f) != esc(r["old"]):
                errors.append(f"row {n}: {key} {f} is {card.get(f)!r}, table says {r['old']!r}")
                continue
            lines[i] = lines[i].replace(f'{f}: "{esc(r["old"])}"', f'{f}: "{esc(r["new"])}"', 1)
            sets += 1
            if f == "phrase":
                idx[key].pop(0)
                if not idx[key]:
                    del idx[key]
                idx.setdefault((key[0], key[1], r["new"]), []).insert(0, i)
        elif r["action"] == "mark_unchecked":
            if "checked: false" not in lines[i]:
                lines[i] = re.sub(r"\s*\}(,?)\s*$", r", checked: false }\1", lines[i])
                sets += 1
        else:
            errors.append(f"row {n}: unknown action {r['action']!r}")
    if errors:
        print("\n".join(errors))
        sys.exit("nothing written")
    by = {}
    for x in removed:
        by[x["dialect"]] = by.get(x["dialect"], 0) + 1
    total = sum(len(v) for v in idx.values())
    print(f"{sets} changes, {len(removed)} withdrawn {by}; {total} cards remain")
    if not a.write:
        print("dry run: add --write to save")
        return
    SRC.write_text("\n".join(l for l in lines if l is not None), encoding="utf-8")
    out = ROOT / "data-intake" / "withdrawn" / f"static-lessons-{datetime.now():%Y-%m}.jsonl"
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("a", encoding="utf-8") as fh:
        for x in removed:
            fh.write(json.dumps(x, ensure_ascii=False) + "\n")
    print(f"wrote {SRC.relative_to(ROOT)} and {out.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
