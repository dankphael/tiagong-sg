"""Cut LXGW WenKai TC down to the Chinese characters in the site's big
headings, seals and logo, for src/fonts/wenkai-display-<weight>.woff2.
All other Chinese uses the phone's built-in font.

Usage: python3 scripts/subset_display_font.py --check
       python3 scripts/subset_display_font.py <WenKai .ttf or .woff2> <400|700> [more source files...]
Run --check after adding Chinese to a heading. Characters the font lacks
still show, in the phone's font. Needs fonttools (pip install fonttools brotli).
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


# Lines that put Chinese in a brush-font heading, seal or the logo.
DISPLAY = re.compile(r'signboard-cn|home-hero-cn|home-h2-cn|nav-brand-cn|standing-cn|PageBanner|cn=|chinese="|font-chinese-display')


def display_chars():
    chars = set()
    for f in glob.glob(str(ROOT / "src/**/*.js"), recursive=True):
        for line in Path(f).read_text(encoding="utf-8").splitlines():
            if DISPLAY.search(line):
                chars |= set(HAN.findall(line))
    # Seals and dialect names, and contributor rank names, come from data.
    static = (ROOT / "src/data/staticData.js").read_text(encoding="utf-8")
    head = static[: static.index("lessons")] if "lessons" in static else static
    ranks = (ROOT / "src/data/contribRules.js").read_text(encoding="utf-8")
    for m in re.finditer(r'(?:chinese|seal)\s*:\s*"([^"]*)"', head + ranks):
        chars |= set(HAN.findall(m.group(1)))
    return "".join(sorted(chars))


def check():
    """Exit 1 if a heading uses a character the committed fonts lack."""
    bad = False
    for w in ("400", "700"):
        cmap = TTFont(ROOT / f"src/fonts/wenkai-display-{w}.woff2").getBestCmap()
        missing = [c for c in display_chars() if ord(c) not in cmap]
        print(f"wenkai-display-{w}: " + ("missing " + "".join(missing) if missing else "covers every heading"))
        bad = bad or bool(missing)
    sys.exit(bad)


def main():
    if sys.argv[1:] == ["--check"]:
        check()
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
