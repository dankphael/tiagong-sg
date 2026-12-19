#!/usr/bin/env python3
"""
Import a batch of Qwen-drafted entries (JSON Lines, the format asked for in
data-intake/qwen/prompt-<dialect>.txt) into public/dictionary.json.

    python3 scripts/import_qwen_batch.py <batch.jsonl> --dialect hokkien --tag verbs [--write]

Without --write it only reports what it would do. Every imported entry is
source "ai_generated" with verified_by null, so the site labels it
"AI draft" until a custodian verifies it.

Skipped, and reported:
  - lines that don't parse or miss required fields
  - low-confidence entries
  - entries already in the dictionary for that dialect: the same spelling
    (tones included) with an overlapping meaning
Entries that share a meaning with another entry but are spelled
differently are different words, so they're added and listed for review.

Qwen's "notes" are meant for native-speaker reviewers, so they're kept in
"review_notes" (not shown on the site). "sg_note" is shown as the
definition's note, and "literal"/"origin" become the etymology line.
"""
import argparse
import json
import re
import sys
import unicodedata
import uuid
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DICT = ROOT / "public" / "dictionary.json"

SYSTEMS = {
    "hokkien": "tai-lo",
    "cantonese": "jyutping",
    "teochew": "peng'im",
    "hakka": "hakka_pinyin",
    "hainanese": "hainan_pinyin",
}
REQUIRED = ("english", "romanized", "pos", "confidence")
POS = {"noun", "verb", "adjective", "adverb", "pronoun", "measure word", "particle",
       "numeral", "conjunction", "expression", "interjection"}
FREQ = {"very_common", "common", "uncommon"}
REGISTER = {"informal", "neutral", "formal", "vulgar"}


def fold(s):
    """Lower-case, spacing and hyphens removed, tone marks KEPT (bué 'buy'
    and buē 'sell' are different words), and the ⁿ / nn spellings of
    nasalisation treated as the same."""
    s = unicodedata.normalize("NFC", (s or "").lower().replace("ⁿ", "nn"))
    return re.sub(r"[\s\-'’.]", "", s)


def fold_english(s):
    """'to speak; to say' -> {'speak', 'say'}; '(things)' etc. dropped."""
    s = re.sub(r"\([^)]*\)", "", (s or "").lower())
    out = set()
    for part in re.split(r"[;,/]", s):
        part = re.sub(r"^\s*to\s+", "", part).strip().rstrip(".!?")
        if part:
            out.add(part)
    return out


def etymology(e):
    bits = []
    if e.get("literal"):
        bits.append(f"Literally '{e['literal']}'.")
    origin = (e.get("origin") or "native").strip()
    if origin and origin != "native":
        source = origin.split(":", 1)[1] if origin.startswith("other dialect:") else origin
        source = source.strip()
        bits.append(f"Borrowed from {source[:1].upper() + source[1:]}.")
    return " ".join(bits) or None


