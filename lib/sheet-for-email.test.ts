import assert from "node:assert/strict";
import { createHash } from "node:crypto";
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

const PRINT_COMPONENTS = [
  "components/print-open-sign.tsx",
  "components/print-arrow-signs.tsx",
  "components/print-stand-map.tsx",
  "components/print-cup-tally.tsx",
  "components/print-come-again-stubs.tsx",
  "components/print-cooler-labels.tsx",
  "components/print-prices-menu-card.tsx",
  "components/print-tip-jar-label.tsx",
  "components/print-sold-out-sign.tsx",
  "components/print-hot-cocoa-menu.tsx",
  "components/print-brief.tsx",
] as const;

const PRINT_MARKUP = [
  'href="/print/arrow-signs-letter.pdf"',
  'href="/print/stand-map-letter.pdf"',
  'href="/print/cup-tally-letter.pdf"',
  'href="/print/come-again-stubs-letter.pdf"',
  'href="/print/cooler-labels-letter.pdf"',
  'href="/print/prices-menu-card-letter.pdf"',
  'href="/print/tip-jar-label-letter.pdf"',
  'href="/print/sold-out-sign-letter.pdf"',
  'href="/print/hot-cocoa-menu-letter.pdf"',
  "Print the open sign",
  "Print this Saturday",
  'target="_blank"',
  "window.print()",
] as const;

function source(file: string) {
  return readFileSync(file, "utf8");
}

test("the lemonade email step stays off unless EMAIL_FORM_PUBLIC is true", async () => {
  const { emailFormPublic, sheetForEmailPublic } = await import("./sheet-for-email.ts");
  const saturday = await import("./saturday-sheet.ts");
  assert.equal(emailFormPublic, saturday.emailFormPublic);
  assert.equal(sheetForEmailPublic(undefined), false);
  assert.equal(sheetForEmailPublic(""), false);
  assert.equal(sheetForEmailPublic("false"), false);
  assert.equal(sheetForEmailPublic("TRUE"), false);
  assert.equal(sheetForEmailPublic("true"), true);

  const kit = source("app/kits/[id]/page.tsx");
  assert.match(kit, /emailFormPublic\(process\.env\.EMAIL_FORM_PUBLIC\)/);
  assert.match(kit, /if \(!showSheetForEmail\) return screen;/);
  assert.match(kit, /<SheetForEmail \/>/);
  assert.equal(kit.includes("await import("), false);
  assert.match(source("next.config.ts"), /sheet-for-email-off/);
  assert.equal(source("components/sheet-for-email-off.tsx").includes('"use client"'), false);
  assert.equal(kit.includes("<dialog"), false);
  assert.equal(kit.includes("sheet-for-email.js"), false);
  assert.equal(existsSync("public/sheet-for-email.js"), false);
});

test("with the flag off the lemonade print buttons stay the main markup", () => {
  const kit = source("app/kits/[id]/page.tsx");
  for (const tag of [
    "<PrintOpenSign />",
    "<PrintArrowSigns />",
    "<PrintStandMap />",
    "<PrintCupTally />",
    "<PrintComeAgainStubs />",
    "<PrintCoolerLabels />",
    "<PrintPricesMenuCard />",
    "<PrintTipJarLabel />",
    "<PrintSoldOutSign />",
    "<PrintHotCocoaMenu />",
    "<PrintBrief />",
  ]) {
    assert.equal(kit.includes(tag), true, tag);
  }

  for (const file of PRINT_COMPONENTS) {
    const text = source(file);
    assert.equal(text.includes("sheet-for-email"), false, file);
    assert.equal(text.includes("EMAIL_FORM_PUBLIC"), false, file);
    assert.equal(text.includes("/api/next-sheet"), false, file);
  }

  const joined = PRINT_COMPONENTS.map((file) => source(file)).join("\n");
  for (const snippet of PRINT_MARKUP) {
    assert.equal(joined.includes(snippet), true, snippet);
  }

  assert.equal(source("components/print-arrow-signs.tsx").includes('target="_blank"'), true);
  assert.equal(source("components/print-open-sign.tsx").includes("window.print()"), true);
  assert.equal(source("components/print-brief.tsx").includes("window.print()"), true);
});

