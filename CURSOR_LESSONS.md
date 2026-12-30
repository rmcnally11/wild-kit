# Cursor lessons

## 2026-10-31 — Unknown kit slugs were HTTP 200

`/kits/[id]` is a dynamic segment. `dynamicParams` defaults to true, so every string is a route. `notFound()` painted "Wrong corner." and the document was still HTTP 200, with `x-nextjs-prerender: 1`. Next commits the status when the shell starts streaming, and a later `notFound()` cannot change it.

A real 404 needs both of these, before any render:

- `export const dynamicParams = false`
- `generateStaticParams` returns only the public slugs

Checked with `next start` after a clean build: `/kits/lemonade` 200, `/kits/bake-sale` 404, `/kits/xyz` 404.

A long-lived `next dev` is the wrong check after this change. It kept `x-nextjs-cache: HIT` prerenders for slugs that used to be generated (`/kits/fort`, `/kits/wash`) as HTTP 200. Slugs that had never been generated (`bake-sale`, `xyz`) became 404 on the same server. Confirm status on a fresh production server.

The Bake Sale kit id is `bake`. `/kits/bake` is already a 307 to `/kits/lemonade` in `next.config.ts`, so it never showed the bake brief. The soft 200 was `/kits/bake-sale`. That slug stays off the list while `JOB_TWO_PUBLIC` is false. Do not flip the flag.

`kitIsPublic` treats a missing `public` field as public, so fort, wash, and the rest of the studio list were live 200 briefs. The route list is `publicKitSlugs` in `lib/kit-routes.ts`, not `publicKits()`.

The old non-public branch rendered a 200 "One job" screen. Replacing that branch with `notFound()` is the fix. Print components, Rascal hints, and locked copy stay put.

`/fort`, `/wash`, and `/camp` still redirect onto `/kits/fort` and `/kits/wash`, which now 404. Those redirects were left as they were.

Node's type strip can import `./brand.ts`. Next's typecheck reports TS5097 on that extension unless `allowImportingTsExtensions` is on. `**/*.test.ts` is excluded from `tsconfig.json` so `npm test` and `npm run build` both pass.

## 2026-11-01 — Unpublished kit aliases must not 404

`/fort`, `/wash`, `/camp`, and `/kits/camp` were redirects in `next.config.ts` onto `/kits/fort` and `/kits/wash`. Those briefs 404 while only lemonade is public. The aliases now go to `/kits/lemonade`, same as `/bake`. The list lives in `lib/redirects.ts`. `lib/redirects.test.ts` fails if a redirect destination is not a public kit, `/apps`, or `/parents`.

`app/fort/page.tsx` and `app/wash/page.tsx` still build. The redirect runs first, so those screens are not the public URL. Do not point the aliases back at unpublished slugs, and do not remove the redirect just to expose the old screens.

Check the status on a fresh `next start`. A long-lived `next dev` can keep old prerenders.

## 2026-11-01 — Cream type fails on leaf and raspberry

`#FFF6E8` on leaf `#3BAF6A` is about 2.6:1. On raspberry `#E85D75` it is about 3.1:1. Ink `#1C1A19` passes (about 6.2:1 and 5.2:1). `HUES.leaf.ink`, `HUES.raspberry.ink`, `STEPS`, and `NEXT_BEATS` use ink on those fields. Faded ink (`opacity-80`, `text-ink/55`) can drop under 4.5:1 on yellow, pink, or green. `lib/field-contrast.test.ts` locks the tokens.

## 2026-11-01 — Dead X link, and which audit fixes to skip

`https://x.com/getwildkit` showed "This account doesn't exist" on 2026-11-01. `HANDLE` stays in `lib/brand.ts`. The footer does not link it until the account is real.

`npm audit fix` without `--force` cleared the critical and high advisories. Next.js 16.3.4 → 16.4.3 is the security line: the SVG image-optimization fix starts at 16.4.1, not a 16.3 patch. What remains needs a major (`eslint` 4, and `shadcn` 1.0.0 for `deepmerge`). Do not `--force` those. A Next.js security release was scheduled for 2026-11-03. Check it on the next sweep.

## 2026-11-02 — Stand map text is inside a compressed stream

