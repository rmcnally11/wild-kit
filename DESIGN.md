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

Wild Kit Co. ships one Saturday job on the public site: Lemonade Stand by Wild Kit. A parent prints a Letter 8½ × 11 sheet on the printer at home. A kid invents the name and the prices, tapes the paper to the table, and opens a real stand on the driveway. Letter at home is the default path. Poster board is extra if you want the yard.

The locked lines live in @lib/brand.ts and are imported, not retyped:

- Face: Wild kids. Hands-on parents.
- Master: Kids invent it. Parents make it real. Saturday happens.
- Studio, used softly: Weekend projects for wild little kits.

Print, bake, and hose are job verbs. They do not go back into the face line, the master line, the hero, the footer, or the site metadata.

Rascal is the tiny foreman: crooked mask, too-awake eyes, grey / black / cream fur. The job color is the scarf or the field behind him, never the fur. The drawing is @lib/rascal.tsx. The lines he says are @lib/rascal-hints.ts.

The parent holds the account and runs the printer. First name only. No kid inbox. After the stand has opened, one grown-up driveway photo: the stand, the table, the sign. No kid face. Bake Sale stays in the drawer until that photo exists. `JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` stay false.

## Colors

The website palette is the `:root` block in @app/globals.css. `@theme inline` in that file points Tailwind at those variables (`bg-primary`, `bg-lemonade`, `text-ink`, and the rest). There is no second palette for a dark theme. `@custom-variant dark` is declared, and a few files under @components/ui use `dark:` classes, but no `.dark` colors are set.

Four hues, confirmed against the code. The CSS writes them in lowercase. @lib/hues.ts writes the same colors in uppercase, and every hue's `ink` is `#1C1A19`.

- **Primary, also lemonade (`#f5c518`).** `#F5C518` is `HUES.lemonade.bg` in @lib/hues.ts and `COLORS.lemonade` in @apps/lemonade/src/brand.ts. On the site it is `--primary`, `--lemonade`, and `--ring`. It is the hero field, the print-button fill, and the theme color in @app/layout.tsx (`HUES.lemonade.bg`).
- **Ink (`#1c1a19`).** `#1C1A19` is `HUES` ink and `COLORS.ink`. On the site it is `--ink`, `--foreground`, `--primary-foreground`, `--secondary-foreground`, `--card-foreground`, and `--popover-foreground`. It is the type color. `--muted-foreground` and `--accent-foreground` are not ink.
- **Cream (`#fff6e8`).** `#FFF6E8` is `COLORS.cream` in @apps/lemonade/src/brand.ts and `PAPER` in @app/manifest.ts. On the site it is `--cream`, `--background`, `--card`, and `--popover`. It is the page.
- **Coral (`#ff7a59`).** `#FF7A59` is `HUES.coral.bg` and `COLORS.coral`. On the site it is `--coral` and `--destructive`.

The other job fields, same files:

- **Raspberry (`#e85d75`).** `#E85D75` in @lib/hues.ts. `--raspberry`.
- **Leaf (`#3baf6a`).** `#3BAF6A` in @lib/hues.ts. `--leaf` and `--accent`.
- **Sky (`#4eb3e8`).** `#4EB3E8` in @lib/hues.ts. `--sky`.

Supporting pairs from the same `:root` block:

- **Secondary (`#ffe7a8`)** with ink type. Also written `#FFE7A8` in @app/app/page.tsx. Idle stand tabs and the Parent Desk pill sit on it.
- **Muted (`#f3e6c9`)** is a wash. **Muted foreground (`#5b564f`)** is quiet type. The same gray is `#5B564F` in @apps/lemonade/src/brand.ts.
- **Border and input (`#ead7a2`).** `#EAD7A2` in the native `COLORS.border`.
- **White (`#ffffff`).** Named `white` in the print rules in @app/globals.css, and `#ffffff` in @lib/download.ts. The nav hover is `white` at 40% opacity in @components/site-chrome.tsx.
- **App card (`#FFFAF0`).** `COLORS.card` in @apps/lemonade/src/brand.ts, and the poster fill in @components/crooked-poster.tsx. The website `--card` stays cream (`#fff6e8`). @brand/BRAND_NOTES.md lists Card as this panel hex. Do not swap them.