test("the gate binds in an effect and cleans up for client navigation", () => {
  const prompt = source("components/sheet-for-email.tsx");
  assert.match(prompt, /"use client"/);
  assert.match(prompt, /useEffect/);
  assert.match(prompt, /bindSheetForEmail\(root\)/);
  assert.match(prompt, /return bindSheetForEmail\(root\)/);
  assert.equal(prompt.includes("<script"), false);
  assert.equal(prompt.includes("sheet-for-email.js"), false);
  assert.equal(prompt.includes("next/script"), false);

  const bind = source("lib/sheet-for-email-bind.ts");
  assert.match(bind, /document\.addEventListener\("click", onDocumentClick, true\)/);
  assert.match(bind, /document\.removeEventListener\("click", onDocumentClick, true\)/);
  assert.match(bind, /root\.contains\(dialog\)/);
  assert.match(bind, /if \(requestId !== saveId\) return;/);
  assert.match(bind, /if \(saving\) return;/);
  assert.equal(bind.includes("about:blank"), false);
  assert.equal(bind.includes("/api/waitlist"), false);
});

test("a remembered browser stores only a boolean and skips the prompt", async () => {
  const {
    SHEET_EMAIL_KEY,
    SHEET_EMAIL_REMEMBERED,
    SHEET_EMAIL_SKIP_KEY,
    sheetEmailRemembered,
    sheetSaveRemembersBrowser,
  } = await import("./sheet-for-email.ts");
  assert.equal(SHEET_EMAIL_KEY, "wk-sheet-email");
  assert.equal(SHEET_EMAIL_REMEMBERED, "1");
  assert.equal(SHEET_EMAIL_SKIP_KEY, "wk-sheet-email-skip");
  assert.equal(sheetEmailRemembered("1"), true);
  assert.equal(sheetEmailRemembered(null), false);
  assert.equal(sheetEmailRemembered(""), false);
  assert.equal(sheetEmailRemembered("parent@example.com"), false);
  assert.equal(sheetEmailRemembered("true"), false);
  assert.equal(sheetEmailRemembered(null, "1"), true);
  assert.equal(sheetEmailRemembered(null, "parent@example.com"), false);
  assert.equal(sheetSaveRemembersBrowser(200), true);
  assert.equal(sheetSaveRemembersBrowser(400), false);
  assert.equal(sheetSaveRemembersBrowser(429), false);
  assert.equal(sheetSaveRemembersBrowser(503), false);

  const bind = source("lib/sheet-for-email-bind.ts");
  assert.match(bind, /readStore\("localStorage", SHEET_EMAIL_KEY\)/);
  assert.match(bind, /readStore\("sessionStorage", SHEET_EMAIL_SKIP_KEY\)/);
  assert.match(bind, /window\[kind\]/);
  assert.equal(bind.includes("localStorage.setItem(SHEET_EMAIL_KEY, email"), false);
  assert.equal(bind.includes("parent@"), false);
  assert.match(bind, /if \(remembered\(\)\) return;/);
  assert.match(bind, /finishAndOpen\(sheetSaveRemembersBrowser\(response\.status\) \? "save" : "none"\)/);
  assert.match(bind, /finishAndOpen\("none"\)/);
  assert.match(bind, /finishAndOpen\("skip"\)/);
});

