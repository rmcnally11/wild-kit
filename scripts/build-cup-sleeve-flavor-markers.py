#!/usr/bin/env python3
"""Letter sheet: a cup sleeve and flavor markers for Lemonade Stand by Wild Kit.

Saturday, Jan 2 kit. One page, 612 x 792 pt. Cream field. Left: one cut-out cup
sleeve, drawn as the true arc (annular sector) that wraps a standard 12 oz
paper cup when printed at 100%. Right: title, cut steps, and six write-in
flavor marker flags. Colors are the DESIGN.md tokens. Pattern follows
scripts/build-hot-cocoa-menu.py.

Run from the repo root:

    python3 scripts/build-cup-sleeve-flavor-markers.py

Needs reportlab, poppler-utils (pdftoppm), and Liberation Sans in
/usr/share/fonts/truetype/liberation, same print fonts as the hot cocoa,
sold-out, and tip-jar scripts.
"""

from __future__ import annotations

import math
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
OUT_PDF = ROOT / "public" / "print" / "cup-sleeve-flavor-markers-letter.pdf"
OUT_PNG = ROOT / "public" / "print" / "cup-sleeve-flavor-markers-letter.png"
FONT_DIR = Path("/usr/share/fonts/truetype/liberation")

MM = 72 / 25.4  # pt per mm


def hex_color(value: str) -> Color:
    raw = value.removeprefix("#")
    return Color(int(raw[0:2], 16) / 255, int(raw[2:4], 16) / 255, int(raw[4:6], 16) / 255)


# DESIGN.md tokens. Raspberry, lemonade, and ink match lib/hues.ts.
CREAM = hex_color("#fff6e8")
WHITE = hex_color("#ffffff")
INK = hex_color("#1c1a19")
RASPBERRY = hex_color("#e85d75")
LEMONADE = hex_color("#f5c518")
MUTED = hex_color("#5b564f")

PAGE_W = 612
PAGE_H = 792
MARGIN = 36  # 0.5 in, same as the tip jar label
PREVIEW_SCALE = 2  # 144 dpi -> 1224 x 1584

# Standard 12 oz paper cup: 90 mm rim, 60 mm base, 110 mm tall.
CUP_RIM_D = 90.0
CUP_BASE_D = 60.0
CUP_H = 110.0
SLEEVE_LOW = 25.0   # mm above the cup base
SLEEVE_HIGH = 75.0  # mm above the cup base
TAB_MM = 10.0       # overlap tab, measured on the outer arc

TITLE = "Cup sleeve and flavor markers"
PDF_TITLE = "Cup sleeve and flavor markers"
LISTING = "Lemonade Stand by Wild Kit"
BY = "by Wild Kit"
STEPS_HEAD = "HOW TO MAKE IT"
STEPS = (
    "1.  Print at 100% on Letter paper.",
    "2.  Cut on the dashed lines with a grown-up.",
    "3.  Wrap the sleeve around a 12 oz cup.",
    "     Tape the tab where it says tape here.",
    "4.  Write a flavor on each flag. Tape the",
    "     flag to a straw or craft stick.",
    "5.  Stand one flag in each pitcher.",
)
MARKERS_HEAD = "FLAVOR MARKERS"
SLEEVE_LINE_1 = "Write your stand name"
TAB_LABEL = "tape here"
FLAG_LABEL = "Flavor:"
RASCAL = "Rascal says: name a flavor nobody else has."
SAFETY = "Scissors and tape are a grown-up job."
SITE = "getwildkit.com"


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


