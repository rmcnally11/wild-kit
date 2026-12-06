import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { DEVELOPER, JOB_TWO_PUBLIC, LEGAL, MASTER, STAND_PACK_PUBLIC } from "./brand.ts";
import { sitemapPages } from "./discovery.ts";
import {
  HOME_ORIGIN,
  HOME_SEARCH_DESCRIPTION,
  HOME_SEARCH_TITLE,
  homeJsonLd,
  homeJsonLdScript,
  homeStructuredData,
} from "./home-share.ts";
import { SHARE_IMAGE_PATH, shareImageAlt, shareMetadata } from "./seo.ts";

const SHEETS = ["open sign", "arrow signs", "stand map", "cup tally", "menu card"] as const;

const FORBIDDEN_KEYS = [
  "price",
  "pricecurrency",
  "offers",
  "offer",
  "aggregaterating",
  "review",
  "ratingvalue",
  "reviewcount",
  "bestrating",
  "worstrating",
] as const;

function wildKitCount(value: string) {
  return value.split("Wild Kit").length - 1;
}

function walkKeys(value: unknown, seen: string[]) {
  if (Array.isArray(value)) {
    for (const item of value) walkKeys(item, seen);
    return;
  }
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    seen.push(key);
    walkKeys(child, seen);
  }
}

test("homepage search title is the free printable kit and says the brand once", () => {
  assert.equal(HOME_SEARCH_TITLE, "Free Printable Lemonade Stand Kit | Wild Kit");
  assert.ok(HOME_SEARCH_TITLE.length <= 60);
  assert.ok(HOME_SEARCH_TITLE.length < 60);
  assert.equal(wildKitCount(HOME_SEARCH_TITLE), 1);
  assert.equal(HOME_SEARCH_TITLE.startsWith("Free Printable Lemonade Stand Kit"), true);
  assert.equal(HOME_SEARCH_TITLE.endsWith("| Wild Kit"), true);
});

test("homepage search description names the home print and stays under 155", () => {
  assert.equal(
    HOME_SEARCH_DESCRIPTION,
    "Free lemonade stand kit. Print at home. Letter paper: open sign, arrow signs, stand map, cup tally, menu card and more. Kids invent it. Saturday happens.",
  );
  assert.ok(HOME_SEARCH_DESCRIPTION.length < 155);
  assert.ok(HOME_SEARCH_DESCRIPTION.length >= 140);
  assert.equal(HOME_SEARCH_DESCRIPTION.includes("Letter paper"), true);
  assert.equal(HOME_SEARCH_DESCRIPTION.includes("Print at home"), true);
  assert.equal(HOME_SEARCH_DESCRIPTION.includes("Kids invent it"), true);
  assert.equal(HOME_SEARCH_DESCRIPTION.includes("Saturday happens"), true);
  const description = HOME_SEARCH_DESCRIPTION.toLowerCase();
  assert.equal(description.includes("free"), true);
  assert.equal(description.includes("lemonade stand kit"), true);
  assert.equal(description.includes("and more"), true);
  for (const name of SHEETS) {
    assert.equal(description.includes(name), true, name);
  }
});

test("open graph and twitter match the finished homepage snippet", () => {
  const meta = shareMetadata({
    path: "/",
    title: HOME_SEARCH_TITLE,
    description: HOME_SEARCH_DESCRIPTION,
    absolute: true,
    imageAlt: shareImageAlt(DEVELOPER, MASTER),
    publicPaths: sitemapPages(JOB_TWO_PUBLIC).map((page) => page.path),
  });

  const title = meta.title && typeof meta.title === "object" ? meta.title.absolute : "";
  assert.equal(title, HOME_SEARCH_TITLE);
  assert.equal(meta.description, HOME_SEARCH_DESCRIPTION);
  assert.equal(meta.alternates?.canonical, "/");
  assert.equal(meta.openGraph?.url, "/");
  assert.equal(meta.openGraph && "title" in meta.openGraph ? meta.openGraph.title : "", HOME_SEARCH_TITLE);
  assert.equal(meta.openGraph?.description, HOME_SEARCH_DESCRIPTION);
  assert.equal(meta.openGraph?.images?.[0]?.url, SHARE_IMAGE_PATH);
  assert.equal(meta.twitter && "title" in meta.twitter ? meta.twitter.title : "", HOME_SEARCH_TITLE);
  assert.equal(
    meta.twitter && "description" in meta.twitter ? meta.twitter.description : "",
    HOME_SEARCH_DESCRIPTION,
  );
  assert.equal(wildKitCount(String(meta.openGraph && "title" in meta.openGraph ? meta.openGraph.title : "")), 1);
});

