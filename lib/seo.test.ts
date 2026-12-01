import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { DEVELOPER, FACE_LINE, JOB_TWO_PUBLIC, MASTER, STAND_PACK_PUBLIC } from "./brand.ts";
import { sitemapPages } from "./discovery.ts";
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
  const homeTitle = `Wild Kit — ${FACE_LINE}`;
  const home = shareMetadata({
    path: "/",
    title: homeTitle,
    description: MASTER,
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

  assert.equal(home.title && typeof home.title === "object" ? home.title.absolute : "", homeTitle);
  assert.equal(wildKitCount(homeTitle), 1);
  assert.equal(home.alternates?.canonical, "/");
  assert.equal(home.openGraph?.url, "/");
  assert.equal(home.openGraph && "title" in home.openGraph ? home.openGraph.title : "", homeTitle);
  assert.equal(home.twitter?.card, "summary_large_image");
  assert.equal(home.twitter && "title" in home.twitter ? home.twitter.title : "", homeTitle);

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