The arrow-sign PDF has no generator in the repo. ReportLab stores the words in an ASCII85 + Flate stream. A raw read of `stand-map-letter.pdf` finds `Saturday` in the title and misses `stand map`, `Our stand`, and the landmark blanks. The check has to read each `/Length`, skip the image stream, decode ASCII85, and inflate. Splitting the file on `stream` breaks, because those bytes also appear inside the image.

`/fort`, `/wash`, and `/camp` still 307 to `/kits/fort` and `/kits/wash` on www.getwildkit.com and on this preview. Those kit pages 404. Leave them for PR #16.

Preview hosts are behind Vercel authentication. A plain curl gets 302 to `vercel.com/sso-api`. The sweep needs a cookie from a short-lived share link on that deployment. The branch alias does not accept the deployment host's cookie.

Chrome `--screenshot` writes the file and does not exit. A lazy `next/image` paints as an empty cream box until `naturalWidth` is set. Wait for that before calling the preview loaded.

## 2026-11-04 — Cup tally text is in the same compressed stream

The cup tally sheet is ReportLab, same as the stand map. `Count your cups` is in the title dictionary. `Color one lemon for each cup sold.` and `Cups sold today` are in the ASCII85 + Flate stream. Inflate that stream. The Rascal image has a soft-mask stream too. `/Length` on the image dictionary is not the last key, so a walker that looks for `/Length N >> stream` skips the picture and still reads the words.

Words on the Leaf banner are ink. Cream on `#3BAF6A` is about 2.6:1.

`/fort`, `/wash`, and `/camp` are 307 to `/kits/lemonade` on www.getwildkit.com and on this preview. `/kits/fort` and `/kits/wash` stay 404. The 2026-11-02 note described the preview from before that alias change. Do not point the aliases back at those briefs.

A new commit gets a new deployment host. The share cookie from the previous host does not open it. Mint the share link on the host you sweep. Wait for every print image's `naturalWidth`, including the one above the new sheet. That one still paints as an empty cream box until it loads.

## 2026-11-12 — Come-again font maps match the length walker

The come-again sheet is ReportLab, same family as the stand map and the cup tally. `Come-Again Stubs` is in the title dictionary. `Thanks for stopping!`, `Come again`, `Next stand:`, and `Your next cup's on us.` are in the ASCII85 + Flate content stream. On this file `/Length` is the last key of that stream, so the cup-tally walker finds the words.

The ToUnicode maps also match `/Length N >> stream`. They are Flate only. ASCII85-decoding them throws. Skip a stream unless the dictionary says `ASCII85Decode`. The Rascal image still puts `/Length` before `/Subtype`, so that walker skips the picture.

The banner is `#C43B62` (`.768627 .231373 .384314`), darker than brand raspberry `#E85D75`. Ink on this banner is about 3.4:1. The 28pt title clears large-text contrast. The 11pt "by Wild Kit" line does not clear 4.5:1. The sheet was supplied finished. Do not repaint it.

The preview image is the attached 612 × 792 render, not a 700 × 906 export. It still needs `naturalWidth` before the shot, same as the sheets above it.

## 2026-11-14 — Cooler labels use brand sky, and the print heading is not the section

The cooler labels sheet is ReportLab, same family as the come-again stubs. `Cooler Labels` is in the title dictionary. `Still ice cold.`, `Fresh squeezed`, `this morning.`, `Rascal checked:`, and `brrr.` are in the ASCII85 + Flate content stream. On this file `/Length` is the last key of that stream, so the come-again walker finds the words.

Two Flate-only streams also match `/Length N >> stream`. They are font maps. ASCII85-decoding them throws. Skip a stream unless the dictionary says `ASCII85Decode`. The Rascal image still puts `/Length` before `/Subtype`, so that walker skips the picture.

The banner is brand sky `#4EB3E8` (`.305882 .701961 .909804`), the same field as `HUES.sky`. Ink on it is about 7.4:1. The 28pt title and the 11pt "by Wild Kit" line both clear contrast. Cream on that banner is about 2.2:1 and is the page field, not the type. The sheet was supplied finished. Do not repaint it.

The preview image is the attached 1224 × 1584 render, not a 612 × 792 export. It still needs `naturalWidth` before the shot, same as the sheets above it.