test("the homepage uses the search snippet and leaves the heading", () => {
  const source = readFileSync("app/page.tsx", "utf8");
  assert.equal(source.includes("publicPageMetadata("), true);
  assert.equal(source.includes('path: "/"'), true);
  assert.equal(source.includes("title: HOME_SEARCH_TITLE"), true);
  assert.equal(source.includes("description: HOME_SEARCH_DESCRIPTION"), true);
  assert.equal(source.includes("absolute: true"), true);
  assert.equal(source.includes("title: `Wild Kit — ${FACE_LINE}`"), false);
  assert.equal(source.includes('href="/kits/bake-sale"'), false);
  assert.equal(source.includes('href="/pack"'), false);
  assert.equal(JOB_TWO_PUBLIC, false);
  assert.equal(STAND_PACK_PUBLIC, false);

  const h1 = source.slice(source.indexOf("<h1"), source.indexOf("</h1>"));
  assert.equal(h1.includes("{MASTER}"), true);
  assert.equal(h1.includes("HOME_SEARCH_TITLE"), false);
  assert.equal(h1.includes("HOME_SEARCH_DESCRIPTION"), false);
});

test("homepage JSON-LD is a website and an organization, with no offer", () => {
  const layout = readFileSync("app/layout.tsx", "utf8");
  assert.equal(layout.includes(`new URL("${HOME_ORIGIN}")`), true);
  assert.equal(layout.includes("default: `Wild Kit — ${FACE_LINE}`"), true);
  assert.equal(layout.includes('template: "%s · Wild Kit"'), true);
  assert.equal(layout.includes("description: `${MASTER} ${MISSING_PIECE}`"), true);

  const graph = homeStructuredData();
  assert.equal(graph["@context"], "https://schema.org");
  assert.equal(graph["@graph"].length, 2);
  const website = graph["@graph"][0];
  const organization = graph["@graph"][1];
  assert.equal(website?.["@type"], "WebSite");
  assert.equal(website?.name, DEVELOPER);
  assert.equal(website?.url, HOME_ORIGIN);
  assert.equal(website?.description, HOME_SEARCH_DESCRIPTION);
  assert.equal(website?.publisher["@id"], `${HOME_ORIGIN}/#organization`);
  assert.equal(organization?.["@type"], "Organization");
  assert.equal(organization?.name, LEGAL);
  assert.equal(organization?.url, HOME_ORIGIN);
  assert.equal(organization?.["@id"], website?.publisher["@id"]);

  const keys: string[] = [];
  walkKeys(graph, keys);
  for (const key of keys) {
    assert.equal(FORBIDDEN_KEYS.includes(key.toLowerCase() as (typeof FORBIDDEN_KEYS)[number]), false, key);
  }

  const script = homeJsonLd();
  assert.equal(JSON.parse(script)["@graph"].length, 2);
  assert.equal(script.includes("<"), false);
  assert.equal(homeJsonLdScript({ name: "</script>" }).includes("\\u003c"), true);
  for (const invented of ['"aggregateRating"', '"review"', '"offers"', '"offer"', '"price"', '"priceCurrency"']) {
    assert.equal(script.includes(invented), false, invented);
  }
  for (const hidden of ["Bake Sale", "bake-sale", "Stand Pack", "/pack"]) {
    assert.equal(script.includes(hidden), false, hidden);
  }

  const source = readFileSync("app/page.tsx", "utf8");
  assert.equal(source.includes('type="application/ld+json"'), true);
  assert.equal(source.includes("homeJsonLd()"), true);
  const h1 = source.slice(source.indexOf("<h1"), source.indexOf("</h1>"));
  assert.equal(h1.includes("homeJsonLd"), false);
});

test("homepage search copy stays off the share denylist", () => {
  const share = readFileSync("lib/seo.test.ts", "utf8");
  const list = share.match(/const banned = (\[[\s\S]*?\])/);
  assert.ok(list?.[1]);
  const banned = JSON.parse(list[1]) as string[];
  const copy = `${HOME_SEARCH_TITLE}\n${HOME_SEARCH_DESCRIPTION}\n${readFileSync("lib/home-share.ts", "utf8")}`.toLowerCase();
  const page = readFileSync("app/page.tsx", "utf8").toLowerCase();
  for (const word of banned) {
    assert.equal(copy.includes(word), false, word);
    assert.equal(page.includes(word), false, word);
  }
  for (const hidden of ["bake sale", "bake-sale", "stand pack"]) {
    assert.equal(copy.includes(hidden), false, hidden);
  }
});