Text on coral is ink. White on `#FF7A59` is 2.57:1. Ink `#1C1A19` on that coral is 6.75:1. @scripts/build-sold-out-sign.py draws the sold-out headline and the line under it in ink for this reason. Cream on that coral is 2.40:1 and is a field, not type.

The same rule covers the other fields. Cream on leaf is 2.60:1, on raspberry 3.13:1, on sky 2.19:1, on lemonade 1.52:1. Ink on those fields is 6.21:1, 5.16:1, 7.38:1, and 10.64:1. `--accent-foreground` is cream. Do not use it, or white, for type on leaf, raspberry, sky, lemonade, or coral. Shipped fields already use ink: `HUES.*.ink` in @lib/hues.ts, `STEPS` and `NEXT_BEATS` in @lib/brand.ts, and `text-ink` on the kit role cards in @app/kits/[id]/page.tsx.

Small leaf type on cream is the same 2.60:1 pair. `text-accent` on the stand screens (@components/stand-shell.tsx, @components/family-chrome.tsx, @app/setup/page.tsx) is that pair. New type on cream is ink or `{colors.muted-foreground}` (6.78:1 on cream). Ink on cream is 16.18:1.

@brand/BRAND_NOTES.md still lists Raspberry and Leaf as sitting on cream. The fields above use ink. The native job header is a third case: "Wild Kit" there is raspberry type on cream, 12px, in @apps/lemonade/src/components/job-chrome.tsx. The website eyebrows in the files above are leaf (`text-accent`).

Focus is a 2px ink outline, offset 3px, in @app/globals.css.

Poster fills in @lib/types.ts and the fur fills in @lib/rascal.tsx are drawing colors. They are not theme tokens. Supplied letter sheets keep the banners they were printed with. Do not add those banners to this palette.

## Typography

Fredoka is the display face. Nunito is the body face. Both are loaded in @app/layout.tsx with `next/font/google`, Latin only.

- Fredoka weights in that file: 500, 600, 700. The CSS variables are `--font-fredoka`, and `@theme` maps `--font-display` and `--font-heading` to it. `h1`, `h2`, `h3`, and `.font-display` use it (@app/globals.css). A kit `h3` that adds `font-sans` switches that heading back to Nunito.
- Nunito weights in that file: 500, 600, 800. `--font-nunito` is `--font-sans` on `html`. 600 is the long sentence. 800 is the button, the nav, and the small label.

The native job loads a narrower Fredoka set. @apps/lemonade/src/app/_layout.tsx loads Fredoka 600 and 700, and Nunito 500, 600, and 800. Titles there set `Fredoka_700Bold`.

The sizes below are the classes on the page. Kit and home titles grow with `clamp`. The token is the floor of that clamp. The ceiling is written here, not as a second invented size.

- **Kit title.** `font-display`, `text-[clamp(2.4rem,8vw,4rem)]`, `leading-[0.92]`, on @app/kits/[id]/page.tsx. `{typography.display-kit}` is the 2.4rem floor. The ceiling is 4rem. Weight is the heading default, 700, which Fredoka loads.
- **Home title.** `text-[clamp(2rem,6vw,3.35rem)]`, `leading-[0.95]`, on @app/page.tsx. `{typography.display-home}` is the 2rem floor. The ceiling is 3.35rem.
- **Wordmark.** `font-display text-xl leading-none` in the header. `{typography.wordmark}` is 1.25rem, line height 1. No weight class is set.
- **Body.** Nunito 1.125rem (`text-lg`) at 600. The long Saturday line sets `leading-7` (1.75rem). `{typography.body}`.
- **Print button.** Nunito 1.125rem at 800. `{typography.button}`.
- **Home link.** Nunito 1rem at 800. The home links do not set `text-lg`. `{typography.action}`.
- **Label.** Nunito 0.875rem (`text-sm`) at 800, often uppercase. `{typography.label}`.
- **Nav.** Nunito 0.875rem at 800. `{typography.nav}`.
- **Footer.** Nunito 0.875rem at 600. `{typography.footer}`.
- **UI-kit button.** Nunito 0.875rem at 500 (`text-sm font-medium`) in @components/ui/button.tsx. `{typography.ui-button}`.