`#lemonade-print` is the heading, about twenty pixels tall. The sheets live in `section[aria-labelledby="lemonade-print"]`. A screenshot of the id is a cream strip that says Print. Lazy images below the fold stay empty cream boxes until each one is scrolled into view and `naturalWidth` is set.

A new commit gets a new deployment host. Mint the share link on the host you sweep.

## 2026-11-23 — Menu card gold is darker than lemonade, and the section labels sit under 4.5:1

The prices menu card is ReportLab, same family as the cooler labels. `Today's Prices` is in the title dictionary. `by Wild Kit`, `Write today's prices. Set the card on the table.`, `LEMONADE`, `Cup`, `Big cup`, `Pitcher`, `ADD-ONS`, `Rascal says: ask about refills.`, and `Lemonade Stand by Wild Kit` are in the ASCII85 + Flate content stream. On this file `/Length` is the last key of that stream, so the cooler-labels walker finds the words. Five `($)` blanks are in that same stream.

Two Flate-only streams also match `/Length N >> stream`. They are font maps. ASCII85-decoding them throws. Skip a stream unless the dictionary says `ASCII85Decode`. The Rascal image still puts `/Length` before `/Subtype`, so that walker skips the picture.

The banner is supplied gold `#E0A01A` (`.878431 .627451 .101961`), darker than brand lemonade `#F5C518`. Ink on it is about 7.6:1. The 28pt title and the 11pt "by Wild Kit" line both clear contrast. Cream on that banner is about 2.1:1 and is the page field, not the type.

`LEMONADE` and `ADD-ONS` are 11pt in a darker gold `#B07C10` (`.690196 .486275 .062745`) on the inner cream card. That pair is about 3.6:1. It does not clear 4.5:1. The sheet was supplied finished. Do not repaint it.

The preview image is the attached 1224 × 1584 render. It still needs `naturalWidth` before the shot, same as the sheets above it.

A new commit gets a new deployment host. Mint the share link on the host you sweep.

## 2026-11-23 — Next 16.4.3 is inside the November advisories

`npm audit` on next 16.4.3 reports seven moderate advisories. Every range ends at 16.4.4. The patched release is 16.4.5. The latest patch on the 16.4 line is 16.4.6, and that is the version `npm audit` names as the fix. 16.4.6 is a backport of bug fixes. It does not pull 16.5.

The pin in `package.json` is exact. `npm audit fix` will not move it. `npm audit fix --force` would install `next@16.4.6`, and it would also install `shadcn@1.0.0`. Install `next@16.4.6` by itself. `@next/env` and the `@next/swc-*` packages move with it. `eslint-config-next` does not peer-depend on `next`, so it stays on 16.4.3.

The seven advisories are GHSA-mfr8-8qww-v76h, GHSA-vc7v-qv4w-wrv8, GHSA-7qx7-33qx-rqx2, GHSA-f3mh-rxg3-f5g2, GHSA-pc58-hwjq-p385, GHSA-rhh4-g77r-r9qj, and GHSA-vvgp-ww4w-46vf. After 16.4.6, `npm audit` no longer lists `next`. What remains is minimatch through shadcn and typescript-eslint. Do not `--force` those.

A new commit gets a new deployment host. Mint the share link on the host you sweep.

## 2026-11-27 — CI builds without a Resend key

`RESEND_API_KEY` and `RESEND_FROM` are read inside the POST handlers for the poster mail and the waitlist. `next build` finishes with those variables unset. The workflow does not stub a key.

`eslint-config-next` does not peer-depend on `next`, so the 16.4.6 pin left the config on 16.4.3. `npm install` after editing that one pin moves `eslint-config-next` and `@next/eslint-plugin-next` only.

`actions/setup-node` with `cache: npm` needs `cache-dependency-path: package-lock.json`. The Expo app keeps a second lockfile at `apps/lemonade/package-lock.json`. The root lockfile is the one the Next build installs. Dependabot npm is the repo root, weekly on Monday, minor and patch in one group, three open pull requests. GitHub Actions updates are monthly. The workflow token is `contents: read`.

`**/*.test.ts` stays out of `tsconfig.json`. `JOB_TWO_PUBLIC` stays false. The build still emits only `/kits/lemonade`.

## 2026-11-30 — Tip jar labels are two 7.5 × 3.5 in bands

