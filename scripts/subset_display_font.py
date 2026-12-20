"""Cut LXGW WenKai TC down to the Chinese characters written in the site's
own code, for src/fonts/wenkai-display-<weight>.woff2.

Dictionary words and lesson data (src/data/) are left out on purpose: those
use the phone's built-in Chinese font. Dialect names (staticData.js) and
contributor rank names (contribRules.js) are kept, since seals, dialect
cards and rank badges show them in this font.

Usage: python3 scripts/subset_display_font.py <WenKai .ttf or .woff2> <400|700> [more source files...]
Needs fonttools (pip install fonttools brotli).
"""
import glob
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from fontTools.merge import Merger
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
HAN = re.compile(r"[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3000-\u303f\uff01-\uff5e]")
# Ends of regex ranges written literally in code, not text anyone sees.
IGNORE = set("\u3400\u9fff")


def display_chars():
    chars = set()
    for f in glob.glob(str(ROOT / "src/**/*.js"), recursive=True):
        if "/src/data/" in f:
            continue
        chars |= set(HAN.findall(Path(f).read_text(encoding="utf-8")))
    static = (ROOT / "src/data/staticData.js").read_text(encoding="utf-8")
    head = static[: static.index("lessons")] if "lessons" in static else static
    for m in re.finditer(r'(?:chinese|seal)\s*:\s*"([^"]*)"', head):
        chars |= set(HAN.findall(m.group(1)))
    # Contributor rank names (拾音人 …) show as badges in this font.
    ranks = (ROOT / "src/data/contribRules.js").read_text(encoding="utf-8")
    for m in re.finditer(r'chinese\s*:\s*"([^"]*)"', ranks):
        chars |= set(HAN.findall(m.group(1)))
    return "".join(sorted(chars - IGNORE))


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    weight = sys.argv[2]
    sources = [sys.argv[1], *sys.argv[3:]]
    text = display_chars()
    with tempfile.TemporaryDirectory() as tmp:
        parts = []
        for i, src in enumerate(sources):
            out = f"{tmp}/{i}.ttf"
            subprocess.run(["pyftsubset", src, f"--text={text}", f"--output-file={out}",
                            "--layout-features=*", "--no-hinting", "--desubroutinize"], check=True)
            parts.append(out)
        font = Merger().merge(parts) if len(parts) > 1 else TTFont(parts[0])
        font.flavor = "woff2"
        dst = ROOT / f"src/fonts/wenkai-display-{weight}.woff2"
        font.save(dst)
    cmap = TTFont(dst).getBestCmap()
    missing = [c for c in text if ord(c) not in cmap]
    print(f"{dst.name}: {dst.stat().st_size} bytes, {len(text) - len(missing)}/{len(text)} characters")
    if missing:
        print("missing:", "".join(missing))


if __name__ == "__main__":
    main()
