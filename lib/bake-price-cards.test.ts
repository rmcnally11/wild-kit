import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { inflateSync } from "node:zlib";

import { JOB_TWO_PUBLIC } from "./brand.ts";
import { BAKE_PRINT_KIT_ID, visibleBakeSheets } from "./bake-print.ts";
import { BAKE_KIT_ID } from "./kit-routes.ts";
import { kitById } from "./kits.ts";

const pdf = readFileSync("public/print/bake-price-cards-letter.pdf");
const sheet = pdf.toString("latin1");
const menuCard = readFileSync("public/print/prices-menu-card-letter.pdf");
const kitPage = readFileSync("app/kits/[id]/page.tsx", "utf8");
const cards = readFileSync("components/price-cards.tsx", "utf8");
const bakePrint = readFileSync("components/bake-print.tsx", "utf8");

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

/** Words on the sheet. Skips Flate-only font maps. */
function sheetText() {
  const marks = sheet.matchAll(/\/Length (\d+)\s*>>\s*stream\r?\n/g);
  let text = "";
  for (const mark of marks) {
    const length = Number(mark[1]);
    const start = mark.index ?? 0;
    const head = sheet.slice(Math.max(0, start - 300), start);
    if (!head.includes("ASCII85Decode")) continue;
    const encoded = sheet.slice(mark.index! + mark[0].length, mark.index! + mark[0].length + length);
    const raw = encoded.replace(/~>\s*$/, "");
    text += inflateSync(ascii85Decode(raw)).toString("latin1");
  }
  return text;
}

test("the bake price cards are one letter sheet a kid can fill in", () => {
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.equal(sheet.includes("ReportLab"), true);
  assert.equal(sheet.split("/MediaBox [ 0 0 612 792 ]").length - 1, 1);
  assert.equal(sheet.includes("(Price cards)"), true);
  const text = sheetText();
  for (const line of [
    "Bake Sale by Wild Kit",
    "Write the price on the line.",
    "BAKE SALE",
    "Tape me on",
    "Cash is perfect.",
  ]) {
    assert.equal(text.includes(line), true, line);
  }
  assert.equal(text.split("Tape me on").length - 1, 6);
  assert.equal(text.split("Cash is perfect.").length - 1, 6);
  assert.equal(text.split("($)").length - 1, 6);
  assert.equal(cards.includes("Tape me on"), true);
  assert.equal(cards.includes("Cash is perfect."), true);
  const lowered = text.toLowerCase();
  for (const banned of ["address", "for kids", "users", "platform", "empower", "experience", "stem", "curriculum"]) {
    assert.equal(lowered.includes(banned), false, banned);
  }
  assert.equal(text.includes(".909804 .364706 .458824"), true);
  assert.equal(text.includes(".109804 .101961 .098039"), true);
});

test("bake price cards stay hidden while Job 2 is locked", () => {
  assert.equal(JOB_TWO_PUBLIC, false);
  assert.equal(BAKE_PRINT_KIT_ID, BAKE_KIT_ID);
  assert.deepEqual(visibleBakeSheets(BAKE_KIT_ID, false), []);
  assert.deepEqual(visibleBakeSheets(BAKE_KIT_ID, JOB_TWO_PUBLIC), []);
  assert.deepEqual(visibleBakeSheets("lemonade", true), []);
  const shown = visibleBakeSheets(BAKE_KIT_ID, true);
  assert.equal(shown.length, 1);
  assert.equal(shown[0]?.label, "Print the price cards");
  assert.equal(shown[0]?.href, "/print/bake-price-cards-letter.pdf");
  assert.equal(bakePrint.includes("visibleBakeSheets(kitId, JOB_TWO_PUBLIC)"), true);
  assert.equal(bakePrint.includes("sheets.length === 0"), true);
  assert.equal(kitPage.includes("<BakePrint"), true);
  const lemonade = kitPage.slice(
    kitPage.indexOf('kit.id === "lemonade"'),
    kitPage.indexOf("<BakePrint"),
  );
  assert.equal(lemonade.includes("bake-price-cards"), false);
  assert.equal(lemonade.includes("<PrintOpenSign />"), true);
  assert.equal(lemonade.includes("<PrintArrowSigns />"), true);
  assert.equal(lemonade.includes("<PrintStandMap />"), true);
  assert.equal(lemonade.includes("<PrintCupTally />"), true);
  assert.equal(lemonade.includes("<PrintComeAgainStubs />"), true);
  assert.equal(lemonade.includes("<PrintCoolerLabels />"), true);
  assert.equal(lemonade.includes("<PrintPricesMenuCard />"), true);
  for (const file of [
    "components/print-open-sign.tsx",
    "components/print-arrow-signs.tsx",
    "components/print-stand-map.tsx",
    "components/print-cup-tally.tsx",
    "components/print-come-again-stubs.tsx",
    "components/print-cooler-labels.tsx",
    "components/print-prices-menu-card.tsx",
  ]) {
    const button = readFileSync(file, "utf8");
    assert.equal(button.includes("Print the "), true, file);
    assert.equal(button.includes("bake-price-cards"), false, file);
  }
});

test("the lemonade menu card pdf is unchanged", () => {
  const hash = createHash("sha256").update(menuCard).digest("hex");
  assert.equal(hash.startsWith("c88a4db2"), true);
});

test("the bake sale season fits cold weather without a stale date", () => {
  const bake = kitById("bake");
  assert.ok(bake);
  assert.equal(bake.season, "winter");
  assert.equal(bake.seasonLabel, "Cold weather");
  assert.equal(bake.seasonLabel.includes("Sep"), false);
  assert.equal(bake.saturday.includes("cold-weather bake sale"), true);
  assert.equal(bake.saturday.includes("Print the price cards"), true);
  assert.equal(bake.listing, "Bake Sale by Wild Kit");
});
