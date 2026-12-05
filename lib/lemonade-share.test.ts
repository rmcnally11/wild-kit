import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { DEVELOPER, JOB_TWO_PUBLIC, MASTER } from "./brand.ts";
import { sitemapPages } from "./discovery.ts";
import {
  jsonLdScript,
  LEMONADE_ORIGIN,
  LEMONADE_PAGE_PATH,
  LEMONADE_PRINTABLES,
  LEMONADE_SEARCH_DESCRIPTION,
  LEMONADE_SEARCH_TITLE,
  lemonadeCreativeWork,
  lemonadeJsonLd,
} from "./lemonade-share.ts";
import { SHARE_IMAGE_PATH, shareImageAlt, shareMetadata } from "./seo.ts";

const PRINTS = [
  "open sign",
  "arrow signs",
  "stand map",
  "cup tally",
  "come-again stubs",
  "cooler labels",
  "menu card",
  "tip jar label",
  "sold out sign",
] as const;

const PDF_BUTTONS = [
  ["components/print-arrow-signs.tsx", "/print/arrow-signs-letter.pdf"],
  ["components/print-stand-map.tsx", "/print/stand-map-letter.pdf"],
  ["components/print-cup-tally.tsx", "/print/cup-tally-letter.pdf"],
  ["components/print-come-again-stubs.tsx", "/print/come-again-stubs-letter.pdf"],
  ["components/print-cooler-labels.tsx", "/print/cooler-labels-letter.pdf"],
  ["components/print-prices-menu-card.tsx", "/print/prices-menu-card-letter.pdf"],
  ["components/print-tip-jar-label.tsx", "/print/tip-jar-label-letter.pdf"],
  ["components/print-sold-out-sign.tsx", "/print/sold-out-sign-letter.pdf"],
] as const;

function wildKitCount(value: string) {
  return value.split("Wild Kit").length - 1;
}

test("lemonade search title leads with the query and says the brand once", () => {
  assert.equal(LEMONADE_SEARCH_TITLE, "Printable Lemonade Stand Signs and Kit | Wild Kit");
  assert.ok(LEMONADE_SEARCH_TITLE.length >= 40);
  assert.ok(LEMONADE_SEARCH_TITLE.length <= 60);
  assert.equal(wildKitCount(LEMONADE_SEARCH_TITLE), 1);
  assert.equal(LEMONADE_SEARCH_TITLE.startsWith("Printable Lemonade Stand Signs"), true);
});

test("lemonade search description names the nine prints and the home letter", () => {
  assert.ok(LEMONADE_SEARCH_DESCRIPTION.length >= 140);
  assert.ok(LEMONADE_SEARCH_DESCRIPTION.length <= 160);
  const description = LEMONADE_SEARCH_DESCRIPTION.toLowerCase();
  assert.equal(LEMONADE_SEARCH_DESCRIPTION.includes("Letter 8½ × 11 at home"), true);
  assert.equal(LEMONADE_SEARCH_DESCRIPTION.includes("Free"), true);
  for (const name of PRINTS) {
    assert.equal(description.includes(name), true, name);
  }
});

test("open graph and twitter match the finished lemonade snippet", () => {
  const meta = shareMetadata({
    path: "/kits/lemonade",
    title: LEMONADE_SEARCH_TITLE,
    description: LEMONADE_SEARCH_DESCRIPTION,
    absolute: true,
    imageAlt: shareImageAlt(DEVELOPER, MASTER),
    publicPaths: sitemapPages(JOB_TWO_PUBLIC).map((page) => page.path),
  });

  const title = meta.title && typeof meta.title === "object" ? meta.title.absolute : "";
  assert.equal(title, LEMONADE_SEARCH_TITLE);
  assert.equal(meta.description, LEMONADE_SEARCH_DESCRIPTION);
  assert.equal(meta.alternates?.canonical, "/kits/lemonade");
  assert.equal(meta.openGraph?.url, "/kits/lemonade");
  assert.equal(meta.openGraph && "title" in meta.openGraph ? meta.openGraph.title : "", LEMONADE_SEARCH_TITLE);
  assert.equal(meta.openGraph?.description, LEMONADE_SEARCH_DESCRIPTION);
  assert.equal(meta.openGraph?.images?.[0]?.url, SHARE_IMAGE_PATH);
  assert.equal(meta.twitter && "title" in meta.twitter ? meta.twitter.title : "", LEMONADE_SEARCH_TITLE);
  assert.equal(meta.twitter && "description" in meta.twitter ? meta.twitter.description : "", LEMONADE_SEARCH_DESCRIPTION);
  assert.equal(wildKitCount(String(meta.openGraph && "title" in meta.openGraph ? meta.openGraph.title : "")), 1);
});