A 10 × 3.5 in wrap does not fit Letter once the 0.5 in margins are in. Usable width is 7.5 in, 540 pt. The sheet is two stacked bands, each 540 × 252 pt, one page. The MediaBox is `[ 0 0 612 792 ]`.

`scripts/build-tip-jar-label.py` draws it. ReportLab 5.1.2, `invariant=1`, Liberation Sans, the same fonts as `scripts/bake-print.py`. Sky and ink are read from `lib/hues.ts` (`#4EB3E8`, `#1C1A19`). Sky writes as `.305882 .701961 .909804`. Ink on that sky is about 7.4:1. Cream `#FFF6E8` on sky is about 2.2:1 and is the page field, not the type. The 42pt "TIPS", the 24pt title, and the 11pt "by Wild Kit" line are ink. The dashed cut line is ink (`[3.5 2.5] 0 d`), one border on each label.

The words are in the ASCII85 + Flate content stream. A TTF draw still leaves the letters there. `/Length` is the last key, so the menu-card walker finds them. Two Flate-only streams are font maps. ASCII85-decoding them throws. Skip a stream unless the dictionary says `ASCII85Decode`.

`/Type /Page` is a prefix of `/Type /Pages`. A substring count of that is 2 on a one-page file. Count pages with the MediaBox.

`pdftoppm -png -r 144` writes the preview at 1224 × 1584. Two runs with `invariant=1` write the same PDF bytes and the same PNG bytes. The preview still needs `naturalWidth` before a shot. On the kit page it loaded as 1224 × 1584.

The button sits after "Print the menu card". A fresh `next start` returned `/kits/lemonade` 200, `/kits/bake-sale` 404, and every file in `public/print` 200. With `VERCEL_ENV` unset, `/pack` is 200, same as a preview: `standPackServed` is true unless the env is `production`. `JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false. The menu card sha256 still starts `c88a4db2`.

A new commit gets a new deployment host. Mint the share link on the host you sweep.

## 2026-12-01 — The title template does not finish Open Graph

`title.template` in `app/layout.tsx` is `%s · Wild Kit`. Next applies that suffix to a child page's document `<title>`. Open Graph and Twitter keep their own templates. Those stay empty unless the layout sets `openGraph.title` or `twitter.title` to an object with `template`. A social title set to the same string as `title` does not gain the suffix. A social title that is already the finished line does not gain a second one.

`kit.listing` is `Lemonade Stand by Wild Kit`. Using it as `title` rendered `Lemonade Stand by Wild Kit · Wild Kit`. The document title is `kit.name` (`Lemonade Stand`). The social titles are the finished line `Lemonade Stand · Wild Kit`. The eyebrow on the page still prints the listing.

The home title already says Wild Kit. A string title there becomes `Wild Kit — Wild kids. Hands-on parents. · Wild Kit`. `/` uses `title.absolute`.

A child `openGraph` object replaces the layout's `openGraph`, images included. The public pages set the image again. The card is `public/og.png`, 1200×630, a static file. It is not an `opengraph-image` route, so the build does not fetch a font.

`JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false. A fresh `next start` after `npm run build` returned `/kits/lemonade` 200 with one `Wild Kit` in the title, `/kits/bake-sale` 404, and `/kits/fort` 404. The sitemap is still the six public paths. `/pack` has no canonical. With `VERCEL_ENV` unset, `/pack` is still 200.

## 2026-12-05 — Sold out sign type is ink on coral

The sold-out sign is ReportLab, same family as the tip jar label. `scripts/build-sold-out-sign.py` draws one Letter page. The MediaBox is `[ 0 0 612 792 ]`. Cream is the page field. A 50 pt margin holds a white card with a 3 pt ink border and a 210 pt coral band clipped to the top.

Coral `#FF7A59` (`1 .478431 .34902`), lemonade `#F5C518` (`.960784 .772549 .094118`), and ink `#1C1A19` are read from `lib/hues.ts`. Ink on that coral is about 6.8:1. White on it is about 2.6:1. The 74 pt "SOLD OUT!" and the 18 pt "We squeezed the last drop today." are ink. The cream pill is the page field, and the type on it is ink. Cream on coral is about 2.4:1 and is not the type.

`_make_preamble` writes the canvas font into the page resources. The default name is Helvetica, and it is not embedded. `initialFontName` and `setFont` are Liberation Sans before any drawing, so Helvetica stays out. `pdffonts` lists only embedded Liberation Sans and Liberation Sans Bold.

