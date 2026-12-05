---
version: alpha
name: Wild Kit
description: "Saturday job kits. A parent prints a Letter sheet at home. A kid opens a driveway stand."
colors:
  primary: "#f5c518"
  primary-foreground: "#1c1a19"
  secondary: "#ffe7a8"
  secondary-foreground: "#1c1a19"
  lemonade: "#f5c518"
  ink: "#1c1a19"
  cream: "#fff6e8"
  coral: "#ff7a59"
  raspberry: "#e85d75"
  leaf: "#3baf6a"
  sky: "#4eb3e8"
  background: "#fff6e8"
  foreground: "#1c1a19"
  card: "#fff6e8"
  card-foreground: "#1c1a19"
  popover: "#fff6e8"
  popover-foreground: "#1c1a19"
  muted: "#f3e6c9"
  muted-foreground: "#5b564f"
  accent: "#3baf6a"
  accent-foreground: "#fff6e8"
  destructive: "#ff7a59"
  border: "#ead7a2"
  input: "#ead7a2"
  ring: "#f5c518"
  white: "#ffffff"
  app-card: "#FFFAF0"
typography:
  display-kit:
    fontFamily: Fredoka
    fontSize: 2.4rem
    fontWeight: 700
    lineHeight: 0.92
  display-home:
    fontFamily: Fredoka
    fontSize: 2rem
    fontWeight: 700
    lineHeight: 0.95
  wordmark:
    fontFamily: Fredoka
    fontSize: 1.25rem
    lineHeight: 1
  body:
    fontFamily: Nunito
    fontSize: 1.125rem
    fontWeight: 600
    lineHeight: 1.75rem
  button:
    fontFamily: Nunito
    fontSize: 1.125rem
    fontWeight: 800
  action:
    fontFamily: Nunito
    fontSize: 1rem
    fontWeight: 800
  label:
    fontFamily: Nunito
    fontSize: 0.875rem
    fontWeight: 800
  nav:
    fontFamily: Nunito
    fontSize: 0.875rem
    fontWeight: 800
  footer:
    fontFamily: Nunito
    fontSize: 0.875rem
    fontWeight: 600
  ui-button:
    fontFamily: Nunito
    fontSize: 0.875rem
    fontWeight: 500
  print:
    fontFamily: Liberation Sans
rounded:
  sm: 0.8rem
  md: 1.1rem
  lg: 1.4rem
  xl: 1.8rem
  2xl: 2.2rem
  card: 1.6rem
  fold: 999px
spacing:
  page: 1rem
  stack: 1rem
  card: 1.25rem
  inline: 1.5rem
  header: 3.5rem
  control: 3.5rem
  control-sm: 3rem
  column: 72rem
  brief: 48rem
motion:
  tap:
    duration: 80ms
    delay: 0ms
    timingFunction: ease
  sheet:
    duration: 200ms
    delay: 0ms
    timingFunction: ease-in-out
components:
  print-sheet-button:
    backgroundColor: "{colors.lemonade}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    height: "{spacing.control}"
    padding: "{spacing.inline}"
    typography: "{typography.button}"
  print-brief-button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
    rounded: "{rounded.2xl}"
    height: "{spacing.control}"
    padding: "{spacing.inline}"
    typography: "{typography.button}"
  home-link:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
    rounded: "{rounded.2xl}"
    height: "{spacing.control-sm}"
    padding: "{spacing.inline}"
    typography: "{typography.action}"
  home-link-quiet:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    height: "{spacing.control-sm}"
    padding: "{spacing.inline}"
    typography: "{typography.action}"
  app-link:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    height: "{spacing.control}"
    padding: "{spacing.inline}"
    typography: "{typography.button}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    typography: "{typography.ui-button}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  role-card:
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.page}"
  header:
    backgroundColor: "{colors.background}"
    height: "{spacing.header}"
    typography: "{typography.wordmark}"
  header-overlay:
    backgroundColor: "{colors.lemonade}"
    height: "{spacing.header}"
    typography: "{typography.wordmark}"
  nav-link:
    textColor: "{colors.ink}"
    typography: "{typography.nav}"
  footer:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.footer}"
  stand-tab:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    typography: "{typography.nav}"
  stand-tab-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.2xl}"
    typography: "{typography.nav}"
---

# Wild Kit

## Overview

Wild Kit Co. is a Texas family studio. The public site is one Saturday job: Lemonade Stand by Wild Kit. A parent prints a Letter 8.5 × 11 sheet on the printer at home. A kid invents the name and the prices, tapes the paper to the table, and opens a real stand on the driveway. Letter at home is the default path. Poster board is extra, and only if the yard needs a bigger sign.

The locked lines live in @lib/brand.ts and are imported, not retyped:

- Face: Wild kids. Hands-on parents.
- Master: Kids invent it. Parents make it real. Saturday happens.
- Studio, used softly: Weekend projects for wild little kits.