test("the kit page uses the search snippet only for lemonade", () => {
  const source = readFileSync("app/kits/[id]/page.tsx", "utf8");
  assert.equal(source.includes("kit.id === \"lemonade\""), true);
  assert.equal(source.includes("title: LEMONADE_SEARCH_TITLE"), true);
  assert.equal(source.includes("description: LEMONADE_SEARCH_DESCRIPTION"), true);
  assert.equal(source.includes("absolute: true"), true);
  assert.equal(source.includes("title: kit.name"), true);
  assert.equal(source.includes("description: kit.line"), true);
  assert.equal(source.includes("path: `/kits/${id}`"), true);
  assert.equal(source.includes('href="/kits/bake-sale"'), false);
  assert.equal(source.includes("title: kit.listing"), false);
  assert.equal(JOB_TWO_PUBLIC, false);

  const h1 = source.slice(source.indexOf("<h1"), source.indexOf("</h1>"));
  assert.equal(h1.includes("{kit.name}"), true);
  assert.equal(h1.includes("LEMONADE_SEARCH_TITLE"), false);
});

test("lemonade JSON-LD lists the printables and invents nothing else", () => {
  const layout = readFileSync("app/layout.tsx", "utf8");
  assert.equal(layout.includes(`new URL("${LEMONADE_ORIGIN}")`), true);
  assert.equal(LEMONADE_PAGE_PATH, "/kits/lemonade");

  const work = lemonadeCreativeWork();
  assert.equal(work["@type"], "CreativeWork");
  assert.equal(work.name, LEMONADE_SEARCH_TITLE);
  assert.equal(work.url, `${LEMONADE_ORIGIN}${LEMONADE_PAGE_PATH}`);
  assert.equal(work.description, LEMONADE_SEARCH_DESCRIPTION);
  assert.equal(work.hasPart.length, LEMONADE_PRINTABLES.length);
  assert.equal(work.hasPart.length, 9);
  assert.equal("contentUrl" in work.hasPart[0], false);
  assert.equal(work.hasPart[0]?.name, "Open sign");

  for (const [index, part] of LEMONADE_PRINTABLES.entries()) {
    const node = work.hasPart[index];
    assert.equal(node?.name, part.name);
    if (!("path" in part)) continue;
    assert.equal(node?.encodingFormat, "application/pdf");
    assert.equal(node?.contentUrl, `${LEMONADE_ORIGIN}${part.path}`);
  }

  const script = lemonadeJsonLd();
  assert.equal(script.includes("<"), false);
  assert.equal(jsonLdScript({ name: "</script>" }).includes("\\u003c"), true);
  for (const invented of ['"aggregateRating"', '"review"', '"offers"', '"price"', '"priceCurrency"']) {
    assert.equal(script.includes(invented), false, invented);
  }

  const source = readFileSync("app/kits/[id]/page.tsx", "utf8");
  assert.equal(source.includes('type="application/ld+json"'), true);
  assert.equal(source.includes("lemonadeJsonLd()"), true);
  const h1 = source.slice(source.indexOf("<h1"), source.indexOf("</h1>"));
  assert.equal(h1.includes("lemonadeJsonLd"), false);
});

test("lemonade search copy stays off the share denylist", () => {
  const share = readFileSync("lib/seo.test.ts", "utf8");
  const list = share.match(/const banned = (\[[\s\S]*?\])/);
  assert.ok(list?.[1]);
  const banned = JSON.parse(list[1]) as string[];
  const copy = readFileSync("lib/lemonade-share.ts", "utf8").toLowerCase();
  const page = readFileSync("app/kits/[id]/page.tsx", "utf8");
  const added = page.slice(page.indexOf("LEMONADE_SEARCH_TITLE"));
  for (const word of banned) {
    assert.equal(copy.includes(word), false, word);
    assert.equal(added.toLowerCase().includes(word), false, word);
  }
});

test("the nine prints are free to open, with no sign-in and no checkout", () => {
  const open = readFileSync("components/print-open-sign.tsx", "utf8");
  assert.equal(open.includes("window.print()"), true);
  assert.equal(open.includes("checkout"), false);
  assert.equal(open.includes("signIn"), false);
  for (const [file, href] of PDF_BUTTONS) {
    const source = readFileSync(file, "utf8");
    assert.equal(source.includes(`href="${href}"`), true, file);
    assert.equal(source.includes("checkout"), false, file);
    assert.equal(source.includes("signIn"), false, file);
    assert.equal(readFileSync(`public${href}`).subarray(0, 5).toString(), "%PDF-", href);
  }
});