The words are in the ASCII85 + Flate content stream. A TTF draw still leaves the letters there. `/Length` is the last key on that stream, so the tip-jar walker finds them. Two Flate-only streams are font maps. ASCII85-decoding them throws. Skip a stream unless the dictionary says `ASCII85Decode`.

`/Type /Page` is a prefix of `/Type /Pages`. A substring count of that is 2 on a one-page file. Count pages with the MediaBox.

`pdftoppm -png -r 144` writes the preview at 1224 × 1584. Two runs with `invariant=1` write the same PDF bytes and the same PNG bytes. The preview still needs `naturalWidth` before a shot.

The button sits after "Print the tip jar label". `JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false. The menu card sha256 still starts `c88a4db2`. The tip jar label sha256 still starts `bf2fa61a`.

A new commit gets a new deployment host. Mint the share link on the host you sweep.

## 2026-12-05 — Site type on a field is ink, and the radius scale is overridden

`DESIGN.md` takes colors from `:root` in `app/globals.css`. The uppercase twins live in `lib/hues.ts` and `apps/lemonade/src/brand.ts`. `@theme` in the CSS file rewrites the radius scale. `--radius-2xl` is `2.2rem`, so `rounded-2xl` on the print buttons is not the Tailwind default of `1rem`. `--radius-lg` and `--radius` are both `1.4rem`.

`--accent-foreground` is cream `#fff6e8`. Cream on leaf `#3baf6a` is 2.60:1. White on coral `#ff7a59` is 2.57:1. Ink `#1c1a19` on that coral is 6.75:1. `HUES.*.ink`, `STEPS`, `NEXT_BEATS`, and the kit role cards use ink. `text-accent` on the stand screens is leaf type on cream, the same 2.60:1 pair. New type on cream is ink or `--muted-foreground`.

`--font-mono` is declared and no screen uses it. The website `--card` is cream. `COLORS.card` in `apps/lemonade/src/brand.ts` is `#FFFAF0`, and the crooked poster uses that fill. Do not swap them.

The sold-out script's quiet gray is `Color(0x5A / 255, 0x52 / 255, 0x4C / 255)` in `scripts/build-sold-out-sign.py`. It is not written as a hex, and it is not `--muted-foreground` `#5b564f`. A hex in `DESIGN.md` has to grep in source. That gray does not.

`JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false.

## 2026-12-05 — A finished lemonade title must be absolute

`title.template` in `app/layout.tsx` is `%s · Wild Kit`. A search title that already ends with `| Wild Kit` becomes `… | Wild Kit · Wild Kit` if it is a plain string. Open Graph and Twitter do not use that template, so they need the same finished string. `publicPageMetadata` with `absolute: true` sets both. The home page already does this. The lemonade kit does it now. Other kits still pass `kit.name`, and the template adds the brand once.

The description names the nine print buttons in page order, then `Letter 8½ × 11 at home` with the spaces from `HOME_PRINT`. It is 153 characters. `Free` is on that line because the open sign calls `window.print()` and the other eight buttons are plain links to `public/print/*.pdf`. There is no middleware and no checkout on those buttons. The $4 Saturday Stand Pack is a different route. It is not these files.

`lib/lemonade-share.ts` does not import `./brand`. A node test can import `./brand.ts`. Next's typecheck reports TS5097 on that extension. The origin in the JSON-LD is the same string as `metadataBase`, and the test reads `app/layout.tsx` to keep them together.

The JSON-LD is a `CreativeWork` with `hasPart` for the nine printables. The open sign has no `contentUrl`. The letter PDFs do. There is no rating, price, or offer. The visible `h1` stays `Lemonade Stand`.

`JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false. A build with `VERCEL_ENV=production` returned `/kits/lemonade` 200, `/kits/bake-sale` 404, and `/pack` 404. With `VERCEL_ENV` unset, `/pack` is still 200, same as a preview. Do not change `standPackServed` to make the preview 404.

A new commit gets a new deployment host. Mint the share link on the host you sweep.

## 2026-12-06 — The homepage canonical has no trailing slash

The suggested homepage description was 160 characters. Under 155, the lead is two sentences and the sheet list stays. It is 153 characters. The title is `Free Printable Lemonade Stand Kit | Wild Kit`, 44 characters, with `absolute: true`.

`metadataBase` is `https://www.getwildkit.com`. A page path of `/` renders the canonical and `og:url` as that origin, with no trailing slash. The JSON-LD `url` uses the same string. `origin + "/"` does not match the tag.

The script is one `@graph`: WebSite, then Organization `Wild Kit Co.` The website description is the meta description. There is no price, offer, or rating. `/about` does not get that script. The layout title template still turns other pages into `About · Wild Kit`.

`JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false. A fresh `next start` returned `/` 200 with the new title, `/kits/lemonade` 200 with `Printable Lemonade Stand Signs and Kit | Wild Kit`, and `/kits/bake-sale` 404.

A new commit gets a new deployment host. Mint the share link on the host you sweep.

## 2026-12-07 — Dependabot ignores @types/node majors

Dependabot pull request #43 moved `@types/node` from 20.19.43 to 26.6.11 and the range from `^20` to `^26`. rmcnally11 closed it on 2026-12-07, with `merged_at` empty. `package.json` still ranges `@types/node` at `^20`. The lockfile still resolves 20.19.43. CI installs Node 22. The wild-kit and lemonade-stand Vercel projects both set `nodeVersion` to 24.x. The #44 squash message says production stays on Node 20.

The close comment points at #44. #44 added an `ignore` entry under the npm ecosystem in `.github/dependabot.yml`. `dependency-name` is `@types/node`. `update-types` is `version-update:semver-major`. The `npm-minor-and-patch` group still matches `*` for `minor` and `patch`, so those updates still open together.

Close the oversized Dependabot pull request with a note that points at the pin pull request. On #43 the note names #44. Dependabot then commented that `@types/node` is no longer being updated.

Dependabot force-pushed #43 (`head_ref_force_pushed` to `2448ae65`) before the close. Merge a Dependabot or config pull request with `gh pr merge --match-head-commit <sha>`. The merge is refused when the head SHA has changed.

The lemonade-stand project builds this repo from `apps/lemonade`. Its `ignoreCommand` diffs `.` in that directory, markdown and `docs/` excluded, and a quiet diff exits 0. Vercel cancels the deployment and links the ignored-build-step doc. A commit that only touches repo-root package files or `.github` leaves `apps/lemonade` unchanged, so the cancel is expected, and production stays on the last ready build. The #44 production deployment `dpl_CZQD9UDJHQPpL5nfwRr6AHvWKdgi` is canceled. #42 and #45 canceled the same way. The last ready lemonade-stand production deployment is #41 (`6fec901`). The alias `lemonade-stand-bobby-204e.vercel.app` serves that deployment's HTML. The wild-kit project built #44, and that production deployment is ready. After a merge like this, curl `https://www.getwildkit.com` and `https://lemonade-stand-bobby-204e.vercel.app`. Both returned HTTP 200 on 2026-12-08.

## 2026-12-09 — The hot cocoa dollar gap is the advance width

The hot cocoa menu is ReportLab, same family as the sold-out sign. `scripts/build-hot-cocoa-menu.py` draws one Letter page. The MediaBox is `[ 0 0 612 792 ]`. Raspberry `#E85D75` (`.909804 .364706 .458824`) and lemonade come from `lib/hues.ts`. Cream and muted are not hues. Muted is `--muted-foreground` `#5b564f` (`.356863 .337255 .309804`). The sold-out quiet gray is a different color.

`$` sits `stringWidth("Whipped cream") + 24` after the label origin. `pdftotext -bbox` reports `cream` xMax and `$` xMin 24 pt apart. That box is the advance, not the ink edge. The ink gap is about 1.7 pt wider because of the side bearings on `m` and `$`. The write-in line is 2 pt under that baseline. On the baseline it runs through the foot of the `$`.

Cream is `1 .964706 .909804`. A search for `.909804` also hits the cream blue channel. Match the full raspberry triple. The words are in the ASCII85 + Flate content stream. `/Length` is the last key, so the sold-out walker finds them. Helvetica stays out when `initialFontName` and `setFont` are Liberation before drawing. `100%` is the only digit on the sheet. The four `($)` marks are blanks.

`JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false. The menu card sha256 still starts `c88a4db2`. The tip jar label sha256 still starts `bf2fa61a`. The sold-out sign sha256 still starts `16da1d1f`.

`ignoreCommand` in `vercel.json` looks at `HEAD^..HEAD`, not the whole branch. A tip commit that is only markdown exits 0 and the preview is canceled, even when earlier commits in that push change the app. Both projects did that on the first hot cocoa push. The next commit has to touch a file that is not markdown.

A new commit gets a new deployment host. Mint the share link on the host you sweep.

## 2026-12-17 — Next 16.5.1 is inside the December advisories

Next.js 16.5.2 (2026-12-15) is the security release. On the 16 line the high advisories cover >= 16.0.0 and <= 16.5.1: GHSA-4f2j-f7g9-g3gf, GHSA-rq6j-fh97-5944, GHSA-88fg-wmqf-r2vf, GHSA-8887-pcm3-cj28, and GHSA-7v27-pfr2-q832. The patched version named on those advisories is 16.5.2. 16.5.3, published 2026-12-17, is the latest patch on that line. The commits after 16.5.2 on the active LTS branch are deploy-test, docs, and `@next/mcp` publish fixes.

The pin in `package.json` is exact. `npm audit fix` will not move it. `eslint-config-next` does not peer-depend on `next`, so both pins move together. `@next/env`, `@next/eslint-plugin-next`, and the `@next/swc-*` packages move with them. After 16.5.3, `npm audit` no longer lists `next`. What remains is cross-spawn, minimatch, semver, and typescript-eslint. Do not `--force` those.

`npm install` rewrites the lockfile and drops every `libc` field, including sharp, Tailwind Oxide, lightningcss, and the swc binaries. The published 16.5.3 `@next/swc-linux-*` packages still declare `libc`. Put those fields back. The committed diff is the 16.5.1 pins, resolved URLs, and integrity hashes. The React peer range `^16.5.1` stays. That string is not Next.

`JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false. A build on 16.5.3 still emits only `/kits/lemonade`.

`ignoreCommand` still looks at `HEAD^..HEAD`. A lesson-only tip commit cancels the preview. The bump commit has to be the tip, or the lesson has to ride in that same commit.

## 2026-12-20 — Audit fix drops libc, and print previews need sizes

`npm audit fix` without `--force` cleared the nine advisories on this tree: `cross-spawn` 7.0.6 → 7.1.2, `minimatch` 11.0.9 → 11.0.19, `semver` 6.3.1 → 6.3.2, and `typescript-eslint` 8.72.1 → 8.76.0. `next` stayed 16.5.1 on that sweep because draft pull request #52 already bumped Next to 16.5.3. After #52 landed on `main`, this branch keeps 16.5.3 and does not bump Next again.

The same `npm audit fix` dropped every `libc` field in `package-lock.json` (43 of them: sharp, `@next/swc-*`, Tailwind Oxide, lightningcss, `@unrs/resolver-binding-*`). Put those fields back from `HEAD` before committing, or the lockfile diff picks up platform packages that did not change.

Letter-sheet previews after the arrow signs had `width` and `height` and no `sizes`. Next then served a 1x/2x set from the file width. The 1224 px sheets requested `w=1920`. `sizes="(min-width: 640px) 384px, calc(100vw - 3.5rem)"` matches `sm:max-w-sm`. A fresh `next start` then served those sheets at `w=384`.

`id="lemonade-print"` is a suffix of `aria-labelledby="lemonade-print"`. A test that slices from `indexOf('id="lemonade-print"')` starts inside the `h2` and misses `<h2`. Slice from `aria-labelledby="lemonade-print"`.

The lemonade search description is already 153 characters and still names nine prints. Adding `hot cocoa menu` to that sentence makes 169. Leave the snippet until someone decides the shorter list.

A skip link at `top-4` sits on the 3.5rem header and covers the Wild Kit wordmark. `top-[4.5rem]` clears the header. Cream on cream needs `ring-1 ring-border`. The global focus rule is `2px` ink, offset `3px`. That ink outline disappears on the ink waitlist card, so `.focus-on-ink:focus-visible` sets `outline-color` to cream. Tailwind `focus-visible:outline-cream` loses to the unlayered `:focus-visible` rule.

`JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false.

## 2026-12-21 — About and Parents each need their own H1

`/about` and `/parents` both rendered `OPEN_WITH_SATURDAY` as the H1. The titles were already different (`About` and `For Parents`), and the layout template still adds ` · Wild Kit` once. A segment title that already says Wild Kit becomes `Wild Kit · Wild Kit`. These pages use `Who makes it` and `For the grown-up`. The document titles are `Who makes it · Wild Kit` and `For the grown-up · Wild Kit`.

Keep `<main id="main">` on both pages. That id is the skip-link target from #54. The Saturday sheet form stays off this change. `/about` has no form.

`JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false.

## 2026-12-21 — The Saturday sheet form is build-time, and the stub does not send

`/about` is a static page. `emailFormPublic(process.env.EMAIL_FORM_PUBLIC)` is baked at build. Unset, `""`, `"false"`, and `"TRUE"` stay off. Only the string `"true"` renders the form. A build with the variable unset writes `/about` HTML with no form. `next dev` with `EMAIL_FORM_PUBLIC=true` renders it on the next request. `next start` of the unset build still has no form. Set the variable before the build that should show it.

`/api/waitlist` already takes a grown-up email. It sends through Resend, and the copy is the App Store list. Without `RESEND_API_KEY` it returns `{ ok: false }` and the address is not accepted. The Saturday sheet does not call that route. The first `/api/next-sheet` stub only validated. Node's test runner cannot import `next/server` (it asks for `next/server.js`). `Response.json` is the handler.

`@/` does not resolve under `node --test`. `lib/saturday-sheet.test.ts` registers a resolve hook, then dynamically imports `lib/saturday-sheet.ts`. The hook has to run before that import.

The form sits on cream, type is ink, the button is lemonade with ink type. It does not set `outline-none`. Focus is the global `:focus-visible` rule: 2px ink, 3px offset. The error ring is ink `#1c1a19`.

`JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false. `/pack` is 404 only when `VERCEL_ENV` is `production`. Do not change `standPackServed` to make the preview 404.

## 2026-12-28 — A gated client form still shipped on About

A dynamic import of the Saturday sheet client form still left that chunk on flag-off `/about`; a server form keeps the markup and the script off the page.

## 2026-12-30 — A false child still changes flag-off lemonade HTML

`/kits/lemonade` is static. `emailFormPublic(process.env.EMAIL_FORM_PUBLIC)` is baked at build, same as `/about`. Unset stays off. Only `"true"` adds the email step.

A sibling `{showSheetForEmail ? <SheetForEmail /> : null}` still wrote `null` into the Flight payload. `: undefined` wrote `$undefined`. Either one made flag-off `/kits/lemonade` differ from main. Returning the original screen when the flag is off kept the print buttons, the script list, and the normalized HTML the same as main. The Next build id still changes from one build to the next.

The print buttons stay the original anchors and print calls. When the flag is on, `/sheet-for-email.js` listens for those taps, posts a grown-up email to `/api/next-sheet`, and opens the sheet. A 503 from a missing audience still opened the PDF. `localStorage` keeps `wk-sheet-email=1` and no address.

`JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false. `/api/waitlist` is unchanged. Do not change a PDF for this gate.

## 2026-12-30 — A plain script tag does not run after client navigation

A `<script src="/sheet-for-email.js" defer>` ran on a direct load of `/kits/lemonade`. After a Next.js `Link` from `/`, `/about`, or `/parents`, React inserted an inert script and the print buttons opened with no prompt. Leaving the page also left the document click listener behind.

The gate is a client component now. `useEffect` calls `bindSheetForEmail`, and the cleanup removes the listener. A static import of that client component still put the sign-up chunk on flag-off `/kits/lemonade`, and a dynamic import did the same. With `EMAIL_FORM_PUBLIC` unset, `next.config.ts` aliases `@/components/sheet-for-email` to a server stub, so the flag-off script list matches main.

Only a 2xx save writes `localStorage`. A skip writes `sessionStorage` for that tab. Not now and a 5xx leave both empty. Middle-click still opens a PDF without the prompt.

`window.open(href, "_blank", "noopener")` returns null even when the tab opened. The lemonade gate then treated that as a blocked popup and also ran `location.assign`, so the PDF opened and the kit page left. Open with `"_blank"`, set `opener` to null when a window comes back, and assign only when `window.open` truly returns null.

`JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false.
