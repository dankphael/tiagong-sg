#!/usr/bin/env python3
"""
Build public/word-of-the-day.json: the words that may be "Word of the day", in
the order they're shown. Rules: ops/linguistics/games.md. Only pleasant,
everyday words with a photo: the meanings in src/data/everydayWords.json.

    python3 scripts/word_of_day.py           # dry run: counts per dialect
    python3 scripts/word_of_day.py --write   # save

Re-run after every import, fix or withdrawal (ids that leave the dictionary
or fail the audit drop out; the order of the rest stays stable).

How the site picks today's word (Singapore time), the same for everyone:
  1. If "dated" has today's date, show that id.
  2. Otherwise days = whole days since "start" (YYYY-MM-DD, SGT);
     show order[days % len(order)]. The five dialects take turns.
"""
import argparse
import hashlib
import json
import re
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
DIALECTS = ("hokkien", "cantonese", "teochew", "hakka", "hainanese")
GAP = 20  # days before the same photo may come back
# Days that should show a particular word (CNY 2027 = 6 Feb). Ids must pass the rules.
DATED = {
    # Shown while the list was made longer on 28 December 2026: these stay.
    "2026-12-28": "18720ed8-db24-4fa7-8952-90d6bc27c6e4",  # 蝦
    "2026-12-29": "d61c6e3b-a929-40b8-99e0-057cfb1e0107",  # 貓
    "2026-12-30": "1f8933cd-529c-4c17-8e7d-ba50c6cec6db",  # 紅
    "2026-12-31": "4f3e00bc-da35-480c-910c-ca73c76fceb3",  # 湖
    "2027-02-06": "2f0332fd-d1d1-4515-b49d-6e4001fd2cfd",  # 恭喜
}


def normalise(text):
    """The same as normaliseMeaning in src/lib/wordPictures.mjs."""
    t = re.sub(r"[.!?]+$", "", (text or "").lower())
    return re.sub(r"^(a|an|the) ", "", re.sub(r"\s+", " ", t).strip())


EVERYDAY = {m for group in json.loads((ROOT / "src/data/everydayWords.json").read_text(encoding="utf-8")).values() for m in group}
PICTURES = json.loads((ROOT / "src/data/wordPictures.json").read_text(encoding="utf-8"))
BY_ID = {i: p["file"] for p in PICTURES for i in p.get("word_ids") or []}
BY_MEANING = {normalise(p["meaning"]): p["file"] for p in PICTURES if "word_ids" not in p}


def photo(w):
    d = (w.get("definitions") or [{}])[0]
    return BY_ID.get(w["id"]) or BY_MEANING.get(normalise(d.get("english")))


def eligible(w, flagged):
    d = (w.get("definitions") or [{}])[0]
    return (
        w["id"] not in flagged
        and normalise(d.get("english")) in EVERYDAY
        and photo(w)
        and simplified_ok(w)
        and w["headword"].get("traditional")
        and w["headword"].get("romanized")
        and d.get("english")
        and d.get("examples")
        and w.get("register") != "vulgar"
        and w.get("frequency") in ("very_common", "common")
    )


def in_turn(pools):
    """The dialects take turns until the shortest list runs out, in a fixed
    pseudo-random order, with no photo twice within GAP days."""
    order = []
    pools = {d: sorted(ws, key=lambda w: hashlib.sha1(w["id"].encode()).hexdigest()) for d, ws in pools.items()}
    while True:
        recent = {photo(w) for w in order[-GAP:]}
        pool = pools[DIALECTS[len(order) % len(DIALECTS)]]
        w = next((w for w in pool if photo(w) not in recent), None)
        if not w:
            return order[:len(order) - len(order) % len(DIALECTS)]
        pool.remove(w)
        order.append(w)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()
    words = json.loads((ROOT / "public" / "dictionary.json").read_text(encoding="utf-8"))["words"]
    problems = audit(words)
    flagged = {f["id"] for k, v in problems.items() if not k.startswith(("label.", "structure."))
               for f in v}
    out = {"start": START, "generated_at": datetime.now().isoformat(timespec="seconds"),
           "order": [], "dated": {}}
    pools = {}
    for dialect in DIALECTS:
        pools[dialect] = [w for w in words if w["dialect"] == dialect and eligible(w, flagged)]
        total = sum(1 for w in words if w["dialect"] == dialect)
        print(f"{dialect:10s} {len(pools[dialect]):4d} of {total:4d} eligible")
    ok = {w["id"] for ws in pools.values() for w in ws}
    order = in_turn(pools)
    out["order"] = [w["id"] for w in order]
    print(f"{len(order)} days: " + ", ".join(w["definitions"][0]["english"] for w in order))
    for day, i in DATED.items():
        if i in ok:
            out["dated"][day] = i
        else:
            print(f"dated {day}: {i} fails the rules (it needs a photo and a line in everydayWords.json); skipped")
    if args.write:
        OUT.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"wrote {OUT.relative_to(ROOT)}")
    else:
        print("dry run: add --write to save")


if __name__ == "__main__":
    sys.exit(main())
