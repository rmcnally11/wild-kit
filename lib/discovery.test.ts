import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { JOB_TWO_PUBLIC } from "./brand.ts";
import { bakeSaleHref, sitemapPages } from "./discovery.ts";
import { BAKE_SALE_SLUG, kitPath } from "./kit-routes.ts";

const TODAY = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/parents", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/apps", changeFrequency: "weekly", priority: 0.7 },
  { path: "/kits/lemonade", changeFrequency: "weekly", priority: 0.8 },
];

test("discovery stays on lemonade while Job 2 is locked", () => {
  assert.equal(JOB_TWO_PUBLIC, false);
  assert.equal(bakeSaleHref(false), null);
  assert.equal(bakeSaleHref(JOB_TWO_PUBLIC), null);
  assert.deepEqual(sitemapPages(false), TODAY);
  assert.deepEqual(sitemapPages(JOB_TWO_PUBLIC), TODAY);
  assert.equal(bakeSaleHref(true), kitPath(BAKE_SALE_SLUG));
  const open = sitemapPages(true);
  assert.equal(open.at(-1)?.path, "/kits/bake-sale");
  assert.deepEqual(open.slice(0, -1), TODAY);
});

test("home, apps, nav, and the sitemap use the flag", () => {
  const link = readFileSync("components/bake-sale-link.tsx", "utf8");
  assert.equal(link.includes("bakeSaleHref(JOB_TWO_PUBLIC)"), true);
  assert.equal(link.includes("if (!href) return null"), true);
  const sitemap = readFileSync("app/sitemap.ts", "utf8");
  assert.equal(sitemap.includes("sitemapPages(JOB_TWO_PUBLIC)"), true);
  for (const file of ["app/page.tsx", "app/apps/page.tsx", "components/site-chrome.tsx"]) {
    const source = readFileSync(file, "utf8");
    assert.equal(source.includes("<BakeSaleLink"), true, file);
    assert.equal(source.includes('href="/kits/lemonade"'), true, file);
  }
  const chrome = readFileSync("components/site-chrome.tsx", "utf8");
  assert.equal(chrome.split("<BakeSaleLink").length - 1, 2);
});
