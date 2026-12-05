#!/usr/bin/env python3
"""Letter sheet: a sold-out sign for Lemonade Stand by Wild Kit.

One page, 612 x 792 pt. Cream field, 50 pt safe margin, white card,
coral header. Coral, lemonade, and ink come from lib/hues.ts.

Run from the repo root:

    python3 scripts/build-sold-out-sign.py

Needs reportlab, poppler-utils (pdftoppm), and Liberation Sans in
/usr/share/fonts/truetype/liberation, same print fonts as scripts/bake-print.py.
"""

from __future__ import annotations

import re
import shutil
import struct
import subprocess
import sys
from pathlib import Path

from reportlab.lib.colors import Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]
OUT_PDF = ROOT / "public" / "print" / "sold-out-sign-letter.pdf"
OUT_PNG = ROOT / "public" / "print" / "sold-out-sign-letter.png"
HUES = ROOT / "lib" / "hues.ts"
FONT_DIR = Path("/usr/share/fonts/truetype/liberation")

# Site paper. Same hex as --cream in app/globals.css. hues.ts has no cream token.
CREAM = Color(0xFF / 255, 0xF6 / 255, 0xE8 / 255)
WHITE = Color(1, 1, 1)
# Quiet body type on the white card. Not a hue.
MUTED = Color(0x5A / 255, 0x52 / 255, 0x4C / 255)

PAGE_W = 612
PAGE_H = 792
MARGIN = 50
CARD_X = MARGIN
CARD_Y = MARGIN
CARD_W = PAGE_W - MARGIN * 2
CARD_H = PAGE_H - MARGIN * 2
CARD_TOP = CARD_Y + CARD_H
RADIUS = 22
BORDER = 3
BAND_H = 210
PILL_W = 270
PILL_H = 30
BAR_W = 140
BAR_H = 8
PREVIEW_SCALE = 2  # 144 dpi -> 1224 x 1584

LISTING = "LEMONADE STAND BY WILD KIT"
TITLE = "Sold out sign"
HEADLINE = "SOLD OUT!"
SUBHEAD = "We squeezed the last drop today."
THANKS = "Thank you, neighbors!"
NEXT = "Every cup helps make next Saturday even bigger."
BACK = "BACK NEXT SATURDAY"
PROMPT = "Write your next day and time below:"
RASCAL = "Rascal says: count the jar, then high-five the crew."
NOTE = "Print at 100% on Letter paper. Tape to the table or front door when the pitcher runs dry."
SITE = "getwildkit.com"


def hex_color(value: str) -> Color:
    raw = value.removeprefix("#")
    return Color(
        int(raw[0:2], 16) / 255,
        int(raw[2:4], 16) / 255,
        int(raw[4:6], 16) / 255,
    )


def read_hue(name: str) -> tuple[Color, Color]:
    text = HUES.read_text()
    match = re.search(
        rf'{name}:\s*\{{[^}}]*bg:\s*"(#[0-9A-Fa-f]{{6}})"[^}}]*ink:\s*"(#[0-9A-Fa-f]{{6}})"',
        text,
    )
    if not match:
        sys.exit(f"{name} hue is missing from {HUES}")
    return hex_color(match.group(1)), hex_color(match.group(2))


def register_fonts() -> None:
    bold = FONT_DIR / "LiberationSans-Bold.ttf"
    regular = FONT_DIR / "LiberationSans-Regular.ttf"
    if not bold.is_file() or not regular.is_file():
        sys.exit(f"Liberation Sans is missing in {FONT_DIR}")
    pdfmetrics.registerFont(TTFont("WK-Bold", str(bold)))
    pdfmetrics.registerFont(TTFont("WK", str(regular)))


def require_fit(sheet: canvas.Canvas, font: str, size: float, line: str, limit: float) -> None:
    width = sheet.stringWidth(line, font, size)
    if width > limit:
        sys.exit(f"{line!r} is {width:.1f} pt, wider than {limit:.1f}")