def to_entry(e, dialect, tag, now):
    ex = e.get("example") or {}
    examples = []
    if ex.get("romanized"):
        examples.append({
            "text_source_lang": ex["romanized"],
            "text_source_chars": ex.get("chars"),
            "text_target_lang": ex.get("english"),
            "source_dialect": dialect,
            "context": None,
            "formality": None,
        })
    register = e.get("register") if e.get("register") in REGISTER else None
    return {
        "id": str(uuid.uuid4()),
        "headword": {
            "traditional": e.get("chars") or "",
            "simplified": None,
            "romanized": e["romanized"],
            "english_pinyin": None,
            # Singapore spellings (kopi-o, siu dai), when the prompt asks for them
            **({"sg_spelling": [x for x in e["sg_spelling"] if isinstance(x, str) and x.strip()]}
               if isinstance(e.get("sg_spelling"), list) and e["sg_spelling"] else {}),
        },
        "dialect": dialect,
        "part_of_speech": e["pos"],
        "definitions": [{
            "order": 1,
            "english": e["english"],
            "mandarin": None,
            "examples": examples,
            "notes": e.get("sg_note"),
        }],
        "pronunciations": [{
            "type": "colloquial",
            "romanization_system": SYSTEMS[dialect],
            "romanization": e["romanized"],
            "ipa": e.get("ipa"),
            "audio_file": None,
            "tone_marks": None,
        }],
        "etymology": etymology(e),
        "tags": [tag],
        "frequency": e.get("frequency") if e.get("frequency") in FREQ else "common",
        "register": register,
        "related_words": [],
        "antonyms": [],
        "synonyms": [],
        "source": "ai_generated",
        "verified_by": None,
        "created_at": now,
        "updated_at": now,
        "notes": None,
        "review_notes": e.get("notes"),
        "draft_meta": {
            "model": "qwen",
            "confidence": e["confidence"],
            "variety": e.get("variety"),
            "origin": e.get("origin"),
        },
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("batch")
    ap.add_argument("--dialect", required=True, choices=sorted(SYSTEMS))
    ap.add_argument("--tag", required=True, help="category tag for the batch, e.g. verbs")
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()

    raw = DICT.read_text(encoding="utf-8")
    data = json.loads(raw)
    words = data["words"]
    seen_rom = {}  # folded spelling -> meanings
    seen_en = set()
    for w in words:
        if w["dialect"] == args.dialect and w.get("definitions"):
            en = fold_english(w["definitions"][0]["english"])
            seen_rom.setdefault(fold(w["headword"]["romanized"]), set()).update(en)
            seen_en |= en

    now = datetime.now().isoformat()
    added, skipped, same_meaning, end_count, n_lines = [], [], [], None, 0
    for i, line in enumerate(Path(args.batch).read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip()
        if not line:
            continue
        m = re.fullmatch(r"END\s+(\d+)", line)
        if m:
            end_count = int(m.group(1))
            continue
        n_lines += 1
        try:
            e = json.loads(line)
        except json.JSONDecodeError as err:
            skipped.append((i, line[:40], f"doesn't parse ({err.msg})"))
            continue
        missing = [k for k in REQUIRED if not e.get(k)]
        if missing:
            skipped.append((i, e.get("romanized", "?"), f"missing {', '.join(missing)}"))
            continue
        if e["pos"] not in POS:
            skipped.append((i, e["romanized"], f"unknown part of speech '{e['pos']}'"))
            continue
        if e["confidence"] == "low":
            skipped.append((i, e["romanized"], "low confidence"))
            continue
        rom, en = fold(e["romanized"]), fold_english(e["english"])
        if en & seen_rom.get(rom, set()):
            skipped.append((i, e["romanized"], "same word already in the dictionary"))
            continue
        # Same meaning but a different word (man1 and kau1 are both
        # "dollar" in Cantonese): keep it, but flag it for a reviewer.
        if en and en <= seen_en:
            same_meaning.append(e["romanized"])
        seen_rom.setdefault(rom, set()).update(en)
        seen_en |= en
        added.append(to_entry(e, args.dialect, args.tag, now))

    print(f"{n_lines} entries in batch" + (f" (END says {end_count})" if end_count is not None else " (no END line: may be cut off)"))
    print(f"{len(added)} to add, {len(skipped)} skipped")
    for i, rom, why in skipped:
        print(f"  line {i}: {rom}: {why}")
    if same_meaning:
        print(f"{len(same_meaning)} share a meaning with another entry but are different words (added, worth a look): " + ", ".join(same_meaning))
    medium = [a for a in added if a["draft_meta"]["confidence"] == "medium"]
    if medium:
        print(f"{len(medium)} medium-confidence (added, worth a speaker's check): " + ", ".join(a["headword"]["romanized"] for a in medium))

    if args.write and added:
        data["words"].extend(added)
        meta = data.get("metadata") or {}
        meta["total_words"] = len(data["words"])
        meta["last_updated"] = now
        data["metadata"] = meta
        out = json.dumps(data, indent=2, ensure_ascii=False)
        DICT.write_text(out, encoding="utf-8")
        print(f"wrote {DICT.relative_to(ROOT)} ({len(data['words'])} entries)")
    elif not args.write:
        print("dry run: add --write to save")


if __name__ == "__main__":
    sys.exit(main())
