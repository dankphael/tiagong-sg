#!/usr/bin/env python3
"""
Build public/word-of-the-day.json: the words each dialect may show as
"Word of the day", in the order they're shown. Rules: ops/linguistics/games.md.

    python3 scripts/word_of_day.py           # dry run: counts per dialect
    python3 scripts/word_of_day.py --write   # save

Re-run after every import, fix or withdrawal (ids that leave the dictionary
or fail the audit drop out; the order of the rest stays stable).

How the site picks today's word (Singapore time):
  1. If "dated" has today's date and the dialect, show that id.
  2. Otherwise days = whole days since "start" (YYYY-MM-DD, SGT);
     show dialects[d][days % len(dialects[d])].
"""
import argparse
import hashlib
import json
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from audit_dictionary import audit  # noqa: E402

OUT = ROOT / "public" / "word-of-the-day.json"
try:
    import opencc
    T2S = opencc.OpenCC("t2s").convert
except ImportError:
    sys.exit("needs OpenCC: pip install opencc-python-reimplemented")


def simplified_ok(w):
    """simplified must be the same word as traditional (empty is fine): not a
    Mandarin equivalent, even one of the same length (禮拜 -> 星期)."""
    t, s = w["headword"].get("traditional") or "", w["headword"].get("simplified")
    if not s:
        return True
    return len(s) == len(t) and all(a == b or a == T2S(b) or T2S(a) == T2S(b) for a, b in zip(s, t))
START = "2027-01-01"
FIRST_TAGS = {"family", "food", "greetings", "politeness", "drink"}
# Days that should show a particular word (CNY 2027 = 6 Feb). Ids must pass the rules.
DATED = {
    "2027-02-06": {"cantonese": "2f0332fd-d1d1-4515-b49d-6e4001fd2cfd"},  # 恭喜
}


def eligible(w, flagged):
    d = (w.get("definitions") or [{}])[0]
    return (
        w["id"] not in flagged
        and simplified_ok(w)
        and w["headword"].get("traditional")
        and w["headword"].get("romanized")
        and d.get("english")
        and d.get("examples")
        and w.get("register") != "vulgar"
        and w.get("frequency") in ("very_common", "common")
    )


def order_key(w):
    # Everyday family/food/greeting words first, very common before common,
    # then a fixed pseudo-random order so neighbouring days differ in topic.
    tier = 0 if FIRST_TAGS & set(w.get("tags") or []) else 1
    freq = 0 if w.get("frequency") == "very_common" else 1
    return (tier, freq, hashlib.sha1(w["id"].encode()).hexdigest())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()
    words = json.loads((ROOT / "public" / "dictionary.json").read_text(encoding="utf-8"))["words"]
    problems = audit(words)
    flagged = {f["id"] for k, v in problems.items() if not k.startswith(("label.", "structure."))
               for f in v}
    out = {"start": START, "generated_at": datetime.now().isoformat(timespec="seconds"),
           "dialects": {}, "dated": {}}
    for dialect in ("hokkien", "cantonese", "teochew", "hakka", "hainanese"):
        pool = sorted((w for w in words if w["dialect"] == dialect and eligible(w, flagged)), key=order_key)
        out["dialects"][dialect] = [w["id"] for w in pool]
        total = sum(1 for w in words if w["dialect"] == dialect)
        print(f"{dialect:10s} {len(pool):4d} of {total:4d} eligible; first: "
              + ", ".join(w["headword"]["traditional"] for w in pool[:6]))
    ok = {i for ids in out["dialects"].values() for i in ids}
    for day, picks in DATED.items():
        good = {d: i for d, i in picks.items() if i in ok}
        if good:
            out["dated"][day] = good
        for d, i in picks.items():
            if i not in ok:
                print(f"dated {day} {d}: {i} fails the rules (fix the entry first); skipped")
    if args.write:
        OUT.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"wrote {OUT.relative_to(ROOT)}")
    else:
        print("dry run: add --write to save")


if __name__ == "__main__":
    sys.exit(main())
