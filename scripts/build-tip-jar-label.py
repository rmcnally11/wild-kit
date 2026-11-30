#!/usr/bin/env python3
"""Letter sheet: two tip jar labels for Lemonade Stand by Wild Kit.

One page, 612 x 792 pt. Cream field. Sky and ink come from lib/hues.ts.
A 10 in wrap does not fit Letter once the 0.5 in margins are in, so the
sheet uses two stacked 7.5 x 3.5 in bands (540 x 252 pt).

Run from the repo root:

    python3 scripts/build-tip-jar-label.py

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
OUT_PDF = ROOT / "public" / "print" / "tip-jar-label-letter.pdf"
OUT_PNG = ROOT / "public" / "print" / "tip-jar-label-letter.png"
HUES = ROOT / "lib" / "hues.ts"
FONT_DIR = Path("/usr/share/fonts/truetype/liberation")

# Site paper. Same hex as --cream in app/globals.css.
CREAM = Color(0xFF / 255, 0xF6 / 255, 0xE8 / 255)

PAGE_W = 612
PAGE_H = 792
MARGIN = 36  # 0.5 in
BAND_W = PAGE_W - MARGIN * 2  # 540 pt, 7.5 in
BAND_H = 252  # 3.5 in
GUTTER = 28
PILL_W = 480
PILL_H = 58
PREVIEW_SCALE = 2  # 144 dpi -> 1224 x 1584

LISTING = "Lemonade Stand by Wild Kit"
TITLE = "Tip jar label"
INSTRUCTION = "Cut on the dashed line. Tape one around a clean jar."
TIPS = "TIPS"
THANKS = "Thank you!"
COIN = "Every coin goes in the jar."
RASCAL = "Rascal says: say thanks out loud."


def hex_color(value: str) -> Color:
    raw = value.removeprefix("#")
    return Color(
        int(raw[0:2], 16) / 255,
        int(raw[2:4], 16) / 255,
        int(raw[4:6], 16) / 255,
    )


def read_sky() -> tuple[Color, Color]:
    text = HUES.read_text()
    match = re.search(
        r'sky:\s*\{[^}]*bg:\s*"(#[0-9A-Fa-f]{6})"[^}]*ink:\s*"(#[0-9A-Fa-f]{6})"',
        text,
    )
    if not match:
        sys.exit(f"Sky hue is missing from {HUES}")
    return hex_color(match.group(1)), hex_color(match.group(2))


def register_fonts() -> None:
    bold = FONT_DIR / "LiberationSans-Bold.ttf"
    regular = FONT_DIR / "LiberationSans-Regular.ttf"
    if not bold.is_file() or not regular.is_file():
        sys.exit(f"Liberation Sans is missing in {FONT_DIR}")
    pdfmetrics.registerFont(TTFont("WK-Bold", str(bold)))
    pdfmetrics.registerFont(TTFont("WK", str(regular)))


def stack_tops() -> tuple[float, float, float]:
    """Pill top, instruction baseline, and the two label bottoms.

    The pair of bands plus the heading is centered on the page. Both the
    pill and the lower band stay outside the 0.5 in margin.
    """
    instruction_gap = 16
    label_gap = 20
    stack = PILL_H + instruction_gap + label_gap + BAND_H + GUTTER + BAND_H
    top = (PAGE_H - stack) / 2
    pill_top = PAGE_H - top
    instruction_y = pill_top - PILL_H - instruction_gap
    upper_top = instruction_y - label_gap
    upper_y = upper_top - BAND_H
    lower_y = upper_y - GUTTER - BAND_H
    if top < MARGIN or lower_y < MARGIN:
        sys.exit("labels collide with the 0.5 in margin")
    return pill_top, instruction_y, lower_y


def draw_label(sheet: canvas.Canvas, x: float, y: float, sky: Color, ink: Color) -> None:
    radius = 16
    sky_band = 86
    sheet.setFillColor(CREAM)
    sheet.roundRect(x, y, BAND_W, BAND_H, radius, fill=1, stroke=0)

    sheet.saveState()
    clip = sheet.beginPath()
    clip.roundRect(x, y, BAND_W, BAND_H, radius)
    sheet.clipPath(clip, stroke=0, fill=0)
    sheet.setFillColor(sky)
    sheet.rect(x, y + BAND_H - sky_band, BAND_W, sky_band + radius, fill=1, stroke=0)
    sheet.restoreState()

    sheet.setStrokeColor(ink)
    sheet.setFillColor(ink)
    sheet.setLineWidth(1.6)
    sheet.setDash(3.5, 2.5)
    sheet.roundRect(x, y, BAND_W, BAND_H, radius, fill=0, stroke=1)
    sheet.setDash()

    sheet.setFillColor(ink)
    tips_size = 42
    sheet.setFont("WK-Bold", tips_size)
    tips_w = sheet.stringWidth(TIPS, "WK-Bold", tips_size)
    if tips_w > BAND_W - 36:
        sys.exit("TIPS does not fit the sky band")
    sheet.drawCentredString(x + BAND_W / 2, y + BAND_H - 56, TIPS)

    center = x + BAND_W / 2
    lines = (
        ("WK-Bold", 28, y + 122, THANKS),
        ("WK", 14, y + 88, COIN),
        ("WK", 11, y + 62, RASCAL),
        ("WK-Bold", 11, y + 28, LISTING),
    )
    for font, size, baseline, line in lines:
        width = sheet.stringWidth(line, font, size)
        if width > BAND_W - 48:
            sys.exit(f"{line!r} does not fit the label")
        sheet.setFont(font, size)
        sheet.drawCentredString(center, baseline, line)


def build_pdf(path: Path, sky: Color, ink: Color) -> None:
    pill_top, instruction_y, lower_y = stack_tops()
    upper_y = lower_y + BAND_H + GUTTER
    sheet = canvas.Canvas(
        str(path),
        pagesize=(PAGE_W, PAGE_H),
        invariant=1,
        pageCompression=1,
    )
    sheet.setTitle(TITLE)
    sheet.setAuthor("Wild Kit")
    sheet.setSubject(LISTING)

    sheet.setFillColor(CREAM)
    sheet.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)

    pill_x = (PAGE_W - PILL_W) / 2
    pill_y = pill_top - PILL_H
    sheet.setFillColor(sky)
    sheet.roundRect(pill_x, pill_y, PILL_W, PILL_H, PILL_H / 2, fill=1, stroke=0)
    sheet.setFillColor(ink)
    sheet.setFont("WK-Bold", 24)
    sheet.drawCentredString(PAGE_W / 2, pill_y + 28, TITLE)
    sheet.setFont("WK", 11)
    sheet.drawCentredString(PAGE_W / 2, pill_y + 12, "by Wild Kit")

    sheet.setFillColor(ink)
    sheet.setFont("WK", 11)
    sheet.drawCentredString(PAGE_W / 2, instruction_y, INSTRUCTION)

    band_x = MARGIN
    draw_label(sheet, band_x, upper_y, sky, ink)
    draw_label(sheet, band_x, lower_y, sky, ink)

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
    sky, ink = read_sky()
    OUT_PDF.parent.mkdir(parents=True, exist_ok=True)
    build_pdf(OUT_PDF, sky, ink)
    render_png(OUT_PDF, OUT_PNG)
    print(f"wrote {OUT_PDF.relative_to(ROOT)}")
    print(f"wrote {OUT_PNG.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
