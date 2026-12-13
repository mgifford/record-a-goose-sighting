#!/usr/bin/env python3
"""Build the tiny "Goose Glyphs" icon font used by the Easter eggs.

The font imitates the two most common icon-font patterns so the exercise can
show their accessibility problems without loading a third-party library:

* a Private Use Area glyph (U+E000, a Canada goose head) that a stylesheet
  inserts with ``::before`` content, as Font Awesome does; and
* a ligature that draws the typed word ``maple_leaf`` as a maple leaf, as
  Material Symbols does. The leaf is also mapped to U+E001.

The letters that make up the ligature map to empty, zero-width glyphs. When the
ligature applies they never render; when it does not (for example when a user
stylesheet adds letter spacing) the word disappears instead of showing.

The outlines are drawn here, so the licence is the repository's own (MIT,
Crown Copyright). The maple leaf follows the geometry of the leaf in the
National Flag of Canada, with its small corner arcs drawn as straight lines.

Requires fontTools and brotli (for WOFF2):

    python3 -m pip install fonttools brotli
    python3 scripts/art/make-goose-glyphs.py

Writes app/assets/fonts/goose-glyphs.woff2.
"""

from __future__ import annotations

import io
import re
from pathlib import Path

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.ttLib import TTFont

OUTPUT = Path(__file__).resolve().parents[2] / "app/assets/fonts/goose-glyphs.woff2"

UPM = 1000
ASCENT = 800
DESCENT = -200
ICON_ADVANCE = 1000

# The National Flag of Canada leaf, as a relative SVG path in a y-down space.
# Arc segments ("a rx ry rot large sweep dx dy") keep only their end point.
LEAF_PATH = (
    "m-90 2030 45-863a95 95 0 0 0-111-98l-859 151 116-320a65 65 0 0 0-20-73"
    "l-941-762 212-99a65 65 0 0 0 34-79l-186-572 542 115a65 65 0 0 0 73-38"
    "l105-247 423 454a65 65 0 0 0 111-57l-204-1052 327 189a65 65 0 0 0 91-27"
    "l332-652 332 652a65 65 0 0 0 91 27l327-189-204 1052a65 65 0 0 0 111 57"
    "l423-454 105 247a65 65 0 0 0 73 38l542-115-186 572a65 65 0 0 0 34 79"
    "l212 99-941 762a65 65 0 0 0-20 73l116 320-859-151a95 95 0 0 0-111 98"
    "l45 863z"
)

LIGATURE_WORD = "maple_leaf"


def leaf_points() -> list[tuple[float, float]]:
    """Return the leaf outline as absolute points in font units (y up)."""
    tokens = re.findall(r"[mlaz]|-?\d+(?:\.\d+)?", LEAF_PATH)
    points: list[tuple[float, float]] = []
    x = y = 0.0
    command = ""
    index = 0
    while index < len(tokens):
        token = tokens[index]
        if token in "mlaz":
            command = token
            index += 1
            if command == "z":
                break
            continue
        if command == "a":
            # rx ry rotation large-arc sweep dx dy: keep the end point only.
            dx, dy = float(tokens[index + 5]), float(tokens[index + 6])
            index += 7
        else:
            dx, dy = float(tokens[index]), float(tokens[index + 1])
            index += 2
            if command == "m":
                command = "l"
        x, y = x + dx, y + dy
        points.append((x, y))

    # The leaf spans about x -1860..1860 and y -2000..2030 (y down).
    scale = 900 / 4030
    return [(500 + px * scale, 330 - py * scale) for px, py in points]


def draw_leaf(pen) -> None:
    points = leaf_points()
    pen.moveTo(points[0])
    for point in points[1:]:
        pen.lineTo(point)
    pen.closePath()