Print, bake, and hose are job verbs. They stay on the lemonade job. They do not go back into the face line, the master line, the hero, the footer, or the site metadata.

Rascal is the tiny foreman: crooked mask, too-awake eyes, grey / black / cream fur. The job color is the scarf or the field behind him, never the fur. The drawing is @lib/rascal.tsx. The lines he says are @lib/rascal-hints.ts.

The parent holds the account and runs the printer. First name only. No kid inbox. After the stand has opened, one grown-up driveway photo: the stand, the table, the sign. No kid face. Bake Sale stays in the drawer until that photo exists. `JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false.

## Colors

The website palette is the `:root` block in @app/globals.css. `@theme inline` in that file points Tailwind at those variables (`bg-primary`, `bg-lemonade`, `text-ink`, and the rest). There is no second palette for a dark theme. `@custom-variant dark` is declared, and a few files under @components/ui use `dark:` classes, but no `.dark` colors are set.

Four hues, confirmed against the code. The CSS writes them in lowercase. @lib/hues.ts writes the same colors in uppercase, and every hue's `ink` is `#1C1A19`.

- **Primary, also lemonade (`#f5c518`).** `#F5C518` is `HUES.lemonade.bg` in @lib/hues.ts and `COLORS.lemonade` in @apps/lemonade/src/brand.ts. On the site it is `--primary`, `--lemonade`, and `--ring`. It is the hero field, the print-button fill, and the theme color in @app/layout.tsx (`HUES.lemonade.bg`).
- **Ink (`#1c1a19`).** `#1C1A19` is `HUES` ink and `COLORS.ink`. On the site it is `--ink`, `--foreground`, `--primary-foreground`, and the other `*-foreground` tokens except `--accent-foreground`. It is the type color.
- **Cream (`#fff6e8`).** `#FFF6E8` is `COLORS.cream` in @apps/lemonade/src/brand.ts and `PAPER` in @app/manifest.ts. On the site it is `--cream`, `--background`, `--card`, and `--popover`. It is the page.
- **Coral (`#ff7a59`).** `#FF7A59` is `HUES.coral.bg` and `COLORS.coral`. On the site it is `--coral` and `--destructive`.

The other job fields, same files:

- **Raspberry (`#e85d75`).** `#E85D75` in @lib/hues.ts. `--raspberry`.
- **Leaf (`#3baf6a`).** `#3BAF6A` in @lib/hues.ts. `--leaf` and `--accent`.
- **Sky (`#4eb3e8`).** `#4EB3E8` in @lib/hues.ts. `--sky`.

Supporting pairs from the same `:root` block:

- **Secondary (`#ffe7a8`)** with ink type. Also written `#FFE7A8` in @app/app/page.tsx. Quiet buttons and the stand tabs sit on it.
- **Muted (`#f3e6c9`)** is a wash. **Muted foreground (`#5b564f`)** is quiet type. The same gray is `#5B564F` in @apps/lemonade/src/brand.ts.
- **Border and input (`#ead7a2`).** `#EAD7A2` in the native `COLORS.border`.
- **White (`#ffffff`).** Named `white` in the print rules in @app/globals.css, and `#ffffff` in @lib/download.ts. The nav hover is `white` at 40% opacity in @components/site-chrome.tsx.
- **App card (`#FFFAF0`).** `COLORS.card` in @apps/lemonade/src/brand.ts, and the poster fill in @components/crooked-poster.tsx. The website `--card` stays cream. Do not swap them.

Text on coral is ink. White on `#FF7A59` is 2.57:1. Ink `#1C1A19` on that coral is 6.75:1. @scripts/build-sold-out-sign.py draws the sold-out headline and the line under it in ink for this reason. Cream on that coral is 2.40:1 and is a field, not type.

The same rule covers the other fields. Cream on leaf is 2.60:1, on raspberry 3.13:1, on sky 2.19:1, on lemonade 1.52:1. Ink on those fields is 6.21:1, 5.16:1, 7.38:1, and 10.64:1. `--accent-foreground` is cream. Do not use it, or white, for type on leaf, raspberry, sky, lemonade, or coral. Shipped fields already use ink: `HUES.*.ink` in @lib/hues.ts, `STEPS` and `NEXT_BEATS` in @lib/brand.ts, and `text-ink` on the kit role cards in @app/kits/[id]/page.tsx.

Small leaf type on cream is the same 2.60:1 pair. `text-accent` on the stand screens (@components/stand-shell.tsx, @components/family-chrome.tsx, @app/setup/page.tsx) is that pair. New type on cream is ink or `{colors.muted-foreground}` (6.78:1 on cream). Ink on cream is 16.18:1.

Focus is a 2px ink outline, offset 3px, in @app/globals.css.

Poster fills in @lib/types.ts and the fur fills in @lib/rascal.tsx are drawing colors. They are not theme tokens. Supplied letter sheets keep the banners they were printed with. Do not add those banners to this palette.
