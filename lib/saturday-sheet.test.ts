import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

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

function source(file: string) {
  return readFileSync(file, "utf8");
}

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
    "./saturday-sheet.ts"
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
  assert.equal(route.includes("/api/waitlist"), false);
  assert.equal(route.includes("waitlist"), false);
  assert.equal(source("components/saturday-sheet-form.tsx").includes("/api/waitlist"), false);
  assert.equal(source("lib/saturday-sheet.ts").includes("/api/waitlist"), false);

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
  assert.match(form, /fetch\("\/api\/next-sheet"/);
});

const CHANGED = [
  "app/about/page.tsx",
  "components/saturday-sheet-form.tsx",
  "app/api/next-sheet/route.ts",
  "lib/saturday-sheet.ts",
];

test("sheet form files skip the banned words", () => {
  for (const file of CHANGED) {
    const text = source(file).toLowerCase();
    for (const word of BANNED) {
      assert.equal(text.includes(word), false, `${file} includes ${word}`);
    }
  }
});
