#!/usr/bin/env python3
"""Letter sheets for Bake Sale by Wild Kit.

Same print path as the lemonade PDFs in public/print: ReportLab, one
Letter page (612 x 792), Liberation Sans, cream field, ink type.
Job color is the raspberry band. The writing line stays on cream.

Copy on the price cards matches components/price-cards.tsx:
blank cards say "Tape me on", and the footer is "Cash is perfect."
"""

from __future__ import annotations

import sys
from pathlib import Path

from reportlab.lib.colors import Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "print"
FONT_DIR = Path("/usr/share/fonts/truetype/liberation")

CREAM = Color(0xFF / 255, 0xF6 / 255, 0xE8 / 255)
RASPBERRY = Color(0xE8 / 255, 0x5D / 255, 0x75 / 255)
INK = Color(0x1C / 255, 0x1A / 255, 0x19 / 255)

TAPE = "Tape me on"
CASH = "Cash is perfect."
LISTING = "Bake Sale by Wild Kit"


def register_fonts() -> None:
    bold = FONT_DIR / "LiberationSans-Bold.ttf"
    regular = FONT_DIR / "LiberationSans-Regular.ttf"
    if not bold.is_file() or not regular.is_file():
        sys.exit(f"Liberation Sans is missing in {FONT_DIR}")
    pdfmetrics.registerFont(TTFont("WK-Bold", str(bold)))
    pdfmetrics.registerFont(TTFont("WK", str(regular)))


def price_cards(path: Path) -> None:
    width, height = 612, 792
    sheet = canvas.Canvas(str(path), pagesize=(width, height))
    sheet.setTitle("Price cards")
    sheet.setAuthor("Wild Kit")
    sheet.setSubject(LISTING)

    sheet.setFillColor(CREAM)
    sheet.rect(0, 0, width, height, fill=1, stroke=0)

    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 16)
    sheet.drawString(28, 754, LISTING)
    sheet.setFont("WK", 12)
    sheet.drawString(28, 734, "Write the price on the line.")

    margin_x = 28
    gap = 12
    top = 710
    bottom = 28
    cols, rows = 2, 3
    card_w = (width - margin_x * 2 - gap) / cols
    card_h = (top - bottom - gap * (rows - 1)) / rows

    for index in range(6):
        col = index % cols
        row = index // cols
        x = margin_x + col * (card_w + gap)
        y = top - (row + 1) * card_h - row * gap
        draw_price_card(sheet, x, y, card_w, card_h)

    sheet.showPage()
    sheet.save()


def draw_price_card(sheet: canvas.Canvas, x: float, y: float, w: float, h: float) -> None:
    radius = 16
    band = 34

    sheet.setStrokeColor(INK)
    sheet.setFillColor(CREAM)
    sheet.setLineWidth(3.5)
    sheet.roundRect(x, y, w, h, radius, fill=1, stroke=1)

    sheet.saveState()
    clip = sheet.beginPath()
    clip.roundRect(x, y, w, h, radius)
    sheet.clipPath(clip, stroke=0, fill=0)
    sheet.setFillColor(RASPBERRY)
    sheet.rect(x, y + h - band, w, band, fill=1, stroke=0)
    sheet.restoreState()

    sheet.setStrokeColor(INK)
    sheet.setLineWidth(3.5)
    sheet.roundRect(x, y, w, h, radius, fill=0, stroke=1)

    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 11)
    sheet.drawCentredString(x + w / 2, y + h - 23, "BAKE SALE")

    sheet.setFont("WK-Bold", 26)
    sheet.drawCentredString(x + w / 2, y + h * 0.52, TAPE)

    line_y = y + h * 0.32
    sheet.setFont("WK-Bold", 22)
    sheet.drawString(x + 22, line_y, "$")
    sheet.setStrokeColor(INK)
    sheet.setLineWidth(1.75)
    sheet.line(x + 46, line_y - 2, x + w - 22, line_y - 2)

    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 11)
    sheet.drawCentredString(x + w / 2, y + 18, CASH)


def main() -> None:
    register_fonts()
    OUT.mkdir(parents=True, exist_ok=True)
    price_cards(OUT / "bake-price-cards-letter.pdf")


if __name__ == "__main__":
    main()