def draw_goose(pen) -> None:
    """A Canada goose head and neck facing right, with a chinstrap counter."""
    pen.moveTo((250, -120))
    pen.lineTo((540, -120))
    pen.curveTo((520, 100), (470, 300), (560, 470))
    pen.curveTo((600, 540), (660, 555), (705, 570))
    pen.lineTo((940, 600))
    pen.lineTo((720, 665))
    pen.curveTo((690, 770), (560, 800), (480, 730))
    pen.curveTo((420, 680), (395, 570), (380, 450))
    pen.curveTo((340, 260), (300, 100), (250, -120))
    pen.closePath()

    # The white chinstrap is a counter drawn in the opposite direction.
    pen.moveTo((470, 650))
    pen.curveTo((520, 690), (600, 690), (650, 640))
    pen.curveTo((610, 600), (560, 560), (520, 540))
    pen.curveTo((480, 570), (465, 610), (470, 650))
    pen.closePath()


def empty(pen) -> None:
    """Zero-ink glyph."""


def charstring(draw, advance: int):
    pen = T2CharStringPen(advance, None)
    draw(pen)
    return pen.getCharString()


def build() -> bytes:
    letters = sorted(set(LIGATURE_WORD) - {"_"})
    letter_names = {letter: letter for letter in letters}
    glyph_order = [".notdef", "space", "underscore", *letters, "goose", "mapleleaf"]

    cmap = {0x20: "space", ord("_"): "underscore", 0xE000: "goose", 0xE001: "mapleleaf"}
    cmap.update({ord(letter): name for letter, name in letter_names.items()})

    charstrings = {
        ".notdef": charstring(empty, 500),
        "space": charstring(empty, 250),
        "underscore": charstring(empty, 0),
        "goose": charstring(draw_goose, ICON_ADVANCE),
        "mapleleaf": charstring(draw_leaf, ICON_ADVANCE),
    }
    charstrings.update({name: charstring(empty, 0) for name in letter_names.values()})

    metrics = {
        ".notdef": (500, 0),
        "space": (250, 0),
        "underscore": (0, 0),
        "goose": (ICON_ADVANCE, 0),
        "mapleleaf": (ICON_ADVANCE, 0),
        **{name: (0, 0) for name in letter_names.values()},
    }

    builder = FontBuilder(UPM, isTTF=False)
    builder.setupGlyphOrder(glyph_order)
    builder.setupCharacterMap(cmap)
    builder.setupCFF(
        "GooseGlyphs-Regular",
        {"FullName": "Goose Glyphs", "FamilyName": "Goose Glyphs", "Weight": "Regular"},
        charstrings,
        {},
    )
    builder.setupHorizontalMetrics(metrics)
    builder.setupHorizontalHeader(ascent=ASCENT, descent=DESCENT)
    builder.setupNameTable({
        "familyName": "Goose Glyphs",
        "styleName": "Regular",
        "uniqueFontIdentifier": "GooseGlyphs-Regular-1.0",
        "fullName": "Goose Glyphs",
        "psName": "GooseGlyphs-Regular",
        "version": "Version 1.000",
        "licenseDescription": "MIT licence. Part of the Record a Goose Sighting accessibility exercise.",
    })
    builder.setupOS2(sTypoAscender=ASCENT, sTypoDescender=DESCENT, usWinAscent=ASCENT, usWinDescent=-DESCENT)
    builder.setupPost()

    components = " ".join(letter_names.get(char, "underscore") for char in LIGATURE_WORD)
    addOpenTypeFeaturesFromString(
        builder.font,
        f"languagesystem DFLT dflt;\nlanguagesystem latn dflt;\n"
        f"feature liga {{ sub {components} by mapleleaf; }} liga;\n",
    )

    buffer = io.BytesIO()
    builder.save(buffer)
    font = TTFont(io.BytesIO(buffer.getvalue()))
    font.flavor = "woff2"
    output = io.BytesIO()
    font.save(output)
    return output.getvalue()


def main() -> None:
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    data = build()
    OUTPUT.write_bytes(data)
    print(f"Wrote {OUTPUT.relative_to(OUTPUT.parents[3])} ({len(data)} bytes)")


if __name__ == "__main__":
    main()
