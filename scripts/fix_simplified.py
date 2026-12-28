#!/usr/bin/env python3
"""
Set headword.simplified to the same word as headword.traditional, written in
simplified characters (audit 2026-12, §11). Many entries hold a Mandarin
equivalent there instead (阿公 -> 爷爷, 好食 -> 好吃).

    python3 scripts/fix_simplified.py           # dry run: every change listed
    python3 scripts/fix_simplified.py --write

For each entry that fails the audit's simplified check, or has none:
  - simplified := OpenCC t2s(traditional). Dialect characters with no
    simplified form (囝, 嬲, 咗, 冇, 睏) stay as they are.
  - The old value, if it was a different word:
      definitions[0].mandarin empty      -> moved there
      mandarin already holds that word   -> nothing more to keep
      mandarin holds something else      -> kept in review_notes
  - review_notes gets a dated line; updated_at is set.
Needs OpenCC: pip install opencc-python-reimplemented
"""
import argparse
import json
from datetime import datetime
from pathlib import Path

import opencc

ROOT = Path(__file__).resolve().parent.parent
DICT = ROOT / "public" / "dictionary.json"
T2S = opencc.OpenCC("t2s").convert
# OpenCC picks the Mandarin simplified form; these dialect characters keep
# their own simplified form instead.
OVERRIDE = {"睏": "睏"}


def to_simplified(t):
    return "".join(OVERRIDE.get(c, T2S(c)) for c in t)


def same_word(simp, t):
    if len(simp) != len(t):
        return False
    return all(a == b or a == T2S(b) or T2S(a) == T2S(b) for a, b in zip(simp, t))


def strip_q(s):
    return (s or "").strip().rstrip("？?！!。.")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true")
    a = ap.parse_args()
    data = json.loads(DICT.read_text(encoding="utf-8"))
    now = datetime.now().isoformat()
    today = now[:10]
    counts = {"missing": 0, "different_word": 0, "moved_to_mandarin": 0, "kept_in_notes": 0}
    changes = []
    for w in data["words"]:
        hw = w["headword"]
        t, old = hw.get("traditional") or "", hw.get("simplified")
        if not t or (old and same_word(old, t)):
            continue
        new = to_simplified(t)
        d0 = (w.get("definitions") or [{}])[0]
        note = None
        if not old:
            counts["missing"] += 1
            what = "added"
        else:
            counts["different_word"] += 1
            what = f"was {old}"
            if not d0.get("mandarin"):
                d0["mandarin"] = old
                counts["moved_to_mandarin"] += 1
                what += " (moved to the Mandarin meaning)"
            elif strip_q(d0["mandarin"]) != strip_q(old):
                counts["kept_in_notes"] += 1
                what += f" (Mandarin meaning kept as {d0['mandarin']})"
        hw["simplified"] = new
        note = f"{today} CLO fix (simplified field, audit §11): simplified set to {new}, {what}"
        w["review_notes"] = f"{w['review_notes']}\n{note}" if w.get("review_notes") else note
        w["updated_at"] = now
        changes.append((w["dialect"], t, old or "—", new, what))
    for d, t, old, new, what in sorted(changes):
        print(f"{d:10s} {t:8s} {old:10s} -> {new:8s}  {what}")
    print(f"{len(changes)} entries: {counts}")
    if a.write:
        meta = data.get("metadata") or {}
        meta["last_updated"] = now
        data["metadata"] = meta
        DICT.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"wrote {DICT.relative_to(ROOT)}")
    else:
        print("dry run: add --write to save")


if __name__ == "__main__":
    main()
