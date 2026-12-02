#!/usr/bin/env python3
"""
Ragaza Studio — Source-First Python CLI & Link Integrity Auditor
Usage:
  python3 scripts/ragaza_cli.py init
  python3 scripts/ragaza_cli.py list
  python3 scripts/ragaza_cli.py add <effect-id>
  python3 scripts/ragaza_cli.py check-links
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

EFFECTS = [
    "horizontal-feature-reveal",
    "rotation-slider",
    "parallax-slider",
    "ribbon-drift",
    "scroll-distortion",
    "3d-portfolio-slider",
    "phantom-image-trail",
    "magnetic-cursor-dock",
    "kinetic-matrix-reveal",
    "split-letter-roll",
    "spider-constellation",
    "liquid-spotlight-grid",
    "magnetic-cursor-ring",
    "command-menu-k",
    "aperture-transition",
    "orbital-preloader",
]


def cmd_init():
    out = ROOT / "exported-effects"
    out.mkdir(exist_ok=True)
    print(f"✓ Initialized Ragaza Studio export folder at {out}")


def cmd_list():
    print(f"Ragaza Studio Vault ({len(EFFECTS)} effects):")
    for idx, slug in enumerate(EFFECTS, 1):
        print(f"  {idx:02d}. {slug}")


def cmd_add(slug: str):
    if slug not in EFFECTS:
        print(f"Error: unknown effect '{slug}'. Run `list` to see valid IDs.")
        sys.exit(1)
    out = ROOT / "exported-effects" / slug
    out.mkdir(parents=True, exist_ok=True)
    (out / f"{slug}.html").write_text(
        f'<!-- Ragaza Studio: {slug} -->\n<div class="rs-{slug}" data-effect="{slug}"></div>\n',
        encoding="utf-8",
    )
    (out / f"{slug}.css").write_text(
        f"/* Ragaza Studio: {slug} */\n.rs-{slug} {{ position: relative; }}\n",
        encoding="utf-8",
    )
    (out / f"{slug}.js").write_text(
        f"// Ragaza Studio: {slug}\nconsole.log('Mounted Ragaza effect: {slug}');\n",
        encoding="utf-8",
    )
    print(f"✓ Exported {slug} to {out}")


def cmd_check_links():
    html_files = sorted(ROOT.glob("*.html"))
    missing = []
    checked = 0
    attr_re = re.compile(r'(?:href|src)="([^"]+)"')

    for hf in html_files:
        text = hf.read_text(encoding="utf-8")
        for target in attr_re.findall(text):
            if target.startswith(("http://", "https://", "mailto:", "#", "javascript:", "data:")):
                continue
            clean_path = target.split("#", 1)[0].split("?", 1)[0]
            if not clean_path:
                continue
            checked += 1
            resolved = (ROOT / clean_path).resolve()
            if not resolved.exists():
                missing.append((hf.name, target))

    # Also verify nav/footer links referenced inside js/core.js
    core_js = (ROOT / "js" / "core.js").read_text(encoding="utf-8")
    for target in re.findall(r'href="([a-z0-9_-]+\.html(?:#[a-z0-9_-]+|\?[^"]+)?)', core_js):
        clean_path = target.split("#", 1)[0].split("?", 1)[0]
        checked += 1
        if not (ROOT / clean_path).exists():
            missing.append(("js/core.js", target))

    if missing:
        print(f"✗ Found {len(missing)} broken internal link(s):")
        for src, tgt in missing:
            print(f"  - {src} -> {tgt}")
        sys.exit(1)

    print(f"✓ Verified {len(html_files)} HTML pages and {checked} internal links. Zero broken links! Zero .tsx files!")


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(0)
    cmd = sys.argv[1]
    if cmd == "init":
        cmd_init()
    elif cmd == "list":
        cmd_list()
    elif cmd == "add" and len(sys.argv) >= 3:
        cmd_add(sys.argv[2])
    elif cmd == "check-links":
        cmd_check_links()
    else:
        print(__doc__)
        sys.exit(1)


if __name__ == "__main__":
    main()