The open sign in @app/globals.css is Fredoka, weight 700, size `9.8cqw`, line height 0.9, letter spacing `-0.03em`. `cqw` is not a rem size, so it stays on that class.

Letter sheets drawn by @scripts/build-sold-out-sign.py, @scripts/build-tip-jar-label.py, and @scripts/bake-print.py use Liberation Sans (regular and bold) from the machine font directory. `{typography.print}` names that face. It is not a `next/font` on the website. The sold-out script sets Liberation before any drawing so the page does not keep a Helvetica entry.

`--font-mono` is set in `@theme` to `ui-monospace, SFMono-Regular, Menlo, monospace`. No screen uses it. It is not a brand face. @brand/BRAND_NOTES.md still names Geist Mono for code. Geist is not loaded.

## Layout

The public page is a centered column with `{spacing.page}` (1rem, the `px-4` on the header, the home, and the kit) on both sides.

- **Site column.** `max-w-6xl` is 72rem. `{spacing.column}`. The header, the home, and the footer use it (@components/site-chrome.tsx, @app/page.tsx).
- **Kit column.** `max-w-3xl` is 48rem. `{spacing.brief}`. The kit brief and the print block use it (@app/kits/[id]/page.tsx).
- **Stack.** Sections on the kit brief are `gap-4` (1rem). `{spacing.stack}`.
- **Card padding.** `p-5` is 1.25rem. `{spacing.card}`.
- **Header.** `h-14` is 3.5rem, full width, `z-30`. `{spacing.header}`. Sticky, with a bottom border, on inner pages. On the home page the header is absolute and sits on the lemonade field (`overlay` on @components/site-chrome.tsx).
- **Controls.** Print buttons are `h-14` (3.5rem, `{spacing.control}`) and `px-6` (1.5rem, `{spacing.inline}`). Home links are `h-12` (3rem, `{spacing.control-sm}`) with the same horizontal padding.

The printed sheet is Letter. The open-sign print rule in @app/globals.css sets the page to `8.5in` by `11in`. @scripts/build-sold-out-sign.py uses a MediaBox of 612 by 792 points, a 50 point margin, and one page. That home Letter sheet is the default. Poster board is the optional yard size, named in @lib/brand.ts as `POSTER_BOARD_OPTIONAL`.

The stand screens (@components/stand-shell.tsx, @components/family-chrome.tsx) use a narrower column, `max-w-lg`, with the same 1rem page padding. The stand nav is fixed to the bottom and adds bottom padding so the last line clears it.

## Elevation & Depth

Depth is a ring and a change of field, not a stack of shadows.

A card on the public pages is the same cream as the page, pulled off it by `ring-1 ring-border` (1px, `{colors.border}`). The kit brief, the print block, and the driveway block use that ring. @components/ui/card.tsx uses `ring-1 ring-foreground/10` instead.

Color does the rest of the work. The home hero is a lemonade field. The three steps under it are raspberry, leaf, and sky bands with ink type (`STEPS` in @lib/brand.ts). The kit hero is the kit hue. Role cards are sky, leaf, and coral fields. The "back soon" half of the open sign is an ink field with cream type (@app/globals.css, `.open-sign-soon`). Cream on ink is 16.18:1.

