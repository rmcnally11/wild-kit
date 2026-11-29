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


FOLD = "Fold on the line. Stand it up."


def open_sign(path: Path) -> None:
    width, height = 612, 792
    sheet = canvas.Canvas(str(path), pagesize=(width, height))
    sheet.setTitle("Open sign")
    sheet.setAuthor("Wild Kit")
    sheet.setSubject(LISTING)

    mid = height / 2
    sheet.setFillColor(RASPBERRY)
    sheet.rect(0, mid, width, mid, fill=1, stroke=0)
    sheet.setFillColor(INK)
    sheet.rect(0, 0, width, mid, fill=1, stroke=0)

    # Top half is upside down so it reads after you fold the sheet into a tent.
    sheet.saveState()
    sheet.translate(width / 2, mid + mid / 2)
    sheet.rotate(180)
    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 78)
    sheet.drawString(-250, 28, "We're")
    sheet.drawString(-250, -62, "open")
    sheet.setFont("WK", 13)
    sheet.drawString(-250, -150, LISTING)
    draw_rascal(sheet, 78, -168, 1.15, "wave")
    sheet.restoreState()

    sheet.setFillColor(CREAM)
    sheet.setFont("WK-Bold", 78)
    sheet.drawString(56, 230, "Back")
    sheet.drawString(56, 140, "soon")
    sheet.setFont("WK", 13)
    sheet.drawString(56, 48, LISTING)
    draw_rascal(sheet, 430, 28, 1.15, "nap")

    sheet.setFillColor(CREAM)
    sheet.roundRect(168, mid - 16, 276, 32, 16, fill=1, stroke=0)
    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 11)
    sheet.drawCentredString(width / 2, mid - 4, FOLD)
    sheet.setStrokeColor(INK)
    sheet.setDash(7, 6)
    sheet.setLineWidth(2)
    sheet.line(36, mid, 156, mid)
    sheet.setStrokeColor(CREAM)
    sheet.line(456, mid, 576, mid)
    sheet.setDash()

    sheet.showPage()
    sheet.save()


def arrows(path: Path) -> None:
    sheet = canvas.Canvas(str(path), pagesize=(612, 792))
    sheet.setTitle("Bake sale this way")
    sheet.setAuthor("Wild Kit")
    sheet.setSubject(LISTING)
    for direction in (-1, 1):
        draw_arrow_page(sheet, direction)
        sheet.showPage()
    sheet.save()


def draw_arrow_page(sheet: canvas.Canvas, direction: int) -> None:
    width, height = 612, 792
    sheet.setFillColor(CREAM)
    sheet.rect(0, 0, width, height, fill=1, stroke=0)
    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 54)
    sheet.drawString(48, 680, "Bake sale")
    sheet.drawString(48, 614, "this way")
    draw_arrow(sheet, 48, 300, 516, 220, direction)
    sheet.setStrokeColor(INK)
    sheet.setDash(8, 6)
    sheet.setLineWidth(1.5)
    sheet.line(48, 132, 564, 132)
    sheet.setDash()
    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 14)
    sheet.drawCentredString(width / 2, 148, "tape here")
    sheet.setFont("WK", 12)
    sheet.drawCentredString(width / 2, 72, LISTING)


def draw_arrow(
    sheet: canvas.Canvas,
    x: float,
    y: float,
    w: float,
    h: float,
    direction: int,
) -> None:
    head = 150
    body_top = y + h * 0.72
    body_bot = y + h * 0.28
    path = sheet.beginPath()
    if direction < 0:
        path.moveTo(x, y + h / 2)
        path.lineTo(x + head, y + h)
        path.lineTo(x + head, body_top)
        path.lineTo(x + w, body_top)
        path.lineTo(x + w, body_bot)
        path.lineTo(x + head, body_bot)
        path.lineTo(x + head, y)
    else:
        path.moveTo(x + w, y + h / 2)
        path.lineTo(x + w - head, y + h)
        path.lineTo(x + w - head, body_top)
        path.lineTo(x, body_top)
        path.lineTo(x, body_bot)
        path.lineTo(x + w - head, body_bot)
        path.lineTo(x + w - head, y)
    path.close()
    sheet.setFillColor(RASPBERRY)
    sheet.setStrokeColor(INK)
    sheet.setLineWidth(4)
    sheet.setLineJoin(1)
    sheet.drawPath(path, fill=1, stroke=1)