def sleeve_geometry() -> dict[str, float]:
    """Flat pattern of the sleeve: an annular sector of the cup's cone."""
    rb = CUP_BASE_D / 2
    rt = CUP_RIM_D / 2
    k = (rt - rb) / CUP_H            # radius gain per mm of height
    slant = math.sqrt(1 + k * k)     # slant mm per vertical mm
    r_low = rb + k * SLEEVE_LOW
    r_high = rb + k * SLEEVE_HIGH
    l_in = r_low * slant / k         # slant distance from cone apex, inner arc
    l_out = r_high * slant / k       # outer arc
    wrap = 2 * math.pi * k / slant   # radians for one full turn
    tab = TAB_MM / l_out             # radians of overlap on the outer arc
    total = wrap + tab
    span = 2 * l_out * math.sin(total / 2)
    depth = l_out - l_in * math.cos(total / 2)
    return dict(
        r_low=r_low, r_high=r_high, l_in=l_in, l_out=l_out, wrap=wrap, tab=tab,
        total=total, span=span, depth=depth,
        circ_low=2 * math.pi * r_low, circ_high=2 * math.pi * r_high,
    )


def sector_path(sheet: canvas.Canvas, ax: float, ay: float, r_in: float, r_out: float,
                a0: float, a1: float):
    """Annular sector, apex at (ax, ay), angles a0..a1 in degrees from +x."""
    p = sheet.beginPath()
    p.moveTo(ax + r_out * math.cos(math.radians(a0)), ay + r_out * math.sin(math.radians(a0)))
    p.arcTo(ax - r_out, ay - r_out, ax + r_out, ay + r_out, a0, a1 - a0)
    p.arcTo(ax - r_in, ay - r_in, ax + r_in, ay + r_in, a1, a0 - a1)
    p.close()
    return p


def draw_sleeve(sheet: canvas.Canvas, g: dict[str, float]) -> tuple[float, float]:
    span = g["span"] * MM
    depth = g["depth"] * MM
    l_in = g["l_in"] * MM
    l_out = g["l_out"] * MM
    total = math.degrees(g["total"])
    wrap = math.degrees(g["wrap"])

    left = MARGIN
    bottom = (PAGE_H - span) / 2
    if bottom < MARGIN - 1:
        sys.exit(f"sleeve leaves only {bottom:.1f} pt at top and bottom")
    # Apex sits left of the page; the bisector points right (+x).
    ax = left - l_in * math.cos(math.radians(total / 2))
    ay = PAGE_H / 2
    a0 = -total / 2
    a1 = total / 2
    seam = a0 + wrap  # dashed line where the overlap tab starts

    # White sleeve body.
    sheet.setFillColor(WHITE)
    sheet.drawPath(sector_path(sheet, ax, ay, l_in, l_out, a0, a1), fill=1, stroke=0)

    # Lemonade overlap tab.
    sheet.setFillColor(LEMONADE)
    sheet.drawPath(sector_path(sheet, ax, ay, l_in, l_out, seam, a1), fill=1, stroke=0)

    # Raspberry bands along the outer and inner arcs, inside the cut line.
    band = 11
    sheet.saveState()
    sheet.clipPath(sector_path(sheet, ax, ay, l_in, l_out, a0, a1), stroke=0, fill=0)
    sheet.setFillColor(RASPBERRY)
    sheet.drawPath(sector_path(sheet, ax, ay, l_out - band, l_out + 2, a0, a1), fill=1, stroke=0)
    sheet.drawPath(sector_path(sheet, ax, ay, l_in - 2, l_in + band, a0, a1), fill=1, stroke=0)
    sheet.restoreState()

    # Dashed cut outline and dashed seam line.
    sheet.setStrokeColor(INK)
    sheet.setLineWidth(1.4)
    sheet.setDash(3.5, 2.5)
    sheet.drawPath(sector_path(sheet, ax, ay, l_in, l_out, a0, a1), fill=0, stroke=1)
    sheet.line(ax + l_in * math.cos(math.radians(seam)), ay + l_in * math.sin(math.radians(seam)),
               ax + l_out * math.cos(math.radians(seam)), ay + l_out * math.sin(math.radians(seam)))
    sheet.setDash()

    # Write-in stand name, running along the sleeve (turned a quarter turn so
    # it reads up the arc), centered on the wrap part. The write-in line runs
    # beside it, nearer the outer edge.
    mid_r = (l_in + l_out) / 2
    wrap_mid = a0 + wrap / 2
    sheet.saveState()
    sheet.translate(ax, ay)
    sheet.rotate(wrap_mid + 90)
    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 15)
    label_w = sheet.stringWidth(SLEEVE_LINE_1, "WK-Bold", 15)
    arc_room = mid_r * math.radians(wrap) - 40
    if label_w > arc_room:
        sys.exit("sleeve label is too long")
    # Local +x now runs up the arc; local +y points toward the outer edge.
    sheet.drawCentredString(0, -(mid_r + 8), SLEEVE_LINE_1)
    line_half = min(arc_room, 260) / 2
    sheet.setStrokeColor(INK)
    sheet.setLineWidth(1.2)
    sheet.line(-line_half, -(mid_r - 16), line_half, -(mid_r - 16))
    sheet.restoreState()

    # "tape here" on the tab, along the tab.
    tab_mid = (seam + a1) / 2
    sheet.saveState()
    sheet.translate(ax, ay)
    sheet.rotate(tab_mid)
    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 8)
    sheet.drawCentredString(mid_r, -3, TAB_LABEL)
    sheet.restoreState()
    return left + depth, bottom


