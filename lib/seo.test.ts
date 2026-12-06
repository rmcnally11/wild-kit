import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { DEVELOPER, JOB_TWO_PUBLIC, MASTER, STAND_PACK_PUBLIC } from "./brand.ts";
import { sitemapPages } from "./discovery.ts";
import { HOME_SEARCH_DESCRIPTION, HOME_SEARCH_TITLE } from "./home-share.ts";
import { kitById } from "./kits.ts";
import {
  SHARE_HEIGHT,
  SHARE_IMAGE_PATH,
  SHARE_WIDTH,
  renderedTitle,
  shareImageAlt,
  shareMetadata,
} from "./seo.ts";

function publicPaths() {
  return sitemapPages(JOB_TWO_PUBLIC).map((page) => page.path);
}

function wildKitCount(value: string) {
  return value.split("Wild Kit").length - 1;
}

const lemonade = kitById("lemonade");

test("lemonade title uses the kit name, so Wild Kit is said once", () => {
  assert.ok(lemonade);
  assert.equal(lemonade.listing, "Lemonade Stand by Wild Kit");
  assert.equal(lemonade.name, "Lemonade Stand");
  assert.equal(wildKitCount(renderedTitle(lemonade.listing)), 2);

  const meta = shareMetadata({
    path: "/kits/lemonade",
    title: lemonade.name,
    description: lemonade.line,
    imageAlt: shareImageAlt(DEVELOPER, MASTER),
    publicPaths: publicPaths(),
  });

  assert.equal(meta.title, lemonade.name);
  const social = "Lemonade Stand · Wild Kit";
  assert.equal(renderedTitle(lemonade.name), social);
  assert.equal(wildKitCount(social), 1);
  assert.equal(meta.openGraph && "title" in meta.openGraph ? meta.openGraph.title : "", social);
  assert.equal(meta.twitter && "title" in meta.twitter ? meta.twitter.title : "", social);
  assert.equal(meta.description, lemonade.line);
});

test("home and lemonade carry canonical, Open Graph, and Twitter", () => {
  const paths = publicPaths();
  const alt = shareImageAlt(DEVELOPER, MASTER);
  const home = shareMetadata({
    path: "/",
    title: HOME_SEARCH_TITLE,
    description: HOME_SEARCH_DESCRIPTION,
    absolute: true,
    imageAlt: alt,
    publicPaths: paths,
  });
  const kit = shareMetadata({
    path: "/kits/lemonade",
    title: lemonade?.name ?? "",
    description: lemonade?.line ?? "",
    imageAlt: alt,
    publicPaths: paths,
  });

  assert.equal(home.title && typeof home.title === "object" ? home.title.absolute : "", HOME_SEARCH_TITLE);
  assert.equal(home.description, HOME_SEARCH_DESCRIPTION);
  assert.equal(wildKitCount(HOME_SEARCH_TITLE), 1);
  assert.equal(home.alternates?.canonical, "/");
  assert.equal(home.openGraph?.url, "/");
  assert.equal(home.openGraph && "title" in home.openGraph ? home.openGraph.title : "", HOME_SEARCH_TITLE);
  assert.equal(home.openGraph?.description, HOME_SEARCH_DESCRIPTION);
  assert.equal(home.twitter?.card, "summary_large_image");
  assert.equal(home.twitter && "title" in home.twitter ? home.twitter.title : "", HOME_SEARCH_TITLE);
  assert.equal(
    home.twitter && "description" in home.twitter ? home.twitter.description : "",
    HOME_SEARCH_DESCRIPTION,
  );

  assert.equal(kit.alternates?.canonical, "/kits/lemonade");
  assert.equal(kit.openGraph?.url, "/kits/lemonade");
  assert.equal(kit.twitter?.card, "summary_large_image");
  assert.equal(kit.openGraph?.images?.[0]?.url, SHARE_IMAGE_PATH);
  assert.equal(kit.twitter && "images" in kit.twitter ? kit.twitter.images?.[0] : "", SHARE_IMAGE_PATH);
});

