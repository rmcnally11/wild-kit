import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { inflateSync } from "node:zlib";

const pdf = readFileSync("public/print/hot-cocoa-menu-letter.pdf");
const png = readFileSync("public/print/hot-cocoa-menu-letter.png");
const sheet = pdf.toString("latin1");
const kit = readFileSync("app/kits/[id]/page.tsx", "utf8");
const button = readFileSync("components/print-hot-cocoa-menu.tsx", "utf8");
const soldButton = readFileSync("components/print-sold-out-sign.tsx", "utf8");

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

function shownWords(text: string) {
  return [...text.matchAll(/\((?:\\.|[^\\)])*\)/g)]
    .map((match) => match[0].slice(1, -1))
    .join(" ");
}

test("the hot cocoa menu is one letter sheet", () => {
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.equal(sheet.split("/MediaBox [ 0 0 612 792 ]").length - 1, 1);
  assert.equal(sheet.includes("Helvetica"), false);
  assert.equal(sheet.includes("LiberationSans"), true);
  assert.equal(png.subarray(12, 16).toString(), "IHDR");
  assert.equal(png.readUInt32BE(16), 1224);
  assert.equal(png.readUInt32BE(20), 1584);
  const text = sheetText();
  for (const line of [
    "LEMONADE STAND BY WILD KIT",
    "HOT COCOA",
    "Warm cups, driveway side.",
    "TODAY'S MENU",
    "Write today's prices. Set the card on the table.",
    "Cocoa",
    "Big cup",
    "Marshmallows",
    "Whipped cream",
    "Rascal says: stir, then smile at the line.",
    "Print at 100% on Letter paper. Tape to the table when the weather turns cold.",
    "getwildkit.com",
  ]) {
    assert.equal(text.includes(line), true, line);
  }
  // Raspberry from lib/hues.ts (#E85D75), lemonade (#F5C518), muted-foreground (#5b564f).
  assert.equal(text.includes(".909804 .364706 .458824"), true);
  assert.equal(text.includes(".960784 .772549 .094118"), true);
  assert.equal(text.includes(".356863 .337255 .309804"), true);
  assert.equal(text.split("[4 3] 0 d").length - 1, 1);
  assert.equal(text.split("($)").length - 1, 4);
  // The line sits 2 pt under the baseline so it clears the foot of the dollar.
  for (const line of [
    "305.8076 404 m 514 404 l",
    "305.8076 340.6667 m 514 340.6667 l",
    "305.8076 277.3333 m 514 277.3333 l",
    "305.8076 214 m 514 214 l",
  ]) {
    assert.equal(text.includes(line), true, line);
  }
  for (const baseline of ["305.8076 406 m", "305.8076 342.6667 m", "305.8076 279.3333 m", "305.8076 216 m"]) {
    assert.equal(text.includes(baseline), false, baseline);
  }
  const shown = shownWords(text);
  const withoutPercent = shown.replaceAll("100%", "");
  assert.equal(/\d/.test(withoutPercent), false);
  assert.equal(/\$\d/.test(shown), false);
  const lowered = `${text}\n${shown}`.toLowerCase();
  for (const banned of [
    "address",
    "for kids",
    "for children",
    "users",
    "platform",
    "empower",
    "experience",
    "stem",
    "curriculum",
  ]) {
    assert.equal(lowered.includes(banned), false, banned);
  }
});

test("the hot cocoa button follows the sold out sign, and the poster line stays first", () => {
  const poster = kit.indexOf("{HOME_PRINT}");
  const open = kit.indexOf("<PrintOpenSign />");
  const arrows = kit.indexOf("<PrintArrowSigns />");
  const map = kit.indexOf("<PrintStandMap />");
  const tally = kit.indexOf("<PrintCupTally />");
  const stubs = kit.indexOf("<PrintComeAgainStubs />");
  const labels = kit.indexOf("<PrintCoolerLabels />");
  const menu = kit.indexOf("<PrintPricesMenuCard />");
  const tips = kit.indexOf("<PrintTipJarLabel />");
  const sold = kit.indexOf("<PrintSoldOutSign />");
  const cocoa = kit.indexOf("<PrintHotCocoaMenu />");
  assert.ok(
    poster > 0 &&
      open > poster &&
      arrows > open &&
      map > arrows &&
      tally > map &&
      stubs > tally &&
      labels > stubs &&
      menu > labels &&
      tips > menu &&
      sold > tips &&
      cocoa > sold,
  );
  assert.equal(button.includes('href="/print/hot-cocoa-menu-letter.pdf"'), true);
  assert.equal(button.includes('target="_blank"'), true);
  assert.equal(button.includes('rel="noopener"'), true);
  assert.equal(button.includes("Print the hot cocoa menu"), true);
  const className = (source: string) => source.match(/className="([^"]+)"/)?.[1];
  assert.equal(className(button), className(soldButton));
  const block = kit.slice(sold, cocoa);
  assert.equal(block.includes('className="mt-8"'), true);
  assert.equal(block.includes(">Hot cocoa menu<"), true);
  assert.equal(
    block.includes("One letter sheet. Write today's prices. Tape it to the table when the weather turns cold."),
    true,
  );
  assert.equal(block.includes('src="/print/hot-cocoa-menu-letter.png"'), true);
  assert.equal(block.includes("width={1224}"), true);
  assert.equal(block.includes("height={1584}"), true);
  assert.equal(
    block.includes(
      'alt="Hot cocoa menu. Hot cocoa. Warm cups, driveway side. Lines for cocoa, a big cup, marshmallows, and whipped cream."',
    ),
    true,
  );
});
