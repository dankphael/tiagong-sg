#!/usr/bin/env python3
"""Turn the <text> in our seal SVGs into outlines.

An SVG loaded as an image can't use the site's web fonts, so live text would
fall back to whatever the phone has. Uses the fonts the site already builds
with (Noto Serif SC and Fraunces, both SIL OFL), so run `npx next build` first:

    python3 scripts/outline-seals.py public/icons/ui/seal-cantonese.svg

Needs: pip install fonttools brotli. Files without <text> are left alone.
"""
import glob
import re
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

TEXT = re.compile(r"<text ([^>]*)>([^<]+)</text>")


def find_font(family, char, weight):
    for path in sorted(glob.glob(".next/static/media/*.woff2")):
        font = TTFont(path)
        if family in (font["name"].getDebugName(1) or "") and ord(char) in font.getBestCmap() and "fvar" in font:
            axes = {a.axisTag: a.defaultValue for a in font["fvar"].axes}
            for table in ("GSUB", "GPOS", "GDEF"):  # layout only; some builds can't be instanced
                if table in font:
                    del font[table]
            return instantiateVariableFont(font, {**axes, "wght": weight})
    sys.exit(f"No {family} with {char!r} in .next/static/media. Run `npx next build` first.")


def outline(match):
    attrs = dict(re.findall(r'([\w-]+)="([^"]*)"', match[1]))
    char = match[2].strip()
    assert len(char) == 1 and attrs["text-anchor"] == "middle", match[0]
    family = re.match(r"'([^']+)'", attrs["font-family"])[1]
    font = find_font(family, char, int(attrs["font-weight"]))
    glyphs, name = font.getGlyphSet(), font.getBestCmap()[ord(char)]
    scale = float(attrs["font-size"]) / font["head"].unitsPerEm
    x = float(attrs["x"]) - glyphs[name].width * scale / 2
    pen = SVGPathPen(glyphs)
    pen._ntos = lambda v: f"{v:.2f}".rstrip("0").rstrip(".")
    glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x, float(attrs["y"]))))
    return f'<path fill="{attrs["fill"]}" d="{pen.getCommands()}"/>'


for path in sys.argv[1:]:
    with open(path, encoding="utf-8") as f:
        svg = TEXT.sub(outline, f.read())
    with open(path, "w", encoding="utf-8") as f:
        f.write(svg)
    print("outlined", path)
