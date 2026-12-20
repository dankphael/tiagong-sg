#!/usr/bin/env python3
"""
Read-only audit of public/dictionary.json. Changes nothing.

    python3 scripts/audit_dictionary.py            # summary
    python3 scripts/audit_dictionary.py --list X   # every entry for check X
    python3 scripts/audit_dictionary.py --json out.json   # all findings, with ids

Checks are named <area>.<what>. See ops/linguistics/audit-2026-12.md.
Rules per dialect (standard systems):
  cantonese  Jyutping: tone 1-6 after every syllable; -p/-t/-k syllables take 1, 3 or 6
  teochew    Peng'im: tone 1-8; stop endings written -b/-g/-h and take 4 or 8
  hakka      Meixian pinyin: tone 1-6; stop endings written -b/-d/-g and take 5 or 6
  hainanese  tone number after every syllable (numbering to be confirmed by a speaker)
  hokkien    Tâi-lô with tone marks (see hokkien-romanisation.md)
"""
import argparse
import collections
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
try:  # optional: traditional -> simplified conversion for the simplified-field check
    import opencc
    T2S = opencc.OpenCC("t2s").convert
except ImportError:  # pip install opencc-python-reimplemented (or opencc)
    T2S = None
STD = {"hokkien": "tai-lo", "cantonese": "jyutping", "teochew": "peng'im",
       "hakka": "hakka_pinyin", "hainanese": "hainan_pinyin"}


def rom(w):
    return w["headword"].get("romanized") or ""


def prom(w):
    p = w["pronunciations"][0] if w.get("pronunciations") else {}
    return p.get("romanization", p.get("romanized"))


def english(w):
    return w["definitions"][0]["english"] if w.get("definitions") else ""


def has_marks(s):
    return any(unicodedata.combining(c) for c in unicodedata.normalize("NFD", s)) or "ⁿ" in s


def sylls(s):
    return [y for y in re.split(r"[\s\-,/()?!.]+", s.lower()) if y]


def fold(s):
    return re.sub(r"[\s\-'’.]", "", unicodedata.normalize("NFC", (s or "").lower()))


def fold_en(s):
    s = re.sub(r"\([^)]*\)", "", (s or "").lower())
    return re.sub(r"^to ", "", s).strip(" .!?")


def tone_problem(dialect, syl):
    m = re.fullmatch(r"([a-zêéèôòóüṳ̀-ͯ]+)(\d+)", unicodedata.normalize("NFD", syl))
    if not m:
        return None
    body, t = m.group(1), int(m.group(2))
    stop = lambda codas: re.search(rf"(?<!n)[{codas}]$", body)
    if dialect == "cantonese":
        if not 1 <= t <= 6:
            return "tone outside 1-6"
        if stop("ptk") and t not in (1, 3, 6):
            return f"-p/-t/-k syllable with tone {t}"
        if re.match(r"(tsh?|ch|sh|zh|x|q|r|v)", body):
            return "initial not in Jyutping"
    elif dialect == "teochew":
        if not 1 <= t <= 8:
            return "tone outside 1-8"
        if stop("ptk"):
            return "ending -p/-t/-k (Peng'im writes -b/-g/-h)"
        if stop("bgh") and t not in (4, 8):
            return f"stop ending with tone {t}"
        if not stop("bgh") and t in (4, 8):
            return f"open syllable with stop tone {t}"
    elif dialect == "hakka":
        if not 1 <= t <= 6:
            return "tone outside 1-6"
        if stop("ptkh"):
            return "ending -p/-t/-k/-h (Meixian writes -b/-d/-g)"
        if stop("bd") and t not in (5, 6):
            return f"stop ending with tone {t}"
    elif dialect == "hainanese":
        if not 1 <= t <= 8:
            return "tone outside 1-8"
    return None


