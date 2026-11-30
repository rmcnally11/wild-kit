import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import { PDFDocument } from "pdf-lib";

import {
  JOB_TWO_PUBLIC,
  STAND_PACK_CENTS,
  STAND_PACK_NAME,
  STAND_PACK_PUBLIC,
  standPackApiBlock,
  standPackServed,
  standPackTestKey,
} from "./brand.ts";
import { sitemapPages } from "./discovery.ts";

test("STAND_PACK_PUBLIC stays false", () => {
  assert.equal(STAND_PACK_PUBLIC, false);
  assert.equal(JOB_TWO_PUBLIC, false);
  assert.equal(STAND_PACK_NAME, "Saturday Stand Pack");
  assert.equal(STAND_PACK_CENTS, 400);
});

test("the pack stays off production until the flag is on", () => {
  assert.equal(standPackServed("production"), false);
  assert.equal(standPackServed("production", false), false);
  assert.equal(standPackServed("production", true), true);
  assert.equal(standPackServed("preview"), true);
  assert.equal(standPackServed("development"), true);
  assert.equal(standPackServed(undefined), true);
});

test("checkout refuses a live key and a missing key", () => {
  assert.equal(standPackTestKey(undefined), false);
  assert.equal(standPackTestKey(""), false);
  assert.equal(standPackTestKey("sk_live_example"), false);
  assert.equal(standPackTestKey("sk_test_example"), true);
  assert.equal(standPackApiBlock("production", "sk_test_example"), "hidden");
  assert.equal(standPackApiBlock("preview", undefined), "test-key");
  assert.equal(standPackApiBlock("preview", "sk_live_example"), "test-key");
  assert.equal(standPackApiBlock("preview", "sk_test_example"), null);
  assert.equal(standPackApiBlock("production", "sk_test_example", true), null);
  assert.equal(standPackApiBlock(undefined, undefined), "test-key");
});

test("the sitemap never lists the pack", () => {
  for (const page of sitemapPages(false)) {
    assert.equal(page.path.includes("/pack"), false, page.path);
  }
  for (const page of sitemapPages(true)) {
    assert.equal(page.path.includes("/pack"), false, page.path);
  }
  const sitemap = readFileSync("app/sitemap.ts", "utf8");
  assert.equal(sitemap.includes("/pack"), false);
  const robots = readFileSync("app/robots.ts", "utf8");
  assert.equal(robots.includes("/pack"), false);
});

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next" || name === "apps") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      out.push(...walk(full));
      continue;
    }
    if (name.endsWith(".test.ts")) continue;
    if (/\.(tsx|ts|jsx|js|mjs)$/.test(name)) out.push(full);
  }
  return out;
}

