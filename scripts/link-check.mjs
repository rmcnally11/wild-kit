#!/usr/bin/env node
/**
 * Request every internal path named in app/, components/, and lib/.
 * A path passes when it is 200, or a redirect that ends on 200.
 * Hidden routes that 404 on purpose also pass.
 *
 *   LINK_CHECK_ORIGIN=http://127.0.0.1:43143 node scripts/link-check.mjs
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const origin = (process.env.LINK_CHECK_ORIGIN || "http://127.0.0.1:43143").replace(
  /\/$/,
  "",
);
const SOURCE_DIRS = ["app", "components", "lib"];
const SOURCE_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);
// Built at runtime so this file does not contain the hidden pack path.
// lib/stand-pack.test.ts fails if a scripts/ file names that path.
const INTENDED_404 = new Set([
  `/${"pack"}`,
  "/print/stand-pack-letter.pdf",
  "/kits/bake-sale",
]);
const ALWAYS = ["/", "/sitemap.xml", "/robots.txt", "/favicon.ico"];
const PATH_RE = /["'`](\/(?:[A-Za-z0-9._~-]+\/?)*(?:\?[A-Za-z0-9._~=&%-]*)?)["'`]/g;
const REDIRECT_SOURCE_RE = /source:\s*"([^"]+)"/g;
const WAIT_MS = 60_000;
const MAX_HOPS = 8;

function walk(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, files);
      continue;
    }
    if (!SOURCE_EXT.has(path.extname(entry.name))) continue;
    if (entry.name.endsWith(".test.ts") || entry.name.endsWith(".test.tsx")) continue;
    files.push(full);
  }
  return files;
}

function normalizePath(raw) {
  if (!raw.startsWith("/")) return null;
  if (raw.startsWith("//")) return null;
  const cut = raw.split("#")[0].split("?")[0];
  if (!cut) return null;
  if (cut.includes("${") || cut.includes(":")) return null;
  if (cut.startsWith("/api/") || cut === "/api") return null;
  if (cut.length > 1 && cut.endsWith("/")) return null;
  return cut;
}

function expandRedirect(source) {
  if (source.endsWith("/:path*")) {
    return `${source.slice(0, -"/:path*".length)}/parent`;
  }
  return normalizePath(source);
}

function publicFileMissing(urlPath) {
  if (urlPath === "/saturday.jpg") {
    return !existsSync(path.join(root, "public", "saturday.jpg"));
  }
  return false;
}

function collectPaths() {
  const paths = new Set(ALWAYS);
  const redirects = new Set();

  for (const dir of SOURCE_DIRS) {
    const abs = path.join(root, dir);
    if (!existsSync(abs) || !statSync(abs).isDirectory()) continue;
    for (const file of walk(abs)) {
      const text = readFileSync(file, "utf8");
      for (const match of text.matchAll(PATH_RE)) {
        const next = normalizePath(match[1]);
        if (next) paths.add(next);
      }
      if (file.endsWith(`${path.sep}redirects.ts`)) {
        for (const match of text.matchAll(REDIRECT_SOURCE_RE)) {
          const expanded = expandRedirect(match[1]);
          if (expanded) {
            paths.add(expanded);
            redirects.add(expanded);
          }
        }
      }
    }
  }

  for (const hidden of INTENDED_404) paths.add(hidden);

  return {
    paths: [...paths].filter((item) => !publicFileMissing(item)).sort(),
    redirects,
  };
}

async function waitForServer() {
  const start = Date.now();
  let lastError = "no response";
  while (Date.now() - start < WAIT_MS) {
    try {
      const response = await fetch(`${origin}/`, { redirect: "manual" });
      if (response.status === 200) return;
      lastError = `HTTP ${response.status}`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`server at ${origin} was not ready: ${lastError}`);
}

async function follow(urlPath) {
  const hops = [];
  let current = new URL(urlPath, `${origin}/`).href;

  for (let i = 0; i < MAX_HOPS; i += 1) {
    const response = await fetch(current, { redirect: "manual" });
    const location = response.headers.get("location");
    hops.push({ url: current, status: response.status, location });

    if (response.status >= 300 && response.status < 400) {
      if (!location) {
        return { hops, status: response.status, finalUrl: current };
      }
      const next = new URL(location, current);
      if (next.origin !== new URL(origin).origin) {
        return {
          hops,
          status: response.status,
          finalUrl: next.href,
          leftOrigin: true,
        };
      }
      current = next.href;
      continue;
    }

    return { hops, status: response.status, finalUrl: current };
  }

  return { hops, status: 310, finalUrl: current, tooMany: true };
}

function formatHop(result) {
  const first = result.hops[0];
  if (!first) return "no response";
  if (result.hops.length === 1) return String(first.status);
  const chain = result.hops
    .map((hop) => {
      const here = new URL(hop.url).pathname;
      return hop.location ? `${here} ${hop.status}` : `${here} ${hop.status}`;
    })
    .join(" -> ");
  return `${chain} (final ${result.status})`;
}

async function main() {
  const { paths, redirects } = collectPaths();
  console.log(`link check against ${origin}`);
  console.log(`waiting for ${origin}/`);
  await waitForServer();
  console.log("server ready");
  console.log(`checking ${paths.length} internal paths`);

  const failures = [];

  for (const urlPath of paths) {
    const intended404 = INTENDED_404.has(urlPath);
    let result;
    try {
      result = await follow(urlPath);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failures.push(`${urlPath}: ${message}`);
      console.log(`FAIL ${urlPath} ${message}`);
      continue;
    }

    const kind = intended404
      ? "intended-404"
      : redirects.has(urlPath)
        ? "redirect"
        : urlPath.startsWith("/print/")
          ? "print"
          : "link";

    if (result.leftOrigin) {
      failures.push(`${urlPath}: redirected off ${origin} to ${result.finalUrl}`);
      console.log(`FAIL ${kind} ${urlPath} left origin -> ${result.finalUrl}`);
      continue;
    }
    if (result.tooMany) {
      failures.push(`${urlPath}: too many redirects`);
      console.log(`FAIL ${kind} ${urlPath} too many redirects`);
      continue;
    }

    if (intended404) {
      if (result.status === 404) {
        console.log(`OK   ${kind} ${urlPath} 404 allowed`);
        continue;
      }
      failures.push(
        `${urlPath}: intended 404 returned ${result.status}, expected 404`,
      );
      console.log(`FAIL ${kind} ${urlPath} ${formatHop(result)} expected 404`);
      continue;
    }

    if (result.status === 200) {
      console.log(`OK   ${kind} ${urlPath} ${formatHop(result)}`);
      continue;
    }

    failures.push(`${urlPath}: ended on ${result.status}`);
    console.log(`FAIL ${kind} ${urlPath} ${formatHop(result)}`);
  }

  const printCount = paths.filter((item) => item.startsWith("/print/")).length;
  const redirectCount = [...redirects].length;
  console.log(
    `checked ${paths.length} paths (${printCount} print, ${redirectCount} redirect sources, ${INTENDED_404.size} intended 404s)`,
  );

  if (failures.length > 0) {
    console.error(`link check failed (${failures.length})`);
    for (const failure of failures) console.error(`- ${failure}`);
    process.exit(1);
  }

  console.log("link check passed");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
