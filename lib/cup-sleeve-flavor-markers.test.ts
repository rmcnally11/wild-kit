import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { inflateSync } from "node:zlib";

const pdf = readFileSync("public/print/cup-sleeve-flavor-markers-letter.pdf");
const png = readFileSync("public/print/cup-sleeve-flavor-markers-letter.png");
const sheet = pdf.toString("latin1");
const kit = readFileSync("app/kits/[id]/page.tsx", "utf8");
const button = readFileSync("components/print-cup-sleeve-flavor-markers.tsx", "utf8");
const cocoaButton = readFileSync("components/print-hot-cocoa-menu.tsx", "utf8");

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

test("the cup sleeve and flavor markers sheet is one letter page", () => {
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.equal(sheet.split("/MediaBox [ 0 0 612 792 ]").length - 1, 1);
  assert.equal(sheet.includes("Helvetica"), false);
  assert.equal(sheet.includes("LiberationSans"), true);
  assert.equal(png.subarray(12, 16).toString(), "IHDR");
  assert.equal(png.readUInt32BE(16), 1224);
  assert.equal(png.readUInt32BE(20), 1584);
  const text = sheetText();
  for (const line of [
    "Write your stand name",
    "tape here",
    "Cup sleeve and",
    "flavor markers",
    "by Wild Kit",
    "HOW TO MAKE IT",
    "1.  Print at 100% on Letter paper.",
    "2.  Cut on the dashed lines with a grown-up.",
    "3.  Wrap the sleeve around a 12 oz cup.",
    "     Tape the tab where it says tape here.",
    "4.  Write a flavor on each flag. Tape the",
    "     flag to a straw or craft stick.",
    "5.  Stand one flag in each pitcher.",
    "FLAVOR MARKERS",
    "Flavor:",
    "Rascal says: name a flavor nobody else has.",
    "Scissors and tape are a grown-up job.",
    "Lemonade Stand by Wild Kit",
    "getwildkit.com",
  ]) {
    assert.equal(text.includes(line), true, line);
  }
  // Raspberry from DESIGN.md (#e85d75), lemonade (#f5c518), muted-foreground (#5b564f).
  assert.equal(text.includes(".909804 .364706 .458824"), true);
  assert.equal(text.includes(".960784 .772549 .094118"), true);
  assert.equal(text.includes(".356863 .337255 .309804"), true);
  assert.equal(text.split("[3.5 2.5] 0 d").length - 1, 7);
  assert.equal(text.split("(Flavor:)").length - 1, 6);
  const shown = shownWords(text);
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

test("the cup sleeve button follows the hot cocoa menu, and the poster line stays first", () => {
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
  const sleeve = kit.indexOf("<PrintCupSleeveFlavorMarkers />");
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
      cocoa > sold &&
      sleeve > cocoa,
  );
  assert.equal(button.includes('href="/print/cup-sleeve-flavor-markers-letter.pdf"'), true);
  assert.equal(button.includes('target="_blank"'), true);
  assert.equal(button.includes('rel="noopener"'), true);
  assert.equal(button.includes("Print the cup sleeve and flavor markers"), true);
  const className = (source: string) => source.match(/className="([^"]+)"/)?.[1];
  assert.equal(className(button), className(cocoaButton));
  const cocoaBlock = kit.slice(sold, cocoa);
  assert.equal(cocoaBlock.includes(">Hot cocoa menu<"), true);
  assert.equal(cocoaBlock.includes('src="/print/hot-cocoa-menu-letter.png"'), true);
  assert.equal(kit.includes("<PrintHotCocoaMenu />"), true);
  assert.equal(cocoaButton.includes("Print the hot cocoa menu"), true);
  const block = kit.slice(cocoa, sleeve);
  assert.equal(block.includes('className="mt-8"'), true);
  assert.equal(block.includes(">Cup sleeve and flavor markers<"), true);
  assert.equal(
    block.includes("Saturday Dec 26. One letter sheet. Cut the sleeve and the flags. Write a flavor on each flag."),
    true,
  );
  assert.equal(block.includes('src="/print/cup-sleeve-flavor-markers-letter.png"'), true);
  assert.equal(block.includes("width={1224}"), true);
  assert.equal(block.includes("height={1584}"), true);
  assert.equal(
    block.includes(
      'alt="Cup sleeve and flavor markers. A cut-out sleeve for a 12 oz cup, and six flags with a blank for each flavor."',
    ),
    true,
  );
});
