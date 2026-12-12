#!/usr/bin/env python3
"""Reduce PNG artwork to a small palette, keeping transparency.

The Easter-egg PNGs are flat artwork: a flag and a line of anti-aliased text.
A 16-colour palette is visually identical at their display size and is about a
quarter of the size of a full-colour PNG, which matters for page weight.

Requires Pillow:

    python3 scripts/art/quantise-png.py app/assets/images/canada-flag.png
"""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image

COLOURS = 16


def quantise(path: Path) -> None:
    before = path.stat().st_size
    image = Image.open(path).convert("RGBA")
    image.quantize(colors=COLOURS, method=Image.Quantize.FASTOCTREE).save(path, optimize=True)
    print(f"{path}: {before} -> {path.stat().st_size} bytes")


def main(arguments: list[str]) -> int:
    if not arguments:
        print(__doc__)
        return 2
    for argument in arguments:
        quantise(Path(argument))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
