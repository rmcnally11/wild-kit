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

const FAKE_KEY = "fake-saturday-sheet-key";
const FAKE_AUDIENCE = "aud_test_saturday_sheet";

function source(file: string) {
  return readFileSync(file, "utf8");
}

function jsonPost(body: unknown, headers?: HeadersInit) {
  return new Request("http://localhost/api/next-sheet", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

test("the saturday sheet form stays off unless EMAIL_FORM_PUBLIC is true", async () => {
  const { emailFormPublic } = await import("./saturday-sheet.ts");
  assert.equal(emailFormPublic(undefined), false);
  assert.equal(emailFormPublic(""), false);
  assert.equal(emailFormPublic("false"), false);
  assert.equal(emailFormPublic("TRUE"), false);
  assert.equal(emailFormPublic("true"), true);

  const about = source("app/about/page.tsx");
  assert.match(about, /emailFormPublic\(process\.env\.EMAIL_FORM_PUBLIC\)/);
  assert.match(about, /\{showSheetForm \? <SaturdaySheetForm sheet=\{sheet\} \/> : null\}/);
  assert.equal(about.includes("await import("), false);
  assert.equal(source("components/saturday-sheet-form.tsx").includes('"use client"'), false);
  assert.equal(source("app/parents/page.tsx").includes("SaturdaySheetForm"), false);
  assert.equal(source("app/parents/page.tsx").includes("saturday-sheet-form"), false);
});

test("with the flag off the form is absent and next-sheet is 404", async () => {
  const previous = process.env.EMAIL_FORM_PUBLIC;
  delete process.env.EMAIL_FORM_PUBLIC;
  try {
    const route = await import("../app/api/next-sheet/route.ts");
    const about = source("app/about/page.tsx");
    assert.match(about, /\{showSheetForm \? <SaturdaySheetForm sheet=\{sheet\} \/> : null\}/);
    assert.equal(about.includes("<form"), false);

    for (const method of ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"] as const) {
      const handler = route[method];
      const response =
        method === "POST" || method === "PUT" || method === "PATCH"
          ? await handler(jsonPost({ email: "parent@example.com" }))
          : await handler();
      assert.equal(response.status, 404, method);
    }
  } finally {
    if (previous === undefined) delete process.env.EMAIL_FORM_PUBLIC;
    else process.env.EMAIL_FORM_PUBLIC = previous;
  }
});

test("a bad email is rejected out loud and a good one is accepted", async () => {
  const {
    SHEET_BUTTON,
    SHEET_FAIL,
    SHEET_LINE,
    SHEET_MISSING,
    SHEET_NEED,
    SHEET_OK,
    SHEET_TRAP_BAD,
    handleNextSheet,
    resetSheetRateLimit,
    sheetReply,
  } = await import("./saturday-sheet.ts");
  assert.equal(SHEET_LINE, "Get next Saturday's sheet first.");
  assert.equal(SHEET_NEED, "Need a grown-up email.");
  assert.equal(SHEET_BUTTON, "Count me in");
  assert.equal(SHEET_OK, "You're on the list for the next Saturday sheet.");
  assert.equal(SHEET_OK.toLowerCase().includes("email"), false);
  assert.equal(SHEET_OK.toLowerCase().includes("come by"), false);
  assert.equal(SHEET_OK.toLowerCase().includes("switched on"), false);
  assert.equal(SHEET_OK.toLowerCase().includes("not switched"), false);

  const local = sheetReply("not-an-email");
  assert.equal(local.status, 400);
  if (local.status !== 400) return;
  assert.equal(local.body.error, SHEET_NEED);

  resetSheetRateLimit();
  const calls: { email: string; audienceId: string; unsubscribed: boolean }[] = [];
  const deps = {
    flag: "true",
    apiKey: FAKE_KEY,
    audienceId: FAKE_AUDIENCE,
    contactsFor: () => ({
      create: async (payload: { email: string; audienceId: string; unsubscribed: boolean }) => {
        calls.push(payload);
        return { error: null };
      },
    }),
  };

  const bad = await handleNextSheet(jsonPost({ email: "not-an-email" }), deps);
  assert.equal(bad.status, 400);
  assert.deepEqual(await bad.json(), { error: SHEET_NEED });
  assert.equal(calls.length, 0);

  const broken = await handleNextSheet(jsonPost("{"), deps);
  assert.equal(broken.status, 400);
  assert.equal(calls.length, 0);

  const trapped = await handleNextSheet(
    jsonPost({ email: "parent@example.com", website: "https://spam.example" }),
    deps,
  );
  assert.equal(trapped.status, 400);
  assert.deepEqual(await trapped.json(), { error: SHEET_TRAP_BAD });
  assert.equal(calls.length, 0);

  const missingAudience = await handleNextSheet(jsonPost({ email: "parent@example.com" }), {
    ...deps,
    audienceId: undefined,
  });
  assert.equal(missingAudience.status, 503);
  const missingBody = await missingAudience.json();
  assert.deepEqual(missingBody, { error: SHEET_MISSING });
  assert.equal(JSON.stringify(missingBody).includes("parent@example.com"), false);
  assert.equal(calls.length, 0);

  const missingKey = await handleNextSheet(jsonPost({ email: "parent@example.com" }), {
    ...deps,
    apiKey: undefined,
  });
  assert.equal(missingKey.status, 503);
  assert.equal(calls.length, 0);

  const failed = await handleNextSheet(jsonPost({ email: "parent@example.com" }), {
    ...deps,
    contactsFor: () => ({
      create: async () => ({ error: { message: "upstream refused" } }),
    }),
  });
  assert.equal(failed.status, 502);
  const failedBody = await failed.json();
  assert.deepEqual(failedBody, { error: SHEET_FAIL });
  assert.equal(JSON.stringify(failedBody).includes("parent@example.com"), false);
  assert.equal(JSON.stringify(failedBody).includes("upstream refused"), false);

  const good = await handleNextSheet(jsonPost({ email: "  Parent@Example.com  " }), deps);
  assert.equal(good.status, 200);
  const body = await good.json();
  assert.deepEqual(body, { ok: true });
  assert.equal(JSON.stringify(body).includes("parent@example.com"), false);
  assert.equal(JSON.stringify(body).includes("Parent@Example.com"), false);
  assert.deepEqual(calls, [
    { email: "parent@example.com", audienceId: FAKE_AUDIENCE, unsubscribed: false },
  ]);

  const previousFlag = process.env.EMAIL_FORM_PUBLIC;
  const previousKey = process.env.RESEND_API_KEY;
  const previousAudience = process.env.RESEND_SATURDAY_SHEET_AUDIENCE_ID;
  process.env.EMAIL_FORM_PUBLIC = "true";
  process.env.RESEND_API_KEY = FAKE_KEY;
  delete process.env.RESEND_SATURDAY_SHEET_AUDIENCE_ID;
  try {
    resetSheetRateLimit();
    const { POST } = await import("../app/api/next-sheet/route.ts");
    const routeMissing = await POST(jsonPost({ email: "parent@example.com" }));
    assert.equal(routeMissing.status, 503);
    assert.deepEqual(await routeMissing.json(), { error: SHEET_MISSING });
  } finally {
    if (previousFlag === undefined) delete process.env.EMAIL_FORM_PUBLIC;
    else process.env.EMAIL_FORM_PUBLIC = previousFlag;
    if (previousKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousKey;
    if (previousAudience === undefined) delete process.env.RESEND_SATURDAY_SHEET_AUDIENCE_ID;
    else process.env.RESEND_SATURDAY_SHEET_AUDIENCE_ID = previousAudience;
  }

  const route = source("app/api/next-sheet/route.ts");
  assert.match(route, /new Resend/);
  assert.match(route, /contacts/);
  assert.match(route, /RESEND_SATURDAY_SHEET_AUDIENCE_ID/);
  assert.match(route, /RESEND_API_KEY/);
  assert.equal(route.includes("/api/waitlist"), false);
  assert.equal(route.includes("waitlist"), false);
  assert.equal(route.includes("WAITLIST_TO"), false);
  assert.equal(route.includes("emails.send"), false);
  assert.equal(source("components/saturday-sheet-form.tsx").includes("/api/waitlist"), false);
  assert.equal(source("lib/saturday-sheet.ts").includes("/api/waitlist"), false);
  assert.equal(source("lib/saturday-sheet.ts").includes("emails.send"), false);
  assert.match(source("lib/saturday-sheet.ts"), /audienceId/);
  assert.match(source("lib/saturday-sheet.ts"), /\.create\(/);

  const form = source("components/saturday-sheet-form.tsx");
  assert.match(form, /\{SHEET_LINE\}/);
  assert.match(form, /\{SHEET_BUTTON\}/);
  assert.match(form, /ok \? SHEET_OK/);
  assert.equal(form.includes("Email me"), false);
  assert.equal(form.includes("Got it."), false);
  assert.equal(form.includes("switched on"), false);
  assert.equal(form.includes('"use client"'), false);
  assert.match(form, /error \? "ring-ink" : "ring-border"/);
  assert.equal(form.includes("ring-coral"), false);
  assert.match(form, /<label[\s\S]*htmlFor="saturday-sheet-email"[\s\S]*Grown-up email[\s\S]*<\/label>/);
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
  assert.match(form, /noValidate/);
  assert.match(form, /type="submit"/);
  assert.match(form, /action=\{submitSaturdaySheet\}/);
  assert.match(form, /SHEET_TRAP/);
  assert.match(form, /aria-hidden="true"/);
  assert.equal(source("lib/saturday-sheet-action.ts").includes("/api/waitlist"), false);
  assert.equal(source("lib/saturday-sheet-action.ts").includes("emails.send"), false);
});

const CHANGED = [
  "app/about/page.tsx",
  "components/saturday-sheet-form.tsx",
  "app/api/next-sheet/route.ts",
  "lib/saturday-sheet.ts",
  "lib/saturday-sheet-action.ts",
];

test("sheet form files skip the banned words", () => {
  for (const file of CHANGED) {
    const text = source(file).toLowerCase();
    for (const word of BANNED) {
      assert.equal(text.includes(word), false, `${file} includes ${word}`);
    }
  }
});

test("placeholder switched-on copy is gone", () => {
  for (const file of CHANGED) {
    assert.equal(source(file).toLowerCase().includes("switched on"), false, file);
    assert.equal(source(file).includes("isn't switched"), false, file);
  }
});

test("the env example names the Saturday sheet audience and leaves the form flag unset", () => {
  const example = source(".env.example");
  assert.match(example, /^RESEND_SATURDAY_SHEET_AUDIENCE_ID=$/m);
  assert.equal(example.includes("EMAIL_FORM_PUBLIC=true"), false);
  assert.equal(/EMAIL_FORM_PUBLIC\s*=\s*true/.test(example), false);
  assert.match(source("README.md"), /RESEND_SATURDAY_SHEET_AUDIENCE_ID/);
});
