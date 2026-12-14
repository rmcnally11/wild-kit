import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { OPEN_WITH_SATURDAY } from "./brand.ts";
import { renderedTitle } from "./seo.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!specifier.startsWith("@/")) return nextResolve(specifier, context);
    const base = path.join(root, specifier.slice(2));
    const candidates = [
      base,
      `${base}.ts`,
      `${base}.tsx`,
      path.join(base, "index.ts"),
      path.join(base, "index.tsx"),
    ];
    const hit = candidates.find((file) => existsSync(file));
    if (!hit) return nextResolve(specifier, context);
    return nextResolve(pathToFileURL(hit).href, context);
  },
});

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
  assert.equal(source("app/about/page.tsx").includes("OPEN_WITH_SATURDAY"), false);
  assert.equal(source("app/parents/page.tsx").includes("OPEN_WITH_SATURDAY"), false);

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

const CHANGED = [
  "app/about/page.tsx",
  "app/parents/page.tsx",
  "components/saturday-sheet-form.tsx",
  "app/api/next-sheet/route.ts",
  "lib/saturday-sheet.ts",
];

test("changed pages skip the banned words", () => {
  for (const path of CHANGED) {
    const text = source(path).toLowerCase();
    for (const word of BANNED) {
      assert.equal(text.includes(word), false, `${path} includes ${word}`);
    }
  }
});

test("the saturday sheet form stays off unless EMAIL_FORM_PUBLIC is true", async () => {
  const { emailFormPublic } = await import("./saturday-sheet.ts");
  assert.equal(emailFormPublic(undefined), false);
  assert.equal(emailFormPublic(""), false);
  assert.equal(emailFormPublic("false"), false);
  assert.equal(emailFormPublic("TRUE"), false);
  assert.equal(emailFormPublic("true"), true);

  const about = source("app/about/page.tsx");
  assert.match(
    about,
    /\{emailFormPublic\(process\.env\.EMAIL_FORM_PUBLIC\) \? <SaturdaySheetForm \/> : null\}/,
  );
  assert.equal(about.split("<SaturdaySheetForm />").length - 1, 1);
  assert.equal(source("app/parents/page.tsx").includes("SaturdaySheetForm"), false);
});

test("a bad email is rejected out loud and a good one is accepted", async () => {
  const { SHEET_BUTTON, SHEET_LINE, SHEET_NEED, SHEET_OK, sheetReply } = await import(
    "./saturday-sheet.ts",
  );
  const { POST } = await import("../app/api/next-sheet/route.ts");
  assert.equal(SHEET_LINE, "Get next Saturday's sheet first.");
  assert.equal(SHEET_NEED, "Need a grown-up email.");
  assert.equal(SHEET_BUTTON, "Count me in");
  assert.equal(SHEET_OK, "Thanks. This isn't switched on yet.");

  const local = sheetReply("not-an-email");
  assert.equal(local.status, 400);
  if (local.status !== 400) return;
  assert.equal(local.body.error, SHEET_NEED);

  const bad = await POST(
    new Request("http://localhost/api/next-sheet", {
      method: "POST",
      body: JSON.stringify({ email: "not-an-email" }),
    }),
  );
  assert.equal(bad.status, 400);
  assert.deepEqual(await bad.json(), { error: SHEET_NEED });

  const broken = await POST(
    new Request("http://localhost/api/next-sheet", {
      method: "POST",
      body: "{",
    }),
  );
  assert.equal(broken.status, 400);

  const good = await POST(
    new Request("http://localhost/api/next-sheet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "  parent@example.com  " }),
    }),
  );
  assert.equal(good.status, 200);
  const body = await good.json();
  assert.deepEqual(body, { ok: true });
  assert.equal(JSON.stringify(body).includes("parent@example.com"), false);

  const route = source("app/api/next-sheet/route.ts");
  assert.equal(/resend|writeFile|console\.|readFile|fetch\(/i.test(route), false);

  const form = source("components/saturday-sheet-form.tsx");
  assert.match(form, /\{SHEET_LINE\}/);
  assert.match(form, /: SHEET_BUTTON\}/);
  assert.match(form, /ok \? SHEET_OK/);
  assert.equal(form.includes("Email me"), false);
  assert.equal(form.includes("Got it."), false);
  assert.match(form, /error \? "ring-ink" : "ring-border"/);
  assert.equal(form.includes("ring-coral"), false);
  assert.match(form, /<label[\s\S]*htmlFor=\{emailId\}[\s\S]*Grown-up email[\s\S]*<\/label>/);
  assert.match(form, /setError\(SHEET_NEED\)/);
  const alert = form.match(/<p[^>]*role="alert"[^>]*>/);
  assert.ok(alert, "error is in an alert");
  assert.equal(alert[0].includes("sr-only"), false);
  assert.equal(alert[0].includes("text-ink"), true);
  assert.match(form, /role="status"/);
  assert.equal(form.includes("outline-none"), false);
  assert.equal(form.includes("text-white"), false);
  assert.equal(form.includes("bg-raspberry"), false);
  assert.equal(form.includes("#e85d75"), false);
  assert.match(form, /text-ink/);
  assert.match(form, /bg-lemonade/);
  assert.match(form, /min-w-0/);
  assert.match(form, /w-full/);
  assert.equal(form.includes("sm:flex-row"), false);
  assert.match(form, /type="email"/);
  assert.match(form, /type="submit"/);
});
