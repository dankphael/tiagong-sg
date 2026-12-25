#!/usr/bin/env python3
"""
Move entries out of public/dictionary.json into an archive file, with the
reason. Reversible: the archive keeps each entry whole.

    python3 scripts/withdraw_entries.py --ids-file data-intake/fixes/withdraw-2026-12.txt           # dry run
    python3 scripts/withdraw_entries.py --ids-file data-intake/fixes/withdraw-2026-12.txt --write   # save

The ids file has one entry per line, "<id><TAB><reason>". Lines starting
with # are comments. Every id must exist, or nothing is written.

The archive is data-intake/withdrawn/<YYYY-MM>.jsonl, one JSON object per
line: {"withdrawn_at", "reason", "entry"}. To bring an entry back, copy its
"entry" back into the dictionary through a script, in a PR.
"""
import argparse
import collections
import json
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DICT = ROOT / "public" / "dictionary.json"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ids-file", required=True)
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()

    wanted = {}
    for line in Path(args.ids_file).read_text(encoding="utf-8").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        i, _, reason = line.partition("\t")
        wanted[i.strip()] = reason.strip() or "no reason given"

    data = json.loads(DICT.read_text(encoding="utf-8"))
    present = {w["id"] for w in data["words"]}
    missing = [i for i in wanted if i not in present]

    out = [w for w in data["words"] if w["id"] in wanted]
    keep = [w for w in data["words"] if w["id"] not in wanted]

    by = collections.Counter((w["dialect"], wanted[w["id"]].split(" (")[0]) for w in out)
    print(f"{len(wanted)} ids in the list, {len(out)} found in the dictionary")
    for (d, why), n in sorted(by.items()):
        print(f"  {d:10s} {n:4d}  {why}")
    print(f"dictionary: {len(data['words'])} -> {len(keep)} entries")
    for w in out[:5]:
        print(f"  e.g. {w['dialect']} {w['headword'].get('traditional')} {w['headword'].get('romanized')}: {wanted[w['id']]}")
    if missing:
        print(f"{len(missing)} ids not found (nothing written):")
        for i in missing:
            print("  ", i)
        return 1
    if not args.write:
        print("dry run: add --write to save")
        return 0

    now = datetime.now()
    archive = ROOT / "data-intake" / "withdrawn" / f"{now:%Y-%m}.jsonl"
    archive.parent.mkdir(parents=True, exist_ok=True)
    with archive.open("a", encoding="utf-8") as f:
        for w in out:
            f.write(json.dumps({"withdrawn_at": now.isoformat(), "reason": wanted[w["id"]], "entry": w},
                               ensure_ascii=False) + "\n")
    data["words"] = keep
    meta = data.get("metadata") or {}
    meta["total_words"] = len(keep)
    meta["last_updated"] = now.isoformat()
    data["metadata"] = meta
    DICT.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"wrote {DICT.relative_to(ROOT)} and appended {len(out)} entries to {archive.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