test("no public page links to the pack", () => {
  const allowed = new Set([
    path.normalize("app/pack"),
    path.normalize("app/api/pack"),
    path.normalize("scripts/build-stand-pack.mjs"),
  ]);
  const hits: string[] = [];
  for (const root of ["app", "components", "lib", "scripts"]) {
    for (const file of walk(root)) {
      const rel = path.normalize(file);
      const kept = [...allowed].some((dir) => rel === dir || rel.startsWith(`${dir}${path.sep}`));
      if (kept) continue;
      const source = readFileSync(file, "utf8");
      if (/\/pack(?=["'`?#/]|$)/.test(source)) hits.push(rel);
    }
  }
  assert.deepEqual(hits, []);
});

const LETTER_SHEETS = [
  "arrow-signs-letter.pdf",
  "stand-map-letter.pdf",
  "cup-tally-letter.pdf",
  "prices-menu-card-letter.pdf",
  "cooler-labels-letter.pdf",
  "come-again-stubs-letter.pdf",
];

test("the stand pack pdf is a private letter bundle", async () => {
  assert.equal(existsSync("private/stand-pack-letter.pdf"), true);
  assert.equal(existsSync("public/stand-pack-letter.pdf"), false);
  assert.equal(existsSync("public/print/stand-pack-letter.pdf"), false);
  const script = readFileSync("scripts/build-stand-pack.mjs", "utf8");
  assert.equal(script.includes("bake-"), false);
  assert.equal(script.includes("Saturday Stand Pack"), true);
  assert.equal(script.includes("private/stand-pack-letter.pdf"), true);
  for (const file of LETTER_SHEETS) {
    assert.equal(script.includes(file), true, file);
    assert.equal(script.includes(`public/print/${file}`), true, file);
  }
  const before = readFileSync("private/stand-pack-letter.pdf");
  const run = spawnSync(process.execPath, ["scripts/build-stand-pack.mjs"], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  const after = readFileSync("private/stand-pack-letter.pdf");
  assert.deepEqual(Buffer.compare(before, after), 0);
  const doc = await PDFDocument.load(after);
  // Cover, six lemonade sheets (arrow signs is two pages), open / back soon.
  assert.equal(doc.getPageCount(), 9);
  for (const page of doc.getPages()) {
    const size = page.getSize();
    assert.equal(Math.round(size.width), 612);
    assert.equal(Math.round(size.height), 792);
  }
});

const BANNED = [
  /\busers\b/i,
  /\bplatform\b/i,
  /\bempower\b/i,
  /\bexperience\b/i,
  /\bstem\b/i,
  /\bcurriculum\b/i,
  /for kids/i,
  /for children/i,
];

test("the pack pages stay hidden, unindexed, and in a grown-up voice", () => {
  for (const file of [
    "app/pack/layout.tsx",
    "app/pack/page.tsx",
    "app/pack/thanks/page.tsx",
    "app/pack/guard.ts",
  ]) {
    const source = readFileSync(file, "utf8");
    assert.equal(source.includes("assertPackPage") || file.endsWith("guard.ts"), true, file);
    for (const banned of BANNED) {
      assert.equal(banned.test(source), false, `${file} ${banned}`);
    }
  }
  const layout = readFileSync("app/pack/layout.tsx", "utf8");
  const page = readFileSync("app/pack/page.tsx", "utf8");
  const thanks = readFileSync("app/pack/thanks/page.tsx", "utf8");
  const guard = readFileSync("app/pack/guard.ts", "utf8");
  const button = readFileSync("app/pack/checkout-button.tsx", "utf8");
  for (const source of [layout, page, thanks]) {
    assert.equal(source.includes("index: false"), true);
    assert.equal(source.includes("follow: false"), true);
    assert.equal(source.includes('dynamic = "force-dynamic"'), true);
    assert.equal(source.includes("assertPackPage()"), true);
  }
  assert.equal(guard.includes("notFound()"), true);
  assert.equal(guard.includes('status: 503'), true);
  assert.equal(guard.includes('startsWith("sk_test_")'), true);
  assert.equal(button.includes("Test checkout not configured"), true);
  assert.equal(button.includes("disabled"), true);
  assert.equal(page.includes("$4 USD"), true);
  assert.equal(page.includes("HOME_PRINT"), true);
  assert.equal(page.includes("Open / back soon"), true);
  for (const banned of BANNED) {
    assert.equal(banned.test(button), false, String(banned));
  }
});

test("checkout and download refuse before they touch Stripe", () => {
  const checkout = readFileSync("app/api/pack/checkout/route.ts", "utf8");
  const download = readFileSync("app/api/pack/download/route.ts", "utf8");
  for (const source of [checkout, download]) {
    assert.equal(source.includes("refusePackApi()"), true);
    assert.equal(source.includes("new Stripe"), true);
    assert.ok(source.indexOf("refusePackApi()") < source.indexOf("new Stripe"));
    assert.ok(source.indexOf("stripeTestSecret()") < source.indexOf("new Stripe"));
  }
  assert.equal(checkout.includes('mode: "payment"'), true);
  assert.equal(checkout.includes('currency: "usd"'), true);
  assert.equal(checkout.includes("STAND_PACK_CENTS"), true);
  assert.equal(checkout.includes("STAND_PACK_NAME"), true);
  assert.equal(checkout.includes("/pack/thanks?session_id={CHECKOUT_SESSION_ID}"), true);
  assert.equal(checkout.includes("cancel_url: `${origin}/pack`"), true);
  assert.equal(download.includes('payment_status === "paid"'), true);
  assert.equal(download.includes("status: 403"), true);
  assert.equal(download.includes("private"), true);
  assert.equal(download.includes("stand-pack-letter.pdf"), true);
  assert.equal(download.includes("STAND_PACK_CENTS"), true);
});
