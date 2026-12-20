#!/usr/bin/env python3
"""Self-hosted fonts for tiagongSG, so `next build` never downloads from Google.

Builds used to fetch Fraunces, Source Sans 3, LXGW WenKai TC and Noto Serif SC
from Google Fonts through next/font/google, and a failed download failed the
whole build (Vercel previews on #27, #62, #71). This script makes the files we
commit instead:

  src/fonts/fraunces-latin.woff2, src/fonts/source-sans-latin.woff2
      The Latin files Google served, used with next/font/local (preloaded).
  src/fonts/ext/*.woff2
      The other Latin-script slices (latin-ext, Vietnamese, Greek, Cyrillic)
      as served, loaded only when a page uses those characters.
  src/fonts/cjk/*.woff2
      Google's CJK slices of WenKai (400, 700) and Noto Serif SC (variable),
      each cut down to the characters this site actually uses (everything in
      src/ and public/*.json). The full fonts are ~15 MB; this keeps about 1 MB.
  src/app/fonts.css
      The @font-face rules for ext/ and cjk/, each with a unicode-range, so a
      browser downloads a slice only when the page has one of its characters.

Characters outside the subset (new dictionary words, user comments) fall back
to the next font in --font-chinese (Songti SC, the system serif). Run
`python3 scripts/subset-fonts.py --check` to list characters in the repo the
committed fonts don't cover; rerun the full script when that list matters.

Rerunning needs Google's slices once, on a developer machine (never in a build):
check out a commit from before this change (git log -- scripts/subset-fonts.py),
run `npx next build` there, and pass that checkout's .next directory:

    python3 scripts/subset-fonts.py --from-build /path/to/old-checkout/.next

Needs fontTools and brotli (pip install fonttools brotli).
"""
import argparse
import glob
import io
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, "src", "fonts")
CSS_OUT = os.path.join(ROOT, "src", "app", "fonts.css")

# Google family name -> (file prefix, CSS family name we declare).
CJK = {
    "LXGW WenKai TC": ("wenkai", "LXGW WenKai TC"),
    "Noto Serif SC": ("noto-serif-sc", "Noto Serif SC"),
}
LATIN = {
    "Fraunces": ("fraunces", "Fraunces Ext"),
    "Source Sans 3": ("source-sans", "Source Sans 3 Ext"),
}


def used_characters():
    """Every non-ASCII character in src/ and public/*.json, as code points."""
    chars = set()
    paths = []
    for root, _, files in os.walk(os.path.join(ROOT, "src")):
        paths += [os.path.join(root, f) for f in files if f.endswith((".js", ".jsx", ".css", ".md", ".json"))]
    paths += glob.glob(os.path.join(ROOT, "public", "*.json"))
    for p in paths:
        with open(p, encoding="utf-8") as fh:
            chars.update(ord(c) for c in fh.read() if ord(c) > 0x7F)
    return chars


def parse_range(r):
    out = []
    for part in r.split(","):
        part = part.strip()[2:]
        if "?" in part:
            out.append((int(part.replace("?", "0"), 16), int(part.replace("?", "F"), 16)))
        elif "-" in part:
            a, b = part.split("-")
            out.append((int(a, 16), int(b, 16)))
        else:
            out.append((int(part, 16), int(part, 16)))
    return out


def format_range(cps):
    """Code points -> compact CSS unicode-range."""
    cps = sorted(cps)
    parts, start, prev = [], None, None
    for c in cps:
        if start is None:
            start = prev = c
        elif c == prev + 1:
            prev = c
        else:
            parts.append((start, prev))
            start = prev = c
    if start is not None:
        parts.append((start, prev))
    return ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in parts)


def read_build_faces(build_dir):
    css = "".join(open(f, encoding="utf-8").read() for f in glob.glob(os.path.join(build_dir, "static", "chunks", "**", "*.css"), recursive=True))
    faces, seen = [], set()
    for body in re.findall(r"@font-face\s*\{([^}]*)\}", css):
        if "url(" not in body:
            continue
        fam = re.search(r"font-family:\s*([^;]+)", body).group(1).strip().strip("\"'")
        src = os.path.basename(re.search(r"url\(([^)]+)\)", body).group(1).strip("\"'"))
        weight = re.search(r"font-weight:\s*([^;]+)", body)
        rng = re.search(r"unicode-range:\s*([^;]+)", body)
        key = (fam, src, weight.group(1).strip() if weight else "")
        if key in seen:
            continue
        seen.add(key)
        faces.append({"family": fam, "src": os.path.join(build_dir, "static", "media", src),
                      "weight": key[2], "range": rng.group(1).strip() if rng else ""})
    return faces


def cmap_of(path):
    from fontTools.ttLib import TTFont
    return set(TTFont(path).getBestCmap().keys())