`shadow-sm` appears on the stand tiles in @components/job-till.tsx and @app/stand/page.tsx, beside the same ring. The crooked poster in @components/crooked-poster.tsx has one hard offset, `drop-shadow-[8px_14px_0_rgba(28,26,25,0.12)]`. That is ink at 12% opacity, 8px across and 14px down, with no blur. Do not add a soft glow, a second shadow, or a halo behind Rascal.

The sticky header is `bg-background/90` with `backdrop-blur` and `border-b border-border/80`. The home overlay header is `bg-lemonade/90` and has no border. Print CSS strips shadows, radii, and borders off the sheet.

## Shapes

Corner radii are overridden in `@theme` in @app/globals.css. `rounded-2xl` is 2.2rem here, not the library default.

- `{rounded.sm}` 0.8rem, `{rounded.md}` 1.1rem, `{rounded.lg}` 1.4rem, `{rounded.xl}` 1.8rem, `{rounded.2xl}` 2.2rem.
- `--radius` is 1.4rem, the same as `{rounded.lg}`. The button in @components/ui/button.tsx uses `rounded-lg`.
- Public cards that set `rounded-[1.6rem]` use `{rounded.card}`. Role cards that set `rounded-[1.4rem]` use `{rounded.lg}`.
- The open-sign fold pill in @app/globals.css is `{rounded.fold}` (999px). Nav links, the Parent Desk pill, and the fold label also use `rounded-full`.

Print buttons, home links, and stand tabs use `{rounded.2xl}`. The sheet itself prints with `border-radius: 0`.

## Motion & Micro-interaction

The press is the `.tap` class in @app/globals.css. It transitions `transform` for 80ms with `ease`, and the active state scales to 0.97. No delay is set. `{motion.tap}` is that timing. Print buttons, home links, and stand tabs wear the class.

@components/ui/sheet.tsx moves the sheet for 200ms with `ease-in-out`. `{motion.sheet}` is that timing. The dialog overlay in @components/ui/dialog.tsx sets `duration-100` and does not name an easing, so it has no token.

Nothing loops. The press uses `transform` only. The stylesheet does not mention `prefers-reduced-motion`.

## Voice & Content Strategy

Plain, warm words. A sentence should sound like a parent at the kitchen table, or like Rascal counting the cups. Short. Concrete. The thing in the sentence is a stand, a poster, a pitcher, a driveway, a Saturday.

Locked lines stay locked. Import them from @lib/brand.ts. Do not write a fourth slogan. Do not put "print" back into the face line or the master line.

- **Tone.** Warm and plain. Say the object and the next move. Skip hype, and skip a lecture. The words the house already uses are in `SAY` in @lib/brand.ts: stand, poster, menu, price, driveway, Saturday, job, kit, pack list, print, open, tape, grown-up, first name, make it real, hands-on.
- **Capitalization.** Buttons are sentence case. The kit title and the master line are sentence case, as written. Small section labels on the kit brief (`This Saturday`, `From the house`, `The kid`) are uppercase, 0.875rem, weight 800. Nav items name the place: This Saturday, Parents, About, Privacy, The app.
- **Terminology.** The parent owns the account. The kid invents the stand. The grown-up runs the printer. "Make it real" is the company verb. "Print" is a lemonade-job verb. One job is public. The pattern for a job name is `[Job] by Wild Kit`.
- **Banned words.** Never use these words, except inside this list: users, platform, empower, experience, STEM, curriculum, for kids. Also leave out "for children" in a name, a subtitle, or a keyword. The store line is Lifestyle, 4+.
- **Button labels.** A button is a verb plus an object. `Print the sold out sign`. The nine print labels on the lemonade kit follow that shape, and so does `Print this Saturday`. `Tell me when it's on the store.` is the waitlist line (`TELL_ME` in @lib/brand.ts). Nav items name a place instead. The error page button says `Try again`.
- **What we are not.** `THIS` and `NOT_THIS` in @lib/brand.ts. A Saturday job you finish. Not a chore chart, not a lemonade game, not a payments app, not babysitter TV. No ads. No Venmo. No kid payments (`MONEY` in the same file).
- **Empty, loading, and missed turns.** Loading (@app/loading.tsx) says `Mixing the pitcher…`. A missing page (@app/not-found.tsx) says `Wrong corner.` and `That Saturday is not on the shelf.`, then `Back to Wild Kit`. A failed page (@app/error.tsx) says `The pitcher tipped.` and `Try again. Your sales are still on this phone.`
- **People, faces, facts.** No kid face, no kid name, and no street address in any asset. The driveway photo is the stand, the table, and the sign, taken by a grown-up. First name only, on the parent-owned account, and that name stays off the public site. Do not invent a fact, a photo, a testimonial, or a statistic.
- **Numbers.** Money goes through `money` in @lib/money.ts: US dollars, no cents on a whole dollar, two cents when there is a fraction. The home sheet is written `Letter 8½ × 11` in `HOME_PRINT`. Saturday is the day. The sold-out sheet leaves a blank for the next day and time. Do not fill that blank.