def build_pdf(path: Path, coral: Color, ink: Color, lemonade: Color) -> None:
    # The canvas preamble writes the current font into the page resources.
    # The default is Helvetica, and it is not embedded. Liberation is set
    # before any drawing so that entry never lands.
    sheet = canvas.Canvas(
        str(path),
        pagesize=(PAGE_W, PAGE_H),
        invariant=1,
        pageCompression=1,
        initialFontName="WK",
        initialFontSize=11,
    )
    sheet.setFont("WK", 11)
    sheet.setTitle(TITLE)
    sheet.setAuthor("Wild Kit")
    sheet.setSubject("Lemonade Stand by Wild Kit")

    sheet.setFillColor(CREAM)
    sheet.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)

    sheet.setFillColor(WHITE)
    sheet.roundRect(CARD_X, CARD_Y, CARD_W, CARD_H, RADIUS, fill=1, stroke=0)

    sheet.saveState()
    clip = sheet.beginPath()
    clip.roundRect(CARD_X, CARD_Y, CARD_W, CARD_H, RADIUS)
    sheet.clipPath(clip, stroke=0, fill=0)
    sheet.setFillColor(coral)
    sheet.rect(CARD_X, CARD_TOP - BAND_H, CARD_W, BAND_H, fill=1, stroke=0)
    sheet.restoreState()

    sheet.setStrokeColor(ink)
    sheet.setLineWidth(BORDER)
    sheet.roundRect(CARD_X, CARD_Y, CARD_W, CARD_H, RADIUS, fill=0, stroke=1)

    center = PAGE_W / 2
    pill_x = CARD_X + (CARD_W - PILL_W) / 2
    pill_y = 668
    sheet.setFillColor(CREAM)
    sheet.roundRect(pill_x, pill_y, PILL_W, PILL_H, PILL_H / 2, fill=1, stroke=0)
    sheet.setFillColor(ink)
    sheet.setFont("WK-Bold", 11)
    require_fit(sheet, "WK-Bold", 11, LISTING, PILL_W - 24)
    # Caps sit in the middle of the 30 pt pill. Cap height is 0.688 of the em.
    sheet.drawCentredString(center, pill_y + 11.2, LISTING)

    # Ink on coral #FF7A59 is about 6.8:1. White on that coral is about 2.6:1,
    # under both the 3:1 large-text bar and the 4.5:1 subhead bar.
    sheet.setFillColor(ink)
    sheet.setFont("WK-Bold", 74)
    require_fit(sheet, "WK-Bold", 74, HEADLINE, CARD_W - 48)
    sheet.drawCentredString(center, 600, HEADLINE)
    sheet.setFont("WK-Bold", 18)
    require_fit(sheet, "WK-Bold", 18, SUBHEAD, CARD_W - 48)
    sheet.drawCentredString(center, 568, SUBHEAD)

    sheet.setFillColor(ink)
    sheet.setFont("WK-Bold", 28)
    require_fit(sheet, "WK-Bold", 28, THANKS, CARD_W - 48)
    sheet.drawCentredString(center, 492, THANKS)
    sheet.setFillColor(MUTED)
    sheet.setFont("WK", 16)
    require_fit(sheet, "WK", 16, NEXT, CARD_W - 48)
    sheet.drawCentredString(center, 458, NEXT)

    bar_x = CARD_X + (CARD_W - BAR_W) / 2
    sheet.setFillColor(lemonade)
    sheet.roundRect(bar_x, 428, BAR_W, BAR_H, BAR_H / 2, fill=1, stroke=0)

    box_x = 78
    box_y = 176
    box_w = 456
    box_h = 220
    sheet.setFillColor(CREAM)
    sheet.roundRect(box_x, box_y, box_w, box_h, 16, fill=1, stroke=0)
    sheet.setStrokeColor(ink)
    sheet.setLineWidth(1.75)
    sheet.setDash(4, 3)
    sheet.roundRect(box_x, box_y, box_w, box_h, 16, fill=0, stroke=1)
    sheet.setDash()

    sheet.setFillColor(ink)
    sheet.setFont("WK-Bold", 18)
    require_fit(sheet, "WK-Bold", 18, BACK, box_w - 48)
    sheet.drawCentredString(center, 356, BACK)
    sheet.setFillColor(MUTED)
    sheet.setFont("WK", 14)
    require_fit(sheet, "WK", 14, PROMPT, box_w - 48)
    sheet.drawCentredString(center, 328, PROMPT)

    line_x = box_x + 32
    line_w = box_w - 64
    sheet.setStrokeColor(ink)
    sheet.setLineWidth(1.5)
    sheet.line(line_x, 284, line_x + line_w, 284)
    sheet.line(line_x, 232, line_x + line_w, 232)

    sheet.setFillColor(ink)
    sheet.setFont("WK-Bold", 15)
    require_fit(sheet, "WK-Bold", 15, RASCAL, CARD_W - 56)
    sheet.drawCentredString(center, 140, RASCAL)
    sheet.setFont("WK", 11)
    require_fit(sheet, "WK", 11, NOTE, CARD_W - 40)
    sheet.drawCentredString(center, 118, NOTE)
    sheet.drawCentredString(center, 100, SITE)

    sheet.showPage()
    sheet.save()


def png_size(path: Path) -> tuple[int, int]:
    data = path.read_bytes()
    if data[12:16] != b"IHDR":
        sys.exit(f"{path} is not a PNG")
    return struct.unpack(">II", data[16:24])


def render_png(pdf: Path, png: Path) -> None:
    if shutil.which("pdftoppm") is None:
        sys.exit("pdftoppm is missing (poppler-utils)")
    prefix = png.with_suffix("")
    subprocess.run(
        ["pdftoppm", "-png", "-r", "144", "-singlefile", str(pdf), str(prefix)],
        check=True,
    )
    width, height = png_size(png)
    expect = (PAGE_W * PREVIEW_SCALE, PAGE_H * PREVIEW_SCALE)
    if (width, height) != expect:
        sys.exit(f"preview is {width}x{height}, expected {expect[0]}x{expect[1]}")


def main() -> None:
    register_fonts()
    coral, ink = read_hue("coral")
    lemonade, _lemonade_ink = read_hue("lemonade")
    OUT_PDF.parent.mkdir(parents=True, exist_ok=True)
    build_pdf(OUT_PDF, coral, ink, lemonade)
    render_png(OUT_PDF, OUT_PNG)
    print(f"wrote {OUT_PDF.relative_to(ROOT)}")
    print(f"wrote {OUT_PNG.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