def subset_to(path, keep, out_path):
    from fontTools import subset
    from fontTools.ttLib import TTFont
    font = TTFont(path)
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=sorted(keep))
    sub.subset(font)
    font.flavor = "woff2"
    font.save(out_path)


def build(build_dir):
    chars = used_characters()
    faces = read_build_faces(build_dir)
    by_family = {}
    for f in faces:
        by_family.setdefault(f["family"], []).append(f)
    missing = [fam for fam in list(CJK) + list(LATIN) if fam not in by_family]
    if missing:
        sys.exit(f"No Google slices for {missing} in {build_dir}: build a commit that still uses next/font/google.")

    for sub in ("cjk", "ext"):
        d = os.path.join(FONTS, sub)
        os.makedirs(d, exist_ok=True)
        for old in glob.glob(os.path.join(d, "*.woff2")):
            os.remove(old)

    rules = []
    # Latin families: the basic-Latin slice goes to next/font/local; the rest
    # are copied as served, under an "… Ext" family listed after it.
    for fam, (prefix, ext_family) in LATIN.items():
        slices = by_family[fam]
        latin = [s for s in slices if s["range"].startswith("U+0000-00FF") or s["range"].startswith("U+??")]
        if len(latin) != 1:
            sys.exit(f"Expected one basic-Latin slice for {fam}, found {len(latin)}")
        with open(latin[0]["src"], "rb") as a, open(os.path.join(FONTS, f"{prefix}-latin.woff2"), "wb") as b:
            b.write(a.read())
        for i, s in enumerate(x for x in slices if x is not latin[0]):
            name = f"{prefix}-{i:02d}.woff2"
            with open(s["src"], "rb") as a, open(os.path.join(FONTS, "ext", name), "wb") as b:
                b.write(a.read())
            rules.append((ext_family, s["weight"], f"../fonts/ext/{name}", s["range"]))

    # CJK families: each slice cut to the characters we use. Noto Serif SC
    # is one variable file per slice that Google lists once per weight, so
    # slices are grouped by file and written once.
    for fam, (prefix, css_family) in CJK.items():
        groups = {}
        for s in by_family[fam]:
            groups.setdefault(s["src"], []).append(s)
        n = 0
        for src, group in groups.items():
            rng = parse_range(group[0]["range"])
            in_slice = {c for c in chars if any(a <= c <= b for a, b in rng)}
            keep = in_slice & cmap_of(src)
            if not keep:
                continue
            weights = sorted({w for g in group for w in g["weight"].split()}, key=int)
            label = weights[0] if len(weights) == 1 else "var"
            name = f"{prefix}-{label}-{n:03d}.woff2"
            n += 1
            subset_to(src, keep, os.path.join(FONTS, "cjk", name))
            for w in weights:
                rules.append((css_family, w, f"../fonts/cjk/{name}", format_range(keep)))

    # Noto Serif SC is one variable file per slice, listed once per weight by
    # Google; collapse identical files to one rule with a weight range.
    merged = {}
    for fam, weight, url, rng in rules:
        merged.setdefault((fam, url, rng), []).append(weight)
    with open(CSS_OUT, "w", encoding="utf-8") as fh:
        fh.write("/* Generated by scripts/subset-fonts.py: do not edit by hand. */\n")
        for (fam, url, rng), weights in merged.items():
            ws = sorted({w for wt in weights for w in wt.split()}, key=int)
            weight = ws[0] if len(ws) == 1 else f"{ws[0]} {ws[-1]}"
            fh.write(f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{weight};font-display:swap;"
                     f"src:url({url}) format('woff2');unicode-range:{rng}}}\n")
    print(f"Wrote {len(merged)} @font-face rules to {os.path.relpath(CSS_OUT, ROOT)}")


def check():
    chars = {c for c in used_characters() if 0x2E80 <= c <= 0x9FFF or 0x3400 <= c <= 0x4DBF or 0xF900 <= c <= 0xFAFF}
    covered = set()
    for p in glob.glob(os.path.join(FONTS, "cjk", "wenkai-400-*.woff2")):
        covered |= cmap_of(p)
    for p in glob.glob(os.path.join(FONTS, "cjk", "noto-serif-sc-*.woff2")):
        covered |= cmap_of(p)
    missing = sorted(chars - covered)
    if missing:
        print(f"{len(missing)} Chinese characters in the repo are not in the committed fonts "
              f"(they show in the system serif): {''.join(chr(c) for c in missing)}")
        sys.exit(1)
    print(f"All {len(chars)} Chinese characters in the repo are covered.")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--from-build", help="a .next directory built with next/font/google")
    ap.add_argument("--check", action="store_true", help="list repo characters the committed fonts miss")
    args = ap.parse_args()
    if args.check:
        check()
    elif args.from_build:
        build(os.path.abspath(args.from_build))
    else:
        ap.print_help()
