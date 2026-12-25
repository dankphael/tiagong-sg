#!/usr/bin/env python3
"""
Read-only audit of public/dictionary.json. Changes nothing.

    python3 scripts/audit_dictionary.py            # summary
    python3 scripts/audit_dictionary.py --list X   # every entry for check X
    python3 scripts/audit_dictionary.py --json out.json   # all findings, with ids

Checks are named <area>.<what>. See ops/linguistics/audit-2026-12.md.
The four ux.* checks come from the owner's UX spec, section 4.2 (22 Dec 2026).
A ux.* finding is a reason to look, not proof of an error.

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


# --- UX spec 4.2 ---------------------------------------------------------
# Characters used to write one dialect's own words. Hakka shares 唔, 佢, 睇, 冇
# and 乜 with Cantonese, and Teochew shares 唔 and 乜 (Wiktionary), so those
# aren't leaks there.
CANTONESE_ONLY = set("唔咗喺嘅哋嗰冇佢睇嘢啲咁噉乜嚟攞畀")
HOKKIEN_ONLY = set("袂阮恁𪜶囝佮")
LEAKS = {
    "hokkien": CANTONESE_ONLY,
    "teochew": CANTONESE_ONLY - set("唔乜"),
    "hainanese": CANTONESE_ONLY,
    "hakka": CANTONESE_ONLY - set("唔佢睇冇乜"),
    "cantonese": HOKKIEN_ONLY,
}
PINYIN_TONES = {"\u0304": "1", "\u0301": "2", "\u030c": "3", "\u0300": "4"}


def pinyin_number(s):
    """nǐ -> ni3; a neutral tone has no number."""
    tone, out = "", ""
    for c in unicodedata.normalize("NFD", s):
        if c in PINYIN_TONES:
            tone = PINYIN_TONES[c]
        else:
            out += c
    return unicodedata.normalize("NFC", out).replace("ü", "v") + tone


def load_mandarin():
    """One common Mandarin reading per character. Characters missing from the
    file are skipped, so new words may need it extended."""
    f = ROOT / "scripts" / "data" / "mandarin-readings.json"
    return {c: pinyin_number(p) for c, p in json.loads(f.read_text(encoding="utf-8")).items()}


def load_lessons():
    """[(dialect, category, spelling, characters, meaning)] from the lesson
    phrases in staticData.js, which the dictionary page lists beside the
    dictionary entries."""
    text = (ROOT / "src" / "data" / "staticData.js").read_text(encoding="utf-8")
    block = text[text.index("export const lessons"):text.index("export const singlishPhrases")]
    out, d, cat = [], None, None
    for line in block.splitlines():
        if m := re.match(r"  (\w+): \{", line):
            d = m.group(1)
        elif m := re.match(r"\s+\"?(\w+)\"?: \[", line):
            cat = m.group(1)
        elif m := re.search(r'phrase: "([^"]*)", chinese: "([^"]*)", meaning: "([^"]*)"', line):
            out.append((d, cat, *m.groups()))
    return out


def spelling_key(s):
    """Same key for POJ and Tâi-lô spellings of one word (a-hiaⁿ = a-hiann)."""
    s = unicodedata.normalize("NFC", (s or "").lower()).replace("ⁿ", "nn").replace("o͘", "oo")
    s = re.sub(r"\bchh", "tsh", s)
    return fold(re.sub(r"\bch", "ts", s))


def spellings(w):
    """Every place an entry's own spelling is shown."""
    yield rom(w)
    for p in w.get("pronunciations") or []:
        yield p.get("romanization", p.get("romanized")) or ""
    for d in w.get("definitions") or []:
        for e in d.get("examples") or []:
            yield e.get("text_source_lang") or ""


def loose(syllable):
    """Drops the tone and spelling habits, so ni2 hau2 matches nǐ hǎo."""
    return re.sub(r"\d", "", syllable).replace("au", "ao").replace("yu", "v")