## Components

Component colors, radii, and type point at the tokens above. Paths resolve from the repo root.

### Print buttons on /kits/lemonade

The block is the `Print` card on @app/kits/[id]/page.tsx, the section labelled `lemonade-print`. It renders only when the kit id is `lemonade`. Inside it, the buttons are in this order. Do not reorder them.

1. `Print the open sign` — @components/print-open-sign.tsx. A button. It prints `#open-sign` through `window.print()`.
2. `Print the arrow signs` — @components/print-arrow-signs.tsx. A link to the letter PDF.
3. `Print the stand map` — @components/print-stand-map.tsx.
4. `Print the cup tally` — @components/print-cup-tally.tsx.
5. `Print the come-again stubs` — @components/print-come-again-stubs.tsx.
6. `Print the cooler labels` — @components/print-cooler-labels.tsx.
7. `Print the menu card` — @components/print-prices-menu-card.tsx.
8. `Print the tip jar label` — @components/print-tip-jar-label.tsx.
9. `Print the sold out sign` — @components/print-sold-out-sign.tsx.

Items 2 through 9 are anchors with `target="_blank"`. Items 1 through 9 share one class: `tap no-print inline-flex h-14 items-center justify-center rounded-2xl bg-lemonade px-6 text-lg font-extrabold text-ink`. That is `{components.print-sheet-button}`.

Under the card, still on that page: `Print this Saturday` (@components/print-brief.tsx, `{components.print-brief-button}`, ink fill and cream type, also a print button) and `The app` (a link to `/apps`, `{components.app-link}`, card fill, ink type, `ring-1 ring-border`).

Each block puts a short uppercase label, one sentence, the preview, then the button. The heading `#lemonade-print` is the word Print. The sheets sit in `section[aria-labelledby="lemonade-print"]`.

@components/bake-print.tsx and @components/print-bake-sheet.tsx are the bake-sale sheets. `visibleBakeSheets` returns nothing while `JOB_TWO_PUBLIC` is false, so the section renders nothing. The bake button, if it ever showed, would be raspberry with ink type. It stays off the public page.

### Nav

Public nav and footer are @components/site-chrome.tsx.

The header is 3.5rem, `max-w-6xl`, `px-4`. Mark: `RascalBadge` at 36px from @lib/rascal.tsx, then the wordmark `Wild Kit` linking home. `{components.header}` is the sticky bar (`bg-background/90`, bottom border, blur). `{components.header-overlay}` is the home bar (`absolute`, `bg-lemonade/90`, no border).

Links, in order: This Saturday (`/kits/lemonade`), Bake Sale, Parents (`/parents`). `{components.nav-link}` is `text-sm font-extrabold`, `rounded-full`, `px-3 py-2`, hover `bg-white/40`. Bake Sale is @components/bake-sale-link.tsx. `bakeSaleHref` in @lib/discovery.ts returns null while `JOB_TWO_PUBLIC` is false, and the link renders nothing.