test("a valid email posts to the Saturday sheet save path and a bad one stays", async () => {
  const {
    SHEET_EMAIL_LIST,
    SHEET_EMAIL_SAVE,
    sheetEmailInvalid,
    sheetSaveOpensSheet,
    lemonadePrintPdfHref,
    lemonadePrintButtonLabel,
  } = await import("./sheet-for-email.ts");
  const { SHEET_NEED } = await import("./saturday-sheet.ts");

  assert.equal(SHEET_EMAIL_SAVE, "/api/next-sheet");
  assert.equal(SHEET_EMAIL_LIST, "Your email goes on the Saturday sheet list.");
  assert.equal(sheetEmailInvalid("not-an-email"), true);
  assert.equal(sheetEmailInvalid("parent@example.com"), false);
  assert.equal(sheetSaveOpensSheet(200), true);
  assert.equal(sheetSaveOpensSheet(400), false);
  assert.equal(sheetSaveOpensSheet(429), true);
  assert.equal(sheetSaveOpensSheet(500), true);
  assert.equal(sheetSaveOpensSheet(502), true);
  assert.equal(sheetSaveOpensSheet(503), true);
  assert.equal(lemonadePrintPdfHref("/print/arrow-signs-letter.pdf"), true);
  assert.equal(lemonadePrintPdfHref("/apps"), false);
  assert.equal(lemonadePrintButtonLabel("Print the open sign"), true);
  assert.equal(lemonadePrintButtonLabel("Print this Saturday"), true);
  assert.equal(lemonadePrintButtonLabel("Print the hot cocoa menu"), true);
  assert.equal(lemonadePrintButtonLabel("The app"), false);

  const bind = source("lib/sheet-for-email-bind.ts");
  assert.match(bind, /fetch\(SHEET_EMAIL_SAVE/);
  assert.match(bind, /lemonadePrintPdfHref/);
  assert.match(bind, /lemonadePrintButtonLabel/);
  assert.match(bind, /sheetEmailInvalid/);
  assert.equal(bind.includes("/api/waitlist"), false);
  assert.match(bind, /showError\(SHEET_NEED\)/);
  assert.equal(SHEET_NEED, "Need a grown-up email.");

  const prompt = source("components/sheet-for-email.tsx");
  assert.match(prompt, /htmlFor="sheet-for-email-input"/);
  assert.match(prompt, /id="sheet-for-email-input"/);
  assert.match(prompt, /role="alert"/);
  assert.match(prompt, /SHEET_EMAIL_CANCEL/);
  assert.match(prompt, /SHEET_EMAIL_LIST/);
  assert.match(prompt, /sheet-for-email-saving/);
  assert.match(prompt, /aria-live="polite"/);
  assert.match(source("lib/sheet-for-email-bind.ts"), /SHEET_EMAIL_SAVING/);
  assert.match(source("lib/sheet-for-email.ts"), /Saving…/);
  assert.match(prompt, /min-h-11/);
  assert.match(prompt, /overflow-y-auto/);
  assert.match(prompt, /max-h-\[min\(90vh,40rem\)\]/);
  assert.equal(prompt.includes("/api/waitlist"), false);
  assert.equal(prompt.includes("outline-none"), false);
  assert.match(prompt, /text-ink/);
  assert.match(prompt, /bg-lemonade/);
  assert.equal(prompt.includes("bg-raspberry"), false);
  assert.equal(prompt.includes("text-white"), false);
});

test("waitlist stays the App Store list and is not the Saturday sheet save", () => {
  const waitlist = source("app/api/waitlist/route.ts");
  assert.equal(waitlist.includes("/api/next-sheet"), false);
  assert.equal(waitlist.includes("saturday-sheet"), false);
  assert.equal(waitlist.includes("EMAIL_FORM_PUBLIC"), false);
  assert.equal(waitlist.includes("RESEND_SATURDAY_SHEET_AUDIENCE_ID"), false);
  assert.match(waitlist, /WAITLIST_TO/);
  assert.match(waitlist, /emails\.send/);
  const hash = createHash("sha256").update(waitlist).digest("hex");
  assert.equal(hash, "57c27bc3ecd104a804691bb6d496b53e84ffd3ec3e9b1ab205e090f59ca4bb10");
});

const CHANGED = [
  "app/kits/[id]/page.tsx",
  "components/sheet-for-email.tsx",
  "lib/sheet-for-email.ts",
  "lib/sheet-for-email-bind.ts",
];

test("sheet-for-email files skip the banned words", () => {
  for (const file of CHANGED) {
    const text = source(file).toLowerCase();
    for (const word of BANNED) {
      assert.equal(text.includes(word), false, `${file} includes ${word}`);
    }
  }
});