def flag_path(sheet: canvas.Canvas, x: float, y: float, w: float, h: float, point: float):
    """Pennant: rectangle with a pointed right end. (x, y) is the lower left."""
    p = sheet.beginPath()
    p.moveTo(x, y)
    p.lineTo(x + w - point, y)
    p.lineTo(x + w, y + h / 2)
    p.lineTo(x + w - point, y + h)
    p.lineTo(x, y + h)
    p.close()
    return p


def draw_flag(sheet: canvas.Canvas, x: float, y: float, w: float, h: float) -> None:
    point = 22
    sheet.setFillColor(WHITE)
    sheet.drawPath(flag_path(sheet, x, y, w, h, point), fill=1, stroke=0)
    # Raspberry strip at the pole edge, clipped to the flag.
    sheet.saveState()
    sheet.clipPath(flag_path(sheet, x, y, w, h, point), stroke=0, fill=0)
    sheet.setFillColor(RASPBERRY)
    sheet.rect(x, y, 12, h, fill=1, stroke=0)
    sheet.restoreState()
    sheet.setStrokeColor(INK)
    sheet.setLineWidth(1.2)
    sheet.setDash(3.5, 2.5)
    sheet.drawPath(flag_path(sheet, x, y, w, h, point), fill=0, stroke=1)
    sheet.setDash()

    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 14)
    label_x = x + 24
    baseline = y + h / 2 - 5
    sheet.drawString(label_x, baseline, FLAG_LABEL)
    line_x = label_x + sheet.stringWidth(FLAG_LABEL, "WK-Bold", 14) + 8
    line_end = x + w - point - 12
    if line_end - line_x < 90:
        sys.exit("flag write-in line is too short")
    sheet.setStrokeColor(INK)
    sheet.setLineWidth(1.2)
    sheet.line(line_x, baseline - 2, line_end, baseline - 2)