Home hero links on @app/page.tsx, in a row: This Saturday (`{components.home-link}`, ink fill, cream type), Bake Sale (the same hidden link), and `Tell me when it's on the store.` (`{components.home-link-quiet}`, cream fill, ink type).

The stand, after setup, uses a different bar. @components/stand-shell.tsx pins five tabs to the bottom: Sell, Menu, Mix, Look, Tell. Idle is `{components.stand-tab}` (secondary fill). The current tab is `{components.stand-tab-active}` (primary fill, ink type). Parent Desk is a secondary pill to `/stand/parent`. @components/family-chrome.tsx is the other in-app header, `max-w-lg`, Rascal icon, and the same Parent Desk pill.

### Footer

Same file, @components/site-chrome.tsx. `{components.footer}`: top border, cream ground, muted type, `text-sm font-semibold`, `max-w-6xl`, `px-4 py-6`. The first line is ink: `Wild Kit Co. · getwildkit.com ·` and `STUDIO` from @lib/brand.ts.

Links, underlined, in order: This Saturday, Bake Sale (hidden, same helper), The app (`/apps`), Parents, About, Privacy. `HANDLE` from @lib/brand.ts is text in a `span`. It is not a link.

### Cards

The public card is a section, not the primitive in @components/ui/card.tsx: `rounded-[1.6rem] bg-card p-5 ring-1 ring-border`. `{components.card}`. Used for the kit brief, the print block, and the blocks in @components/driveway-photo.tsx.

Role cards on the kit page are `{components.role-card}`: `rounded-[1.4rem]`, `p-4`, ink type. The kid card is sky. The grown-up card is leaf. The done card is coral and spans the row. From the house, each supply is a lemonade row with ink type and `rounded-2xl`.

@components/ui/card.tsx is the primitive in the kit: `rounded-xl` (which is `{rounded.xl}`, 1.8rem, because the theme overrides it), `bg-card`, `ring-foreground/10`, padding from `--card-spacing`. The public kit page does not render that primitive. Do not nest a card inside a card.

@components/ui/button.tsx `{components.button-primary}` is the small default: primary fill, ink type, `rounded-lg`, `h-8`, `text-sm font-medium`. The error page overrides the height and the radius. The public print buttons are not this component.

## Do's and Don'ts

- Do read DESIGN.md before changing UI.
- Do import face, master, studio, and the print lines from @lib/brand.ts. Do not hardcode a second master line.
- Do keep Letter 8½ × 11 at home as the first path. Poster board stays optional.
- Do set type on coral, leaf, raspberry, sky, and lemonade to `{colors.ink}`. White on coral is 2.57:1. Ink on coral is 6.75:1.
- Do keep the nine lemonade print buttons in the order listed under Components.
- Do name a button with a verb and an object, the way `Print the sold out sign` does.
- Do keep Rascal grey, black, and cream, with the crooked mask. The job color is the scarf or the field. Drawing stays in @lib/rascal.tsx.
- Do leave the driveway photo as a grown-up shot of the stand. No kid face, no kid name, no address.
- Don't add a font or a color without updating the tokens in this file. Fredoka and Nunito are the website faces. Liberation Sans is the scripted sheet face.
- Don't use gradient text, neon, icon-tile grids, nested cards, or glow halos.
- Don't put an eyebrow kicker above a heading.
- Don't link to `/kits/bake-sale` or `/pack`. Those surfaces stay hidden while `JOB_TWO_PUBLIC` and `STAND_PACK_PUBLIC` are false. No public Bake Sale until a driveway photo exists.
- Don't put print, bake, or hose into the face line, the master line, the hero, the footer, or the site metadata.
- Don't name another company on a public page.
- Don't invent a fact, a photo, a testimonial, or a statistic. Don't draw a kid's face.