def draw_rascal(sheet: canvas.Canvas, ox: float, oy: float, scale: float, pose: str) -> None:
    """Crooked mask from lib/rascal.tsx. Grey, black, cream. Not a new face."""
    fur = Color(0xB7 / 255, 0xAF / 255, 0xA6 / 255)
    ear = Color(0x8E / 255, 0x86 / 255, 0x80 / 255)

    def X(px: float) -> float:
        return ox + px * scale

    def Y(py: float) -> float:
        return oy + (120 - py) * scale

    def ellipse(cx: float, cy: float, rx: float, ry: float, fill: Color, stroke: Color | None, sw: float) -> None:
        sheet.saveState()
        sheet.setFillColor(fill)
        if stroke is None:
            sheet.setStrokeColor(fill)
            sheet.setLineWidth(0.1)
            stroke_on = 0
        else:
            sheet.setStrokeColor(stroke)
            sheet.setLineWidth(sw * scale)
            stroke_on = 1
        sheet.ellipse(X(cx - rx), Y(cy + ry), X(cx + rx), Y(cy - ry), fill=1, stroke=stroke_on)
        sheet.restoreState()

    ellipse(34, 36, 15, 20, ear, INK, 4)
    ellipse(34, 38, 7, 10, CREAM, None, 0)
    ellipse(86, 34, 14, 17, ear, INK, 4)
    ellipse(86, 36, 6.5, 8, CREAM, None, 0)
    sheet.setFillColor(ear)
    sheet.setStrokeColor(INK)
    sheet.setLineWidth(3 * scale)
    sheet.setLineJoin(1)
    tuft = sheet.beginPath()
    tuft.moveTo(X(46), Y(24))
    tuft.lineTo(X(58), Y(10))
    tuft.lineTo(X(44), Y(22))
    tuft.close()
    sheet.drawPath(tuft, fill=1, stroke=1)
    ellipse(58, 66, 36, 33, fur, INK, 4)
    ellipse(60, 78, 20, 16, CREAM, None, 0)

    sheet.saveState()
    sheet.translate(X(60), Y(58))
    sheet.rotate(16)
    sheet.translate(-X(60), -Y(58))
    mask = sheet.beginPath()
    quad(mask, X, Y, 22, 56, 60, 40, 98, 54, move=True)
    quad(mask, X, Y, 98, 54, 98, 74, 60, 72)
    quad(mask, X, Y, 60, 72, 22, 74, 22, 56)
    mask.close()
    sheet.setFillColor(INK)
    sheet.setStrokeColor(INK)
    sheet.drawPath(mask, fill=1, stroke=0)
    if pose == "nap":
        sheet.setStrokeColor(CREAM)
        sheet.setLineWidth(3.5 * scale)
        sheet.setLineCap(1)
        brow = sheet.beginPath()
        quad(brow, X, Y, 32, 60, 44, 50, 55, 60, move=True)
        sheet.drawPath(brow, fill=0, stroke=1)
        brow = sheet.beginPath()
        quad(brow, X, Y, 66, 58, 77, 48, 87, 58, move=True)
        sheet.drawPath(brow, fill=0, stroke=1)
    else:
        ellipse(44, 58, 12, 11, CREAM, None, 0)
        ellipse(76, 56, 10, 12, CREAM, None, 0)
        ellipse(46, 59, 5.5, 5.5, INK, None, 0)
        ellipse(76, 57, 4.6, 4.6, INK, None, 0)
        ellipse(43, 56, 1.8, 1.8, CREAM, None, 0)
        ellipse(73.5, 54.5, 1.5, 1.5, CREAM, None, 0)
    sheet.restoreState()

    ellipse(61, 74, 5.5, 4, INK, None, 0)
    sheet.setStrokeColor(INK)
    sheet.setFillColor(INK)
    sheet.setLineWidth(3 * scale)
    sheet.setLineCap(1)
    mouth = sheet.beginPath()
    if pose == "nap":
        quad(mouth, X, Y, 50, 84, 61, 87, 72, 83, move=True)
    else:
        quad(mouth, X, Y, 48, 82, 62, 90, 74, 80, move=True)
    sheet.drawPath(mouth, fill=0, stroke=1)


def quad(
    path: object,
    X,
    Y,
    x0: float,
    y0: float,
    x1: float,
    y1: float,
    x2: float,
    y2: float,
    move: bool = False,
) -> None:
    if move:
        path.moveTo(X(x0), Y(y0))
    c1x = x0 + (2 / 3) * (x1 - x0)
    c1y = y0 + (2 / 3) * (y1 - y0)
    c2x = x2 + (2 / 3) * (x1 - x2)
    c2y = y2 + (2 / 3) * (y1 - y2)
    path.curveTo(X(c1x), Y(c1y), X(c2x), Y(c2y), X(x2), Y(y2))


def main() -> None:
    register_fonts()
    OUT.mkdir(parents=True, exist_ok=True)
    wanted = sys.argv[1:] or ["cards", "sign", "arrows"]
    if "cards" in wanted:
        price_cards(OUT / "bake-price-cards-letter.pdf")
    if "sign" in wanted:
        open_sign(OUT / "bake-open-sign-letter.pdf")
    if "arrows" in wanted:
        arrows(OUT / "bake-this-way-arrows-letter.pdf")


if __name__ == "__main__":
    main()
