#!/usr/bin/env python3
"""
Writes one ready-to-paste Qwen prompt per dialect into data-intake/qwen/,
each listing the meanings already in the dictionary so Qwen skips them.
Re-run after every import:  python3 scripts/qwen_prompts.py
See data-intake/qwen/HOW-TO.md.
"""
import json
from pathlib import Path

repo = Path(__file__).resolve().parent.parent
out = repo / "data-intake" / "qwen"
out.mkdir(parents=True, exist_ok=True)
words = json.load(open(repo / "public" / "dictionary.json", encoding="utf-8"))["words"]

DIALECTS = {
    "hokkien": dict(
        name="Hokkien",
        variety="Singapore Hokkien (the Amoy-type mix of Quanzhou and Zhangzhou speech used in Singapore)",
        homeland="Taiwan or Fujian",
        system="Tâi-lô with tone diacritics (ts/tsh, not ch/chh), hyphens between syllables",
        example="食飽未 = tsia̍h-pá-buē",
    ),
    "cantonese": dict(
        name="Cantonese",
        variety="Singapore Cantonese (Guangzhou/Hong Kong type as spoken in Singapore)",
        homeland="Hong Kong or Guangzhou",
        system="Jyutping with tone numbers 1 to 6, spaces between syllables",
        example="你好 = nei5 hou2",
    ),
    "teochew": dict(
        name="Teochew",
        variety="Singapore Teochew (Chaozhou/Shantou type as spoken in Singapore)",
        homeland="Chaozhou or Shantou",
        system="Peng'im (Guangdong Teochew romanisation) with tone numbers 1 to 8, spaces between syllables",
        example="潮州 = dio5 ziu1",
    ),
    "hakka": dict(
        name="Hakka",
        variety="Singapore Hakka. Singapore has several Hakka varieties (Hopo 河婆, Dabu 大埔, Huiyang 惠阳, Meixian 梅县). Use the Meixian standard unless the word is specific to another variety, and name the variety in \"variety\"",
        homeland="Meixian or other parts of Guangdong",
        system="Guangdong Hakka Pinyin (Meixian scheme) with tone numbers, spaces between syllables",
        example="客家 = hag5 ga1",
    ),
    "hainanese": dict(
        name="Hainanese",
        variety="Singapore Hainanese (Wenchang 文昌 type, the main variety in Singapore)",
        homeland="Wenchang or Haikou",
        system="Hainanese pinyin with tone numbers, spaces between syllables. IPA is required for every entry, since Hainanese romanisations vary; show implosives (ɓ, ɗ) in the IPA",
        example="",
    ),
}

TEMPLATE = """You are helping build tiagongSG, a free online dictionary of the Chinese dialects spoken in Singapore. Young Singaporeans use it to learn the language their grandparents speak. Native speakers will check every entry later, but your draft is what they start from, so accuracy matters far more than quantity.

DIALECT: {variety}.
THEME FOR THIS BATCH: <<WRITE THE THEME HERE, e.g. weather, at the doctor, household objects, common verbs>>
HOW MANY: up to 40 entries. Fewer correct entries are better than more uncertain ones.

RULES
1. Give each word as people in Singapore actually say it at home, at the market and at the hawker centre, not a textbook or Mandarin-derived form. If Singapore usage differs from {homeland} usage, give the Singapore form and explain the difference in "sg_note".
2. Romanisation: {system}.{example_line} Use exactly this system for every word and example. Also give IPA.
3. Characters: give the characters normally used to write the word. If there is no agreed character for a syllable, set "chars" to null. Never invent characters, and never substitute the Mandarin word.
4. Loanwords from Malay, English or other dialects are welcome; they are part of how Singapore {name} is spoken. Say where a word comes from in "origin".
5. Give one short example sentence a learner could really use, in {name} (romanised, plus characters if possible), with an English translation.
6. "confidence": "high" only if you are sure the word, meaning and pronunciation are right for Singapore {name}; "medium" if the word is right but you are unsure of the tones or the Singapore form; "low" otherwise. Leave a word out rather than guess.
7. Skip any meaning in the ALREADY IN THE DICTIONARY list below. The exception is a genuinely different word with the same English meaning (say so in "notes").
8. Output ONLY JSON Lines: one JSON object per line, with no commentary, headings or code fences. After the last entry, write one final line exactly like: END 37 (the number of entries you gave).

FIELDS (every line must have all of them; use null when something does not apply)
{{"english": "short English meaning", "chars": "characters or null", "romanized": "romanisation", "ipa": "IPA", "pos": "noun | verb | adjective | adverb | pronoun | measure word | particle | numeral | conjunction | expression | interjection", "literal": "literal meaning of the parts, or null", "example": {{"romanized": "...", "chars": "... or null", "english": "..."}}, "register": "informal | neutral | formal | vulgar", "frequency": "very_common | common | uncommon", "origin": "native | mandarin | malay | english | other dialect: <name>", "variety": "the specific variety if it matters, or null", "sg_note": "how Singapore usage differs, or null", "confidence": "high | medium | low", "notes": "anything a native-speaker reviewer should check, or null"}}

ALREADY IN THE DICTIONARY FOR {NAME_UPPER} (skip these meanings):
{existing}
"""

for dialect, info in DIALECTS.items():
    glosses = sorted({
        w["definitions"][0]["english"].strip().rstrip(".")
        for w in words
        if w["dialect"] == dialect and w.get("definitions")
    }, key=str.lower)
    text = TEMPLATE.format(
        **info,
        NAME_UPPER=info["name"].upper(),
        example_line=f" Example of the format: {info['example']}." if info["example"] else "",
        existing="; ".join(glosses),
    )
    (out / f"prompt-{dialect}.txt").write_text(text, encoding="utf-8")
    print(dialect, len(glosses), "existing meanings,", len(text), "chars")
