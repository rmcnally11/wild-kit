import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { inflateSync } from "node:zlib";

import { JOB_TWO_PUBLIC } from "./brand.ts";
import { visibleBakeSheets } from "./bake-print.ts";
import { BAKE_KIT_ID } from "./kit-routes.ts";
import { kitById } from "./kits.ts";

const signPdf = readFileSync("public/print/bake-open-sign-letter.pdf");
const arrowPdf = readFileSync("public/print/bake-this-way-arrows-letter.pdf");
const signSheet = signPdf.toString("latin1");
const arrowSheet = arrowPdf.toString("latin1");
const menuCard = readFileSync("public/print/prices-menu-card-letter.pdf");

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

function sheetText(sheet: string) {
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

test("the bake open sign is one letter tent card", () => {
  assert.equal(signPdf.subarray(0, 5).toString(), "%PDF-");
  assert.equal(signSheet.split("/MediaBox [ 0 0 612 792 ]").length - 1, 1);
  assert.equal(signSheet.includes("(Open sign)"), true);
  const text = sheetText(signSheet);
  for (const line of ["We're", "open", "Back", "soon", "Fold on the line. Stand it up.", "Bake Sale by Wild Kit"]) {
    assert.equal(text.includes(line), true, line);
  }
  const lowered = text.toLowerCase();
  for (const banned of ["address", "for kids", "users", "platform", "empower", "experience", "stem", "curriculum"]) {
    assert.equal(lowered.includes(banned), false, banned);
  }
});

test("the bake arrows are two letter sheets", () => {
  assert.equal(arrowPdf.subarray(0, 5).toString(), "%PDF-");
  assert.equal(arrowSheet.split("/MediaBox [ 0 0 612 792 ]").length - 1, 2);
  assert.equal(arrowSheet.includes("(Bake sale this way)"), true);
  const text = sheetText(arrowSheet);
  for (const line of ["Bake sale", "this way", "tape here", "Bake Sale by Wild Kit"]) {
    assert.equal(text.includes(line), true, line);
  }
  assert.equal(text.split("Bake sale").length - 1, 2);
  assert.equal(text.split("this way").length - 1, 2);
  assert.equal(text.includes(".909804 .364706 .458824"), true);
  const lowered = text.toLowerCase();
  for (const banned of ["address", "for kids", "users", "platform", "empower", "experience", "stem", "curriculum"]) {
    assert.equal(lowered.includes(banned), false, banned);
  }
});

test("the sign and arrows stay hidden while Job 2 is locked", () => {
  assert.equal(JOB_TWO_PUBLIC, false);
  assert.deepEqual(visibleBakeSheets(BAKE_KIT_ID, JOB_TWO_PUBLIC), []);
  const shown = visibleBakeSheets(BAKE_KIT_ID, true);
  assert.deepEqual(
    shown.map((item) => item.href),
    [
      "/print/bake-price-cards-letter.pdf",
      "/print/bake-open-sign-letter.pdf",
      "/print/bake-this-way-arrows-letter.pdf",
    ],
  );
  assert.equal(shown[1]?.label, "Print the open sign");
  assert.equal(shown[2]?.label, "Print the arrow signs");
  assert.equal(shown[2]?.line.includes("Bake sale this way"), true);
  const bake = kitById("bake");
  assert.ok(bake);
  assert.equal(bake.saturday.includes("open sign"), true);
  const lemonadeOpen = readFileSync("components/print-open-sign.tsx", "utf8");
  const lemonadeArrows = readFileSync("components/print-arrow-signs.tsx", "utf8");
  assert.equal(lemonadeOpen.includes("Print the open sign"), true);
  assert.equal(lemonadeOpen.includes("bake-open-sign"), false);
  assert.equal(lemonadeArrows.includes('href="/print/arrow-signs-letter.pdf"'), true);
  assert.equal(lemonadeArrows.includes("Print the arrow signs"), true);
  assert.equal(lemonadeArrows.includes("bake-this-way"), false);
  const hash = createHash("sha256").update(menuCard).digest("hex");
  assert.equal(hash.startsWith("c88a4db2"), true);
});
