/**
 * Rebuild private/stand-pack-letter.pdf.
 * Cover, then the lemonade letter sheets, then the open / back soon tent.
 * The tent is drawn here because the lemonade sign lives on the Saturday brief
 * and has no PDF of its own. Sale sheets from the other job stay out.
 *
 *   node scripts/build-stand-pack.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outFile = path.join(root, "private", "stand-pack-letter.pdf");

const SHEETS = [
  ["public/print/arrow-signs-letter.pdf", "Arrow signs"],
  ["public/print/stand-map-letter.pdf", "Stand map"],
  ["public/print/cup-tally-letter.pdf", "Cup tally"],
  ["public/print/prices-menu-card-letter.pdf", "Menu card"],
  ["public/print/cooler-labels-letter.pdf", "Cooler labels"],
  ["public/print/come-again-stubs-letter.pdf", "Come-again stubs"],
];

const OPEN_SIGN = "Open / back soon";
const FIXED_DATE = new Date(Date.UTC(2026, 10, 30));

const CREAM = rgb(255 / 255, 246 / 255, 232 / 255);
const LEMONADE = rgb(245 / 255, 197 / 255, 24 / 255);
const INK = rgb(28 / 255, 26 / 255, 25 / 255);

function locked(name) {
  const source = readFileSync(path.join(root, "lib", "brand.ts"), "utf8");
  const match = source.match(new RegExp(`export const ${name} = "([^"]*)";`));
  if (!match) throw new Error(`Missing locked line ${name}`);
  return match[1];
}

function drawWrapped(page, text, font, size, color, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let cursor = y;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > maxWidth && line) {
      page.drawText(line, { x, y: cursor, size, font, color });
      cursor -= lineHeight;
      line = word;
    } else {
      line = next;
    }
  }
  if (line) {
    page.drawText(line, { x, y: cursor, size, font, color });
    cursor -= lineHeight;
  }
  return cursor;
}

function drawCover(page, bold, regular) {
  const face = locked("FACE_LINE");
  const master = locked("MASTER");
  const home = locked("HOME_PRINT");
  const legal = locked("LEGAL");
  const first = locked("FIRST_APP");

  page.drawRectangle({ x: 0, y: 0, width: 612, height: 792, color: CREAM });
  page.drawRectangle({ x: 0, y: 548, width: 612, height: 244, color: LEMONADE });

  page.drawText("Wild Kit", { x: 54, y: 730, size: 16, font: bold, color: INK });
  page.drawText("Saturday Stand Pack", {
    x: 54,
    y: 676,
    size: 36,
    font: bold,
    color: INK,
  });
  page.drawText(face, { x: 54, y: 640, size: 16, font: regular, color: INK });
  drawWrapped(page, master, regular, 14, INK, 54, 610, 504, 20);

  let y = 500;
  y = drawWrapped(page, home, regular, 14, INK, 54, y, 504, 20);
  y -= 6;
  page.drawText("$4. One time. Grown-up pays.", {
    x: 54,
    y,
    size: 16,
    font: bold,
    color: INK,
  });

  y -= 48;
  page.drawText("In this pack", { x: 54, y, size: 18, font: bold, color: INK });
  y -= 32;
  const labels = [...SHEETS.map(([, label]) => label), OPEN_SIGN];
  labels.forEach((label, index) => {
    page.drawText(`${index + 1}.  ${label}`, {
      x: 54,
      y,
      size: 15,
      font: regular,
      color: INK,
    });
    y -= 26;
  });

  page.drawText(`${legal}  ·  ${first}`, {
    x: 54,
    y: 48,
    size: 11,
    font: regular,
    color: INK,
  });
}

function dash(page, y, color) {
  for (let x = 48; x < 564; x += 14) {
    page.drawLine({
      start: { x, y },
      end: { x: x + 7, y },
      thickness: 2,
      color,
    });
  }
}

function drawOpenSign(page, bold, regular) {
  const fold = 396;
  page.drawRectangle({ x: 0, y: 0, width: 612, height: fold, color: INK });
  page.drawRectangle({ x: 0, y: fold, width: 612, height: 792 - fold, color: LEMONADE });

  const size = 78;
  const gap = 74;
  page.drawText("Back", { x: 56, y: fold - 120, size, font: bold, color: CREAM });
  page.drawText("soon", { x: 56, y: fold - 120 - gap, size, font: bold, color: CREAM });

  // Top half is upside down. "We're" sits closer to the fold so the tent reads We're / open.
  const right = 612 - 56;
  const line = 100;
  page.drawText("open", {
    x: right,
    y: fold + 250,
    size,
    font: bold,
    color: INK,
    rotate: degrees(180),
  });
  page.drawText("We\u2019re", {
    x: right,
    y: fold + 250 - line,
    size,
    font: bold,
    color: INK,
    rotate: degrees(180),
  });

  dash(page, fold + 3, INK);
  dash(page, fold - 4, CREAM);

  const note = "Fold on the line. Stand it up.";
  const noteSize = 12;
  const noteWidth = bold.widthOfTextAtSize(note, noteSize);
  const pillWidth = noteWidth + 28;
  const pillX = (612 - pillWidth) / 2;
  page.drawRectangle({
    x: pillX,
    y: fold - 14,
    width: pillWidth,
    height: 28,
    color: CREAM,
  });
  page.drawText(note, {
    x: pillX + 14,
    y: fold - 6,
    size: noteSize,
    font: bold,
    color: INK,
  });

  page.drawText("Lemonade Stand by Wild Kit", {
    x: 56,
    y: 36,
    size: 11,
    font: regular,
    color: CREAM,
  });
}

const doc = await PDFDocument.create();
const bold = await doc.embedFont(StandardFonts.HelveticaBold);
const regular = await doc.embedFont(StandardFonts.Helvetica);
const cover = doc.addPage([612, 792]);
drawCover(cover, bold, regular);

for (const [file] of SHEETS) {
  const bytes = readFileSync(path.join(root, file));
  const src = await PDFDocument.load(bytes, { updateMetadata: false });
  const copied = await doc.copyPages(src, src.getPageIndices());
  for (const sheet of copied) doc.addPage(sheet);
}

const sign = doc.addPage([612, 792]);
drawOpenSign(sign, bold, regular);

doc.setTitle("Saturday Stand Pack");
doc.setAuthor(locked("LEGAL"));
doc.setCreator("Wild Kit");
doc.setProducer("Wild Kit");
doc.setCreationDate(FIXED_DATE);
doc.setModificationDate(FIXED_DATE);

const bytes = await doc.save({ useObjectStreams: false });
writeFileSync(outFile, bytes);
process.stdout.write(`${path.relative(root, outFile)} ${doc.getPageCount()} pages\n`);