test("the public list stays lemonade, and hidden routes get no share metadata", () => {
  assert.equal(JOB_TWO_PUBLIC, false);
  assert.equal(STAND_PACK_PUBLIC, false);
  const paths = publicPaths();
  assert.deepEqual(paths, ["/", "/about", "/parents", "/privacy", "/apps", "/kits/lemonade"]);
  assert.equal(paths.includes("/kits/bake-sale"), false);
  assert.equal(paths.includes("/pack"), false);

  for (const path of ["/kits/bake-sale", "/pack"]) {
    assert.throws(
      () =>
        shareMetadata({
          path,
          title: "Saturday",
          description: MASTER,
          imageAlt: shareImageAlt(DEVELOPER, MASTER),
          publicPaths: paths,
        }),
      /public list/,
    );
  }
});

test("the layout title template matches the social suffix", () => {
  const layout = readFileSync("app/layout.tsx", "utf8");
  assert.equal(layout.includes('template: "%s · Wild Kit"'), true);
  assert.equal(SHARE_WIDTH, 1200);
  assert.equal(SHARE_HEIGHT, 630);
  assert.equal(SHARE_IMAGE_PATH, "/og.png");
  assert.equal(shareImageAlt(DEVELOPER, MASTER).includes("for kids"), false);
});

test("public pages use the share helper and the kit title is the name", () => {
  const pages: Record<string, string> = {
    "/": "app/page.tsx",
    "/about": "app/about/page.tsx",
    "/parents": "app/parents/page.tsx",
    "/privacy": "app/privacy/page.tsx",
    "/apps": "app/apps/page.tsx",
  };
  for (const [path, file] of Object.entries(pages)) {
    const source = readFileSync(file, "utf8");
    assert.equal(source.includes("publicPageMetadata("), true, file);
    assert.equal(source.includes(`path: "${path}"`), true, file);
    assert.equal(source.includes('href="/kits/bake-sale"'), false, file);
    assert.equal(source.includes('href="/pack"'), false, file);
  }
  const home = readFileSync("app/page.tsx", "utf8");
  assert.equal(home.includes("absolute: true"), true);
  const kit = readFileSync("app/kits/[id]/page.tsx", "utf8");
  assert.equal(kit.includes("title: kit.name"), true);
  assert.equal(kit.includes("title: kit.listing"), false);
  assert.equal(kit.includes("publicPageMetadata("), true);
  assert.equal(kit.includes("path: `/kits/${id}`"), true);
  const share = readFileSync("lib/page-share.ts", "utf8");
  assert.equal(share.includes("sitemapPages(JOB_TWO_PUBLIC)"), true);
  assert.equal(share.includes('href="/kits/bake-sale"'), false);
  assert.equal(share.includes('href="/pack"'), false);
});

test("the share card is a 1200 by 630 png on the layout", () => {
  const png = readFileSync("public/og.png");
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  const layout = readFileSync("app/layout.tsx", "utf8");
  assert.equal(layout.includes('card: "summary_large_image"'), true);
  assert.equal(layout.includes("SHARE_IMAGE_PATH"), true);
  assert.equal(layout.includes("SHARE_WIDTH"), true);
  assert.equal(layout.includes("SHARE_HEIGHT"), true);
  assert.equal(layout.includes("SHARE_IMAGE_ALT"), true);
});

test("share copy skips the banned words", () => {
  const banned = ["users", "platform", "empower", "experience", "stem", "curriculum", "for kids"];
  for (const file of ["lib/seo.ts", "lib/page-share.ts", "app/layout.tsx"]) {
    const source = readFileSync(file, "utf8").toLowerCase();
    for (const word of banned) {
      assert.equal(source.includes(word), false, `${file} ${word}`);
    }
  }
});
