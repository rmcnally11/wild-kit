import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { inflateSync } from "node:zlib";

const pdf = readFileSync("public/print/tip-jar-label-letter.pdf");
const png = readFileSync("public/print/tip-jar-label-letter.png");
const sheet = pdf.toString("latin1");
const kit = readFileSync("app/kits/[id]/page.tsx", "utf8");
const button = readFileSync("components/print-tip-jar-label.tsx", "utf8");
const menuButton = readFileSync("components/print-prices-menu-card.tsx", "utf8");

function ascii85Decode(data: string) {
  const clean = data.replace(/\s+/g, "");
  const out: number[] = [];
  let i = 0;
  while (i < clean.length) {
    if (clean[i] === "z") {
      out.push(0, 0, 0, 0);
      i += 1;
      continue;
    }
    const chunk = clean.slice(i, i + 5);
    if (chunk.length < 2) break;
    let value = 0;
    for (let j = 0; j < 5; j += 1) {
      const code = j < chunk.length ? chunk.charCodeAt(j) - 33 : 84;
      value = value * 85 + code;
    }
    const bytes = [
      Math.floor(value / 16777216) % 256,
      Math.floor(value / 65536) % 256,
      Math.floor(value / 256) % 256,
      value % 256,
    ];
    out.push(...bytes.slice(0, chunk.length === 5 ? 4 : chunk.length - 1));
    i += chunk.length;
  }
  return Buffer.from(out);
}

/** Words and drawing on the sheet. Skips Flate-only font maps. */
function sheetText() {
  const marks = sheet.matchAll(/\/Length (\d+)\s*>>\s*stream\r?\n/g);
  let text = "";
  for (const mark of marks) {
    const length = Number(mark[1]);
    const start = mark.index ?? 0;
    const head = sheet.slice(Math.max(0, start - 200), start);
    if (head.includes("/Subtype /Image")) continue;
    // ToUnicode maps match this walker and are Flate only. ASCII85-decoding them throws.
    if (!head.includes("ASCII85Decode")) continue;
    const encoded = sheet.slice(mark.index! + mark[0].length, mark.index! + mark[0].length + length);
    const raw = encoded.replace(/~>\s*$/, "");
    text += inflateSync(ascii85Decode(raw)).toString("latin1");
  }
  return text;
}

test("the tip jar label is one letter sheet", () => {
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.equal(sheet.split("/MediaBox [ 0 0 612 792 ]").length - 1, 1);
  assert.equal(png.subarray(12, 16).toString(), "IHDR");
  assert.equal(png.readUInt32BE(16), 1224);
  assert.equal(png.readUInt32BE(20), 1584);
  const text = sheetText();
  for (const line of [
    "Tip jar label",
    "by Wild Kit",
    "Cut on the dashed line. Tape one around a clean jar.",
    "TIPS",
    "Thank you!",
    "Every coin goes in the jar.",
    "Rascal says: say thanks out loud.",
    "Lemonade Stand by Wild Kit",
  ]) {
    assert.equal(text.includes(line), true, line);
  }
  for (const line of [
    "TIPS",
    "Thank you!",
    "Every coin goes in the jar.",
    "Rascal says: say thanks out loud.",
    "Lemonade Stand by Wild Kit",
  ]) {
    assert.equal(text.split(line).length - 1, 2, line);
  }
  // Sky from lib/hues.ts (#4EB3E8). One dashed cut line on each label.
  assert.equal(text.includes(".305882 .701961 .909804"), true);
  assert.equal(text.split("[3.5 2.5] 0 d").length - 1, 2);
  const lowered = text.toLowerCase();
  for (const banned of ["address", "for kids", "users", "platform", "empower", "experience", "stem", "curriculum"]) {
    assert.equal(lowered.includes(banned), false, banned);
  }
});

test("the tip jar button follows the menu card, and the poster line stays first", () => {
  const poster = kit.indexOf("{HOME_PRINT}");
  const open = kit.indexOf("<PrintOpenSign />");
  const arrows = kit.indexOf("<PrintArrowSigns />");
  const map = kit.indexOf("<PrintStandMap />");
  const tally = kit.indexOf("<PrintCupTally />");
  const stubs = kit.indexOf("<PrintComeAgainStubs />");
  const labels = kit.indexOf("<PrintCoolerLabels />");
  const menu = kit.indexOf("<PrintPricesMenuCard />");
  const tips = kit.indexOf("<PrintTipJarLabel />");
  assert.ok(
    poster > 0 &&
      open > poster &&
      arrows > open &&
      map > arrows &&
      tally > map &&
      stubs > tally &&
      labels > stubs &&
      menu > labels &&
      tips > menu,
  );
  assert.equal(button.includes('href="/print/tip-jar-label-letter.pdf"'), true);
  assert.equal(button.includes('target="_blank"'), true);
  assert.equal(button.includes('rel="noopener"'), true);
  assert.equal(button.includes("Print the tip jar label"), true);
  const className = (source: string) => source.match(/className="([^"]+)"/)?.[1];
  assert.equal(className(button), className(menuButton));
  const block = kit.slice(menu, tips);
  assert.equal(block.includes('className="mt-8"'), true);
  assert.equal(block.includes(">Tip jar label<"), true);
  assert.equal(block.includes("One letter sheet, two labels. Tape one around a clean jar."), true);
  assert.equal(block.includes('src="/print/tip-jar-label-letter.png"'), true);
  assert.equal(block.includes("width={1224}"), true);
  assert.equal(block.includes("height={1584}"), true);
  assert.equal(block.includes("alt=\"Tip jar labels. Tips. Thank you. Every coin goes in the jar. Rascal says say thanks out loud. Cut on the dashed line.\""), true);
});
