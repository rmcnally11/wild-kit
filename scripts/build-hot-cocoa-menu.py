#!/usr/bin/env python3
"""Letter sheet: a hot cocoa menu for Lemonade Stand by Wild Kit.

One page, 612 x 792 pt. Cream field, 50 pt safe margin, white card,
raspberry header. Raspberry, lemonade, and ink come from lib/hues.ts.
Cream, white, and muted are not hues. They use the DESIGN.md tokens.

Run from the repo root:

    python3 scripts/build-hot-cocoa-menu.py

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
OUT_PDF = ROOT / "public" / "print" / "hot-cocoa-menu-letter.pdf"
OUT_PNG = ROOT / "public" / "print" / "hot-cocoa-menu-letter.png"
HUES = ROOT / "lib" / "hues.ts"
FONT_DIR = Path("/usr/share/fonts/truetype/liberation")

# Site paper. Same hex as cream in DESIGN.md. hues.ts has no cream token.
CREAM = Color(0xFF / 255, 0xF6 / 255, 0xE8 / 255)
# DESIGN.md white. hues.ts has no white token.
WHITE = Color(1, 1, 1)
# Prompt type. Same hex as muted-foreground in DESIGN.md. hues.ts has no muted token.
MUTED = Color(0x5B / 255, 0x56 / 255, 0x4F / 255)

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
BAND_H = 200
PILL_W = 270
PILL_H = 30
BAR_W = 140
BAR_H = 8
BOX_X = 66
BOX_Y = 176
BOX_W = 480
BOX_H = 270
BOX_PAD = 32
ROW_PAD = 40
PREVIEW_SCALE = 2  # 144 dpi -> 1224 x 1584

LISTING = "LEMONADE STAND BY WILD KIT"
TITLE = "Hot cocoa menu"
HEADLINE = "HOT COCOA"
SUBHEAD = "Warm cups, driveway side."
SECTION = "TODAY'S MENU"
PROMPT = "Write today's prices. Set the card on the table."
ROWS = ("Cocoa", "Big cup", "Marshmallows", "Whipped cream")
WIDEST = "Whipped cream"
RASCAL = "Rascal says: stir, then smile at the line."
NOTE = "Print at 100% on Letter paper. Tape to the table when the weather turns cold."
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


def build_pdf(path: Path, raspberry: Color, ink: Color, lemonade: Color) -> None:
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
    sheet.setFillColor(raspberry)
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

    # Ink on raspberry #E85D75 is about 5.16:1. White on that raspberry is
    # about 3.36:1, under the 4.5:1 bar. Type on the band stays ink.
    sheet.setFillColor(ink)
    sheet.setFont("WK-Bold", 74)
    require_fit(sheet, "WK-Bold", 74, HEADLINE, CARD_W - 48)
    sheet.drawCentredString(center, 598, HEADLINE)
    sheet.setFont("WK-Bold", 18)
    require_fit(sheet, "WK-Bold", 18, SUBHEAD, CARD_W - 48)
    sheet.drawCentredString(center, 566, SUBHEAD)

    sheet.setFillColor(ink)
    sheet.setFont("WK-Bold", 18)
    require_fit(sheet, "WK-Bold", 18, SECTION, CARD_W - 48)
    sheet.drawCentredString(center, 516, SECTION)
    sheet.setFillColor(MUTED)
    sheet.setFont("WK", 14)
    require_fit(sheet, "WK", 14, PROMPT, CARD_W - 48)
    sheet.drawCentredString(center, 492, PROMPT)

    bar_x = CARD_X + (CARD_W - BAR_W) / 2
    sheet.setFillColor(lemonade)
    sheet.roundRect(bar_x, 470, BAR_W, BAR_H, BAR_H / 2, fill=1, stroke=0)

    sheet.setFillColor(CREAM)
    sheet.roundRect(BOX_X, BOX_Y, BOX_W, BOX_H, 16, fill=1, stroke=0)
    sheet.setStrokeColor(ink)
    sheet.setLineWidth(1.75)
    sheet.setDash(4, 3)
    sheet.roundRect(BOX_X, BOX_Y, BOX_W, BOX_H, 16, fill=0, stroke=1)
    sheet.setDash()

    label_x = BOX_X + BOX_PAD
    sheet.setFont("WK-Bold", 22)
    widths = [sheet.stringWidth(row, "WK-Bold", 22) for row in ROWS]
    widest = sheet.stringWidth(WIDEST, "WK-Bold", 22)
    if max(widths) != widest or ROWS[widths.index(widest)] != WIDEST:
        sys.exit(f"{WIDEST!r} is not the widest label")
    for row in ROWS:
        require_fit(sheet, "WK-Bold", 22, row, widest)

    # 24 pt after the widest label's advance. pdftotext -bbox reads that as cream xMax to $ xMin.
    dollar_x = label_x + widest + 24
    line_x = dollar_x + 20
    line_end = BOX_X + BOX_W - BOX_PAD
    line_w = line_end - line_x
    if line_w < 150:
        sys.exit(f"write-in line is {line_w:.1f} pt, under 150")
    require_fit(sheet, "WK-Bold", 22, "$", line_x - dollar_x)

    # Four rows, stepped from the top of the box. (270 - 80) / 3.
    row_step = (BOX_H - 80) / 3
    first_y = BOX_Y + BOX_H - ROW_PAD
    sheet.setFillColor(ink)
    sheet.setStrokeColor(ink)
    sheet.setLineWidth(1.5)
    for index, row in enumerate(ROWS):
        baseline = first_y - index * row_step
        line_y = baseline - 2
        sheet.setFont("WK-Bold", 22)
        sheet.drawString(label_x, baseline, row)
        sheet.drawString(dollar_x, baseline, "$")
        # Under the baseline, so the line sits under the dollar instead of through its foot.
        sheet.line(line_x, line_y, line_end, line_y)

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
    raspberry, ink = read_hue("raspberry")
    lemonade, _lemonade_ink = read_hue("lemonade")
    OUT_PDF.parent.mkdir(parents=True, exist_ok=True)
    build_pdf(OUT_PDF, raspberry, ink, lemonade)
    render_png(OUT_PDF, OUT_PNG)
    print(f"wrote {OUT_PDF.relative_to(ROOT)}")
    print(f"wrote {OUT_PNG.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
