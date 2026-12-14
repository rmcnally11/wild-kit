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
const ABOUT_DESCRIPTION =
  "Wild Kit Co. is a small studio. One Saturday job. Kids invent the stand. Grown-ups make it real.";
const PARENTS_DESCRIPTION =
  "Print the letter at home, stay with the stand, and open on Saturday. Parent-owned. First name only.";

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

test("about and parents have different headlines, titles, and descriptions", () => {
  const aboutH1 = h1("app/about/page.tsx");
  const parentsH1 = h1("app/parents/page.tsx");
  const aboutTitle = meta("app/about/page.tsx", "title");
  const parentsTitle = meta("app/parents/page.tsx", "title");
  const aboutDescription = meta("app/about/page.tsx", "description");
  const parentsDescription = meta("app/parents/page.tsx", "description");

  assert.equal(aboutH1, ABOUT_H1);
  assert.equal(parentsH1, PARENTS_H1);
  assert.notEqual(aboutH1, parentsH1);
  assert.notEqual(aboutH1, OPEN_WITH_SATURDAY);
  assert.notEqual(parentsH1, OPEN_WITH_SATURDAY);

  assert.equal(aboutTitle, ABOUT_TITLE);
  assert.equal(parentsTitle, PARENTS_TITLE);
  assert.notEqual(aboutTitle, parentsTitle);
  assert.equal(renderedTitle(aboutTitle), "Who makes it · Wild Kit");
  assert.equal(renderedTitle(parentsTitle), "For the grown-up · Wild Kit");
  assert.notEqual(renderedTitle(aboutTitle), renderedTitle(parentsTitle));

  assert.equal(aboutDescription, ABOUT_DESCRIPTION);
  assert.equal(parentsDescription, PARENTS_DESCRIPTION);
  assert.notEqual(aboutDescription, parentsDescription);
  assert.equal(aboutDescription.includes("studio"), true);
  assert.equal(parentsDescription.includes("Print"), true);
  assert.equal(parentsDescription.includes("Saturday"), true);
});

test("changed pages skip the banned words", () => {
  for (const path of ["app/about/page.tsx", "app/parents/page.tsx"]) {
    const text = source(path).toLowerCase();
    for (const word of BANNED) {
      assert.equal(text.includes(word), false, `${path} includes ${word}`);
    }
  }
});