def build_pdf(path: Path) -> None:
    g = sleeve_geometry()
    # Set Liberation before any drawing so Helvetica never lands
    # in the page resources (CURSOR_LESSONS.md, sold-out script).
    sheet = canvas.Canvas(
        str(path),
        pagesize=(PAGE_W, PAGE_H),
        invariant=1,
        pageCompression=1,
        initialFontName="WK",
        initialFontSize=11,
    )
    sheet.setFont("WK", 11)
    sheet.setTitle(PDF_TITLE)
    sheet.setAuthor("Wild Kit")
    sheet.setSubject(LISTING)

    sheet.setFillColor(CREAM)
    sheet.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)

    sleeve_right, _ = draw_sleeve(sheet, g)

    # Right column.
    col_x = sleeve_right + 22
    col_r = PAGE_W - MARGIN
    col_w = col_r - col_x
    cx = (col_x + col_r) / 2

    # Title pill, raspberry with ink type (ink on raspberry is 5.16:1).
    pill_h = 64
    pill_top = PAGE_H - MARGIN - 4
    pill_y = pill_top - pill_h
    sheet.setFillColor(RASPBERRY)
    sheet.roundRect(col_x, pill_y, col_w, pill_h, 18, fill=1, stroke=0)
    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 19)
    t1, t2 = "Cup sleeve and", "flavor markers"
    require_fit(sheet, "WK-Bold", 19, t1, col_w - 24)
    require_fit(sheet, "WK-Bold", 19, t2, col_w - 24)
    sheet.drawCentredString(cx, pill_y + 36, t1)
    sheet.drawCentredString(cx, pill_y + 14, t2)
    sheet.setFillColor(MUTED)
    sheet.setFont("WK", 11)
    sheet.drawCentredString(cx, pill_y - 17, BY)

    # Steps card.
    card_top = pill_y - 30
    card_h = 150
    card_y = card_top - card_h
    sheet.setFillColor(WHITE)
    sheet.roundRect(col_x, card_y, col_w, card_h, 14, fill=1, stroke=0)
    sheet.setStrokeColor(INK)
    sheet.setLineWidth(1.5)
    sheet.roundRect(col_x, card_y, col_w, card_h, 14, fill=0, stroke=1)
    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 12)
    sheet.drawString(col_x + 14, card_top - 22, STEPS_HEAD)
    sheet.setFillColor(LEMONADE)
    sheet.roundRect(col_x + 14, card_top - 31, 60, 4, 2, fill=1, stroke=0)
    sheet.setFillColor(INK)
    sheet.setFont("WK", 10.5)
    y = card_top - 48
    for line in STEPS:
        require_fit(sheet, "WK", 10.5, line, col_w - 26)
        sheet.drawString(col_x + 14, y, line)
        y -= 16

    # Flavor markers heading.
    head_y = card_y - 28
    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 12)
    sheet.drawCentredString(cx, head_y, MARKERS_HEAD)

    # Six flags.
    flags = 6
    foot_top = MARGIN + 58
    area_top = head_y - 12
    gap = 9
    flag_h = (area_top - foot_top - gap * (flags - 1)) / flags
    if flag_h < 44:
        sys.exit(f"flags are only {flag_h:.1f} pt tall")
    for i in range(flags):
        fy = area_top - (i + 1) * flag_h - i * gap
        draw_flag(sheet, col_x, fy, col_w, flag_h)

    # Footer lines.
    sheet.setFillColor(INK)
    sheet.setFont("WK-Bold", 10)
    require_fit(sheet, "WK-Bold", 10, RASCAL, col_w)
    sheet.drawCentredString(cx, MARGIN + 38, RASCAL)
    sheet.setFont("WK", 9.5)
    sheet.drawCentredString(cx, MARGIN + 24, SAFETY)
    sheet.setFont("WK", 9.5)
    sheet.drawCentredString(cx, MARGIN + 10, f"{LISTING}  ·  {SITE}")

    sheet.showPage()
    sheet.save()

    print(
        "sleeve: outer arc radius %.1f mm, inner %.1f mm, wrap %.1f deg, tab %.1f deg, "
        "flat span %.1f pt (%.2f in), depth %.1f pt (%.2f in), cup circumferences %.1f / %.1f mm"
        % (g["l_out"], g["l_in"], math.degrees(g["wrap"]), math.degrees(g["tab"]),
           g["span"] * MM, g["span"] / 25.4, g["depth"] * MM, g["depth"] / 25.4,
           g["circ_high"], g["circ_low"])
    )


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
    OUT_PDF.parent.mkdir(parents=True, exist_ok=True)
    build_pdf(OUT_PDF)
    render_png(OUT_PDF, OUT_PNG)
    print(f"wrote {OUT_PDF.relative_to(ROOT)}")
    print(f"wrote {OUT_PNG.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
