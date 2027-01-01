import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const kit = readFileSync("app/kits/[id]/page.tsx", "utf8");
const chrome = readFileSync("components/site-chrome.tsx", "utf8");

const PREVIEWS = [
  "/print/stand-map-letter.png",
  "/print/cup-tally-letter.png",
  "/print/come-again-stubs-letter.png",
  "/print/cooler-labels-letter.png",
  "/print/prices-menu-card-letter.png",
  "/print/tip-jar-label-letter.png",
  "/print/sold-out-sign-letter.png",
  "/print/hot-cocoa-menu-letter.png",
  "/print/cup-sleeve-flavor-markers-letter.png",
] as const;

const SHEET_HEADINGS = [
  "Open sign",
  "Arrow signs",
  "Stand map",
  "Cup tally",
  "Come-again stubs",
  "Cooler labels",
  "Menu card",
  "Tip jar label",
  "Sold out sign",
  "Hot cocoa menu",
  "Cup sleeve and flavor markers",
] as const;

test("letter sheet previews name their display size", () => {
  for (const src of PREVIEWS) {
    const start = kit.indexOf(`src="${src}"`);
    assert.ok(start > 0, src);
    const block = kit.slice(start, start + 420);
    assert.equal(block.includes('sizes="(min-width: 640px) 384px, calc(100vw - 3.5rem)"'), true, src);
    assert.equal(readFileSync(`public${src}`).subarray(0, 8).toString("hex"), "89504e470d0a1a0a", src);
  }
  assert.equal(PREVIEWS.length, 9);
});

test("print sheet titles are headings under Print", () => {
  const print = kit.slice(kit.indexOf('aria-labelledby="lemonade-print"'));
  assert.equal(print.includes('<h2 id="lemonade-print"'), true);
  for (const title of SHEET_HEADINGS) {
    assert.equal(
      print.includes(`<h3 className="font-sans text-sm font-extrabold uppercase">${title}</h3>`),
      true,
      title,
    );
    assert.equal(print.includes(`<p className="text-sm font-extrabold uppercase">${title}</p>`), false, title);
  }
});

test("site chrome names the nav and skips to main", () => {
  assert.equal(chrome.includes('<nav aria-label="Site"'), true);
  assert.equal(chrome.includes('href="#main"'), true);
  assert.equal(chrome.includes("Skip to content"), true);
  assert.equal(chrome.includes("focus:top-[4.5rem]"), true);
  assert.equal(chrome.includes("focus:rounded-2xl"), true);
  assert.equal(chrome.includes("focus:bg-cream"), true);
  assert.equal(chrome.includes("focus:text-ink"), true);
  assert.equal(chrome.includes("focus:ring-border"), true);
  assert.equal(chrome.includes("focus-visible:outline-2"), true);
  assert.equal(chrome.includes("focus-visible:outline-offset-[3px]"), true);
  assert.equal(chrome.includes("focus-visible:outline-ink"), true);
  const tellMe = readFileSync("components/tell-me.tsx", "utf8");
  const css = readFileSync("app/globals.css", "utf8");
  assert.equal(tellMe.includes("focus-on-ink"), true);
  assert.equal(tellMe.includes("outline-none"), false);
  assert.equal(css.includes("outline: 2px solid var(--ink)"), true);
  assert.equal(css.includes("outline-offset: 3px"), true);
  assert.equal(css.includes(".focus-on-ink:focus-visible"), true);
  assert.equal(css.includes("outline-color: var(--cream)"), true);
  for (const file of [
    "app/page.tsx",
    "app/about/page.tsx",
    "app/parents/page.tsx",
    "app/privacy/page.tsx",
    "app/apps/page.tsx",
    "app/kits/[id]/page.tsx",
    "app/pack/page.tsx",
    "app/pack/thanks/page.tsx",
  ]) {
    const source = readFileSync(file, "utf8");
    assert.equal(source.includes('id="main"'), true, file);
  }
});
