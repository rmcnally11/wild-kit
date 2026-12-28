import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { OPEN_WITH_SATURDAY } from "./brand.ts";
import { renderedTitle } from "./seo.ts";

const BANNED = [
  "users",
  "platform",
  "empower",
  "experience",
  "stem",
  "curriculum",
  "for kids",
  "for children",
];

const ABOUT_H1 = "Wild Kit is the studio behind Saturday.";
const PARENTS_H1 = "You print it. You stay close. Then Saturday.";
const ABOUT_TITLE = "Who makes it";
const PARENTS_TITLE = "For the grown-up";

function source(path: string) {
  return readFileSync(path, "utf8");
}

function h1(path: string) {
  const match = source(path).match(/<h1\b[^>]*>\s*([^<{]+?)\s*<\/h1>/);
  assert.ok(match, `${path} has an h1`);
  return match[1].replace(/\s+/g, " ").trim();
}

function meta(path: string, key: "title" | "description") {
  const match = source(path).match(new RegExp(`${key}:\\s*"([^"]*)"`));
  assert.ok(match, `${path} ${key}`);
  return match[1];
}

test("about and parents have different headlines and titles", () => {
  const aboutH1 = h1("app/about/page.tsx");
  const parentsH1 = h1("app/parents/page.tsx");
  const aboutTitle = meta("app/about/page.tsx", "title");
  const parentsTitle = meta("app/parents/page.tsx", "title");

  assert.equal(aboutH1, ABOUT_H1);
  assert.equal(parentsH1, PARENTS_H1);
  assert.notEqual(aboutH1, parentsH1);
  assert.notEqual(aboutH1, OPEN_WITH_SATURDAY);
  assert.notEqual(parentsH1, OPEN_WITH_SATURDAY);
  assert.equal(source("app/about/page.tsx").includes("OPEN_WITH_SATURDAY"), false);

  assert.equal(aboutTitle, ABOUT_TITLE);
  assert.equal(parentsTitle, PARENTS_TITLE);
  assert.notEqual(aboutTitle, parentsTitle);
  assert.equal(renderedTitle(aboutTitle), "Who makes it · Wild Kit");
  assert.equal(renderedTitle(parentsTitle), "For the grown-up · Wild Kit");
  assert.notEqual(renderedTitle(aboutTitle), renderedTitle(parentsTitle));
  assert.equal(aboutTitle.includes("Wild Kit"), false);
  assert.equal(parentsTitle.includes("Wild Kit"), false);
});

test("about and parents keep the skip-link target", () => {
  assert.match(source("app/about/page.tsx"), /<main id="main">/);
  assert.match(source("app/parents/page.tsx"), /<main id="main">/);
});

test("about shows the sheet form only behind EMAIL_FORM_PUBLIC", () => {
  const about = source("app/about/page.tsx");
  assert.match(about, /emailFormPublic\(process\.env\.EMAIL_FORM_PUBLIC\)/);
  assert.match(about, /\{showSheetForm \? <SaturdaySheetForm sheet=\{sheet\} \/> : null\}/);
  assert.equal(about.includes("await import("), false);
  assert.equal(about.includes("<form"), false);
  assert.equal(source("app/parents/page.tsx").includes("SaturdaySheetForm"), false);
});

const CHANGED = ["app/about/page.tsx", "app/parents/page.tsx"];

test("changed pages skip the banned words", () => {
  for (const path of CHANGED) {
    const text = source(path).toLowerCase();
    for (const word of BANNED) {
      assert.equal(text.includes(word), false, `${path} includes ${word}`);
    }
  }
});
