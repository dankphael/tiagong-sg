#!/usr/bin/env python3
"""
Mechanical clean-up of public/dictionary.json (audit-2026-12.md §2 and §3):

  1. Every pronunciation's romanization_system becomes its dialect's standard:
     hokkien tai-lo, cantonese jyutping, teochew peng'im,
     hakka hakka_pinyin, hainanese hainan_pinyin.
  2. A pronunciation that stores its spelling under "romanized" gets it under
     "romanization" instead (the word page reads only "romanization").

It changes no spelling. Wrongly spelled entries are fixed separately.

    python3 scripts/fix_labels.py           # dry run: counts and examples
    python3 scripts/fix_labels.py --write   # save
"""
import argparse
import collections
import json
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DICT = ROOT / "public" / "dictionary.json"
STANDARD = {
    "hokkien": "tai-lo",
    "cantonese": "jyutping",
    "teochew": "peng'im",
    "hakka": "hakka_pinyin",
    "hainanese": "hainan_pinyin",
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()

    data = json.loads(DICT.read_text(encoding="utf-8"))
    relabelled = collections.Counter()
    rekeyed = collections.Counter()
    conflicts = []
    touched = set()
    now = datetime.now().isoformat()

    for w in data["words"]:
        d = w["dialect"]
        for p in w.get("pronunciations") or []:
            old = p.get("romanization_system")
            if old != STANDARD[d]:
                relabelled[(d, old)] += 1
                p["romanization_system"] = STANDARD[d]
                touched.add(w["id"])
            if "romanized" in p:
                if "romanization" in p and p["romanization"] != p["romanized"]:
                    conflicts.append((w["id"], p["romanization"], p["romanized"]))
                    continue
                # keep key order: put "romanization" where "romanized" was
                items = [("romanization", v) if k == "romanized" else (k, v) for k, v in p.items()
                         if not (k == "romanization")]
                p.clear()
                p.update(items)
                rekeyed[d] += 1
                touched.add(w["id"])

    print("Labels changed (dialect, old label -> standard):")
    for (d, old), n in sorted(relabelled.items(), key=lambda x: (x[0][0], str(x[0][1]))):
        print(f"  {d:10s} {str(old):14s} -> {STANDARD[d]:14s} {n:4d}")
    print(f"  total {sum(relabelled.values())} pronunciations")
    print("Pronunciation key 'romanized' renamed to 'romanization':")
    for d, n in sorted(rekeyed.items()):
        print(f"  {d:10s} {n:4d}")
    print(f"  total {sum(rekeyed.values())}")
    if conflicts:
        print(f"{len(conflicts)} pronunciations have both keys with different values (left alone):")
        for c in conflicts:
            print("  ", *c)
    print(f"{len(touched)} entries touched")

    if args.write:
        for w in data["words"]:
            if w["id"] in touched:
                w["updated_at"] = now
        meta = data.get("metadata") or {}
        meta["last_updated"] = now
        data["metadata"] = meta
        DICT.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"wrote {DICT.relative_to(ROOT)}")
    else:
        print("dry run: add --write to save")


if __name__ == "__main__":
    sys.exit(main())