def ux_checks(words, add, lessons, mandarin):
    # Lesson phrases get the same per-entry checks, reported as ux.lessons.*
    phrases = [{"id": f"lesson:{cat}", "dialect": d, "headword": {"traditional": chars, "romanized": p},
                "definitions": [{"english": meaning}]} for d, cat, p, chars, meaning in lessons]
    entry_checks(words, add, mandarin, "ux")
    entry_checks(phrases, add, mandarin, "ux.lessons")
    duplicate_checks(words, add, lessons)


def entry_checks(words, add, mandarin, ux):
    for w in words:
        d, chars = w["dialect"], w["headword"].get("traditional") or ""
        # (a) tone numbers and tone marks mixed
        texts = [t for t in spellings(w) if t]
        digits = [t for t in texts if re.search(r"[a-zêü]\d", t.lower())]
        marks = [t for t in texts if has_marks(t.replace("ê", "e").replace("ü", "u").replace("Ê", "E"))]
        if digits and marks:
            add(f"{ux}.mixed_tones_in_entry.{d}", w, f"{digits[0]} / {marks[0]}")
        elif d == "hokkien" and digits:
            add(f"{ux}.numbers_in_a_marks_dialect.{d}", w, digits[0])
        elif d != "hokkien" and marks:
            add(f"{ux}.marks_in_a_numbers_dialect.{d}", w, marks[0])
        # (b) characters that belong to another dialect
        text = chars + "".join(e.get("text_source_lang") or "" for x in w.get("definitions") or []
                               for e in x.get("examples") or [])
        if leak := sorted(LEAKS[d] & set(text)):
            add(f"{ux}.other_dialect_characters.{d}", w, " ".join(leak))
        # (d) the spelling is simply the Mandarin pinyin
        ys, zh = sylls(rom(w)), [mandarin.get(c) for c in chars]
        if ys and len(ys) == len(zh) and all(zh):
            if ys == zh:
                add(f"{ux}.same_as_mandarin_pinyin.{d}", w, " ".join(zh))
            elif len(ys) > 1 and not has_marks(rom(w)) and [loose(y) for y in ys] == [loose(z) for z in zh]:
                add(f"{ux}.close_to_mandarin_pinyin.{d}", w, " ".join(zh))


def duplicate_checks(words, add, lessons):
    # (c) duplicate headwords: inside the dictionary, and against the lessons
    by_key, by_chars = collections.defaultdict(list), collections.defaultdict(list)
    for w in words:
        by_key[(w["dialect"], spelling_key(rom(w)))].append(w)
        if w["headword"].get("traditional"):
            by_chars[(w["dialect"], w["headword"]["traditional"])].append(w)
    for ws in by_chars.values():
        if len(ws) > 1:
            for x in ws:
                add("ux.duplicate_headword", x, " / ".join(f"{rom(y)} ({english(y)})" for y in ws))
    for d, cat, phrase, chars, meaning in lessons:
        for w in by_key.get((d, spelling_key(phrase)), []):
            a, b = fold_en(meaning), fold_en(english(w))
            if chars in (w["headword"].get("traditional"), w["headword"].get("simplified")) or a == b:
                add(f"ux.lesson_and_dictionary_duplicate.{d}", w, f"lesson {cat}: {phrase} {chars} {meaning}")


def audit(words, lessons=None, mandarin=None):
    out = collections.defaultdict(list)

    def add(check, w, detail=""):
        out[check].append({"id": w["id"], "dialect": w["dialect"], "chars": w["headword"].get("traditional"),
                           "romanized": rom(w), "english": english(w), "detail": detail})

    hok = {}
    for w in words:
        if w["dialect"] == "hokkien":
            hok.setdefault(fold(rom(w)), w)

    # One id must mean one entry: comments, saves and recordings hang off it.
    ids = collections.Counter(w["id"] for w in words)
    for w in words:
        if ids[w["id"]] > 1:
            add("structure.id_used_more_than_once", w, f"{ids[w['id']]} entries")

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
    ux_checks(words, add, load_lessons() if lessons is None else lessons,
              load_mandarin() if mandarin is None else mandarin)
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