def audit(words):
    out = collections.defaultdict(list)

    def add(check, w, detail=""):
        out[check].append({"id": w["id"], "dialect": w["dialect"], "chars": w["headword"].get("traditional"),
                           "romanized": rom(w), "english": english(w), "detail": detail})

    hok = {}
    for w in words:
        if w["dialect"] == "hokkien":
            hok.setdefault(fold(rom(w)), w)

    for w in words:
        d, r = w["dialect"], rom(w)
        p = w["pronunciations"][0] if w.get("pronunciations") else {}
        # 1. labels and structure
        if p.get("romanization_system") != STD[d]:
            add(f"label.{d}.{p.get('romanization_system')}", w)
        if "romanization" not in p:
            add("structure.pronunciation_key_romanized", w)
        elif prom(w) != r:
            add("structure.headword_differs_from_pronunciation", w, prom(w))
        if not w["headword"].get("traditional"):
            add("missing.characters", w)
        # headword.simplified must be the same word in simplified characters,
        # not a Mandarin equivalent (e.g. 吃饱了吗 for 食飽未)
        t, simp = w["headword"].get("traditional") or "", w["headword"].get("simplified")
        if t and not simp:
            add("simplified.missing", w)
        elif t and simp and len(simp) != len(t):
            add("simplified.different_word", w, simp)
        elif t and simp and T2S:
            same = all(a == b or a == T2S(b) or T2S(a) == T2S(b) for a, b in zip(simp, t))
            if not same:
                add("simplified.different_word", w, simp)
        m = re.fullmatch(r"(\d+)月", w["headword"].get("traditional") or "")
        if m and re.search(rf"(^|\s|[^\d]){m.group(1)}$", r):
            add(f"format.month_number_as_digit.{d}", w)
            continue
        # 2. known single errors
        if d == "cantonese" and "好" in (w["headword"].get("traditional") or "") and re.search(r"\bhou3\b", r):
            add("known.cantonese_hou3", w)
        # 3. romanisation from another dialect / wrong format
        if d != "hokkien":
            if fold(r) in hok and not re.search(r"\d", r):
                add(f"foreign.copied_from_hokkien.{d}", w)
            elif has_marks(r.replace("ê", "e")):  # ê is part of Peng'im, not a tone mark
                add(f"foreign.tone_marks_not_numbers.{d}", w)
            bare = [y for y in sylls(r) if not re.search(r"\d$", y)]
            if bare and fold(r) not in hok:
                add(f"format.syllable_without_tone.{d}", w, " ".join(bare))
            if d in ("hakka", "hainanese", "teochew") and re.search(r"\b(tsh?|chh?)", r) and fold(r) not in hok:
                add(f"foreign.church_style_initials.{d}", w)
            for y in sylls(r):
                prob = tone_problem(d, y)
                if prob:
                    add(f"tone.{d}.{prob.split(' with')[0]}", w, f"{y}: {prob}")
                    break
        else:
            if re.search(r"\d", r):
                add("format.hokkien_tone_digits", w)
            if not has_marks(r) and "romanization" not in p:
                add("format.hokkien_street_spelling", w)
            if re.search(r"(^|[\s\-])chh?|o͘|ⁿ", r):
                add("format.hokkien_poj_spelling", w)

    # 4. duplicates
    by_spelling, by_chars, by_en = (collections.defaultdict(list) for _ in range(3))
    for w in words:
        by_spelling[(w["dialect"], fold(rom(w)))].append(w)
        if w["headword"].get("traditional"):
            by_chars[(w["dialect"], w["headword"]["traditional"])].append(w)
        by_en[(w["dialect"], fold_en(english(w)))].append(w)
    for (d, key), ws in by_spelling.items():
        chars = {x["headword"].get("traditional") for x in ws}
        if len(ws) > 1 and len(chars) < len(ws):
            for x in ws:
                add("duplicate.same_spelling_same_chars", x, f"{len(ws)} entries")
    for (d, key), ws in by_chars.items():
        if len(ws) > 1 and len({fold(rom(x)) for x in ws}) > 1:
            for x in ws:
                add("duplicate.same_chars_different_spelling", x, " / ".join(rom(y) for y in ws))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--list")
    ap.add_argument("--json")
    a = ap.parse_args()
    words = json.loads((ROOT / "public" / "dictionary.json").read_text(encoding="utf-8"))["words"]
    out = audit(words)
    if a.json:
        Path(a.json).write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    if a.list:
        for f in out.get(a.list, []):
            print(f"{f['chars'] or '-'}\t{f['romanized']}\t{f['english']}\t{f['detail']}\t{f['id']}")
        return
    print(f"{len(words)} entries")
    for k in sorted(out):
        print(f"{len(out[k]):5d}  {k}")
    if not T2S:
        print("(opencc not installed: the simplified check only compares lengths)")
    content = {f["id"] for k, v in out.items() if not k.startswith(("label.", "structure.", "simplified.")) for f in v}
    print(f"{len(content)} entries with at least one content problem (labels, structure and the simplified field not counted)")


if __name__ == "__main__":
    sys.exit(main())
