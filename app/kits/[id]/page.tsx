import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BakePrint } from "@/components/bake-print";
import { OpenSign } from "@/components/open-sign";
import { PrintArrowSigns } from "@/components/print-arrow-signs";
import { PrintBrief } from "@/components/print-brief";
import { PrintComeAgainStubs } from "@/components/print-come-again-stubs";
import { PrintCoolerLabels } from "@/components/print-cooler-labels";
import { PrintCupSleeveFlavorMarkers } from "@/components/print-cup-sleeve-flavor-markers";
import { PrintCupTally } from "@/components/print-cup-tally";
import { PrintHotCocoaMenu } from "@/components/print-hot-cocoa-menu";
import { PrintOpenSign } from "@/components/print-open-sign";
import { PrintPricesMenuCard } from "@/components/print-prices-menu-card";
import { PrintSoldOutSign } from "@/components/print-sold-out-sign";
import { PrintStandMap } from "@/components/print-stand-map";
import { PrintTipJarLabel } from "@/components/print-tip-jar-label";
import { SiteChrome } from "@/components/site-chrome";
import { TellMe } from "@/components/tell-me";
import { HOME_PRINT, JOB_TWO_PUBLIC, STAND_CASH } from "@/lib/brand";
import { hueOf } from "@/lib/hues";
import { kitIdForPublicSlug, publicKitSlugs } from "@/lib/kit-routes";
import { kitById } from "@/lib/kits";
import { lemonadeJsonLd, LEMONADE_SEARCH_DESCRIPTION, LEMONADE_SEARCH_TITLE } from "@/lib/lemonade-share";
import { publicPageMetadata } from "@/lib/page-share";

type Props = { params: Promise<{ id: string }> };

// Unknown slugs must 404 before the shell streams. notFound() alone was HTTP 200.
export const dynamicParams = false;

export function generateStaticParams() {
  return publicKitSlugs(JOB_TWO_PUBLIC).map((id) => ({ id }));
}

function kitFromSlug(id: string) {
  const kitId = kitIdForPublicSlug(id, JOB_TWO_PUBLIC);
  if (!kitId) return undefined;
  return kitById(kitId);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const kit = kitFromSlug(id);
  if (!kit) return { title: "That Saturday" };
  if (kit.id === "lemonade") {
    return publicPageMetadata({
      path: `/kits/${id}`,
      title: LEMONADE_SEARCH_TITLE,
      description: LEMONADE_SEARCH_DESCRIPTION,
      absolute: true,
    });
  }
  return publicPageMetadata({
    path: `/kits/${id}`,
    title: kit.name,
    description: kit.line,
  });
}

export default async function KitPage({ params }: Props) {
  const { id } = await params;
  const kit = kitFromSlug(id);
  if (!kit) notFound();

  const hue = hueOf(kit.id);

  return (
    <SiteChrome>
      <main id="main" className="bg-cream">
        {kit.id === "lemonade" ? (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: lemonadeJsonLd() }} />
        ) : null}
        <section className="px-4 py-10" style={{ background: hue.bg, color: hue.ink }}>
          <div className="mx-auto w-full max-w-3xl">
            <p className="text-sm font-extrabold uppercase opacity-80">{kit.listing}</p>
            <p className="mt-1 text-sm font-extrabold uppercase">
              {kit.id === "lemonade"
                ? `${kit.seasonLabel} · App Store — coming`
                : `${kit.seasonLabel} · Coming to the App Store`}
            </p>
            <h1 className="font-display mt-2 text-[clamp(2.4rem,8vw,4rem)] leading-[0.92]">
              {kit.name}
            </h1>
            <p className="mt-3 text-lg font-semibold">{kit.line}</p>
            <p className="mt-1 text-sm font-semibold">{kit.hours}</p>
          </div>
        </section>

        <div id="saturday-brief" className="mx-auto grid w-full max-w-3xl gap-4 px-4 py-8">
          <section className="rounded-[1.6rem] bg-card p-5 ring-1 ring-border">
            <h2 className="font-sans text-sm font-extrabold uppercase">This Saturday</h2>
            <p className="mt-2 text-lg leading-7">{kit.saturday}</p>
          </section>

          <section>
            <h2 className="mb-2 font-sans text-sm font-extrabold uppercase">From the house</h2>
            <ul className="grid gap-2">
              {kit.need.map((item) => (
                <li key={item} className="rounded-2xl bg-lemonade px-4 py-3 font-semibold text-ink">
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-3 md:grid-cols-2">
            <div className="rounded-[1.4rem] bg-sky p-4 text-ink">
              <h3 className="font-sans text-sm font-extrabold uppercase">The kid</h3>
              <p className="mt-1 font-semibold">{kit.kid}</p>
            </div>
            <div className="rounded-[1.4rem] bg-leaf p-4 text-ink">
              <h3 className="font-sans text-sm font-extrabold uppercase">The grown-up</h3>
              <p className="mt-1 font-semibold">{kit.parent}</p>
              {kit.id === "lemonade" ? (
                <p className="no-print mt-2 font-semibold">{STAND_CASH}</p>
              ) : null}
            </div>
            <div className="rounded-[1.4rem] bg-coral p-4 text-ink md:col-span-2">
              <h3 className="font-sans text-sm font-extrabold uppercase">You are done when</h3>
              <p className="mt-1 font-semibold">{kit.done}</p>
            </div>
          </section>
        </div>

        {kit.id === "lemonade" ? (
          <section className="no-print mx-auto w-full max-w-3xl px-4 pb-4" aria-labelledby="lemonade-print">
            <div className="rounded-[1.6rem] bg-card p-5 ring-1 ring-border">
              <h2 id="lemonade-print" className="text-sm font-extrabold uppercase">
                Print
              </h2>
              <p className="mt-2 text-lg font-semibold leading-7">{HOME_PRINT}</p>
              <div className="mt-5">
                <h3 className="font-sans text-sm font-extrabold uppercase">Open sign</h3>
                <p className="mt-1 font-semibold">The top half prints upside down. It reads when you stand it up.</p>
                <div className="open-sign-frame mt-3 overflow-hidden rounded-2xl ring-1 ring-ink/10">
                  <OpenSign />
                </div>
                <div className="mt-4">
                  <PrintOpenSign />
                </div>
              </div>
              <div className="mt-8">
                <h3 className="font-sans text-sm font-extrabold uppercase">Arrow signs</h3>
                <p className="mt-1 font-semibold">
                  Two letter sheets. One points left. One points right. Tape on the dashed line.
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Image
                    src="/print/arrow-signs-left.png"
                    alt="Lemonade this way. The arrow points left. Tape on the dashed line."
                    width={700}
                    height={906}
                    sizes="(min-width: 640px) 340px, 100vw"
                    className="h-auto w-full rounded-2xl ring-1 ring-ink/10"
                  />
                  <Image
                    src="/print/arrow-signs-right.png"
                    alt="Lemonade this way. The arrow points right. Tape on the dashed line."
                    width={700}
                    height={906}
                    sizes="(min-width: 640px) 340px, 100vw"
                    className="h-auto w-full rounded-2xl ring-1 ring-ink/10"
                  />
                </div>
                <div className="mt-4">
                  <PrintArrowSigns />
                </div>
              </div>
              <div className="mt-8">
                <h3 className="font-sans text-sm font-extrabold uppercase">Stand map</h3>
                <p className="mt-1 font-semibold">
                  One letter sheet. A star for the stand. Blanks for the landmarks. Tape on the dashed line.
                </p>
                <div className="mt-3 sm:max-w-sm">
                  <Image
                    src="/print/stand-map-letter.png"
                    alt="Saturday stand map. A star marks our stand. Blanks for near the big tree and by the stop sign."
                    width={700}
                    height={906}
                    sizes="(min-width: 640px) 384px, calc(100vw - 3.5rem)"
                    className="h-auto w-full rounded-2xl ring-1 ring-ink/10"
                  />
                </div>
                <div className="mt-4">
                  <PrintStandMap />
                </div>
              </div>
              <div className="mt-8">
                <h3 className="font-sans text-sm font-extrabold uppercase">Cup tally</h3>
                <p className="mt-1 font-semibold">
                  One letter sheet. Color one lemon for each cup. Write the total in the box.
                </p>
                <div className="mt-3 sm:max-w-sm">
                  <Image
                    src="/print/cup-tally-letter.png"
                    alt="Count your cups. Lemon outlines to color, one for each cup sold, and a box for the total."
                    width={700}
                    height={906}
                    sizes="(min-width: 640px) 384px, calc(100vw - 3.5rem)"
                    className="h-auto w-full rounded-2xl ring-1 ring-ink/10"
                  />
                </div>
                <div className="mt-4">
                  <PrintCupTally />
                </div>
              </div>
              <div className="mt-8">
                <h3 className="font-sans text-sm font-extrabold uppercase">Come-again stubs</h3>
                <p className="mt-1 font-semibold">
                  One letter sheet. Cut on the dashed lines. Hand one stub with each cup.
                </p>
                <div className="mt-3 sm:max-w-sm">
                  <Image
                    src="/print/come-again-stubs-letter.png"
                    alt="Come-again stubs. Thanks for stopping. A line for the next stand. Cut on the dashed line."
                    width={612}
                    height={792}
                    sizes="(min-width: 640px) 384px, calc(100vw - 3.5rem)"
                    className="h-auto w-full rounded-2xl ring-1 ring-ink/10"
                  />
                </div>
                <div className="mt-4">
                  <PrintComeAgainStubs />
                </div>
              </div>
              <div className="mt-8">
                <h3 className="font-sans text-sm font-extrabold uppercase">Cooler labels</h3>
                <p className="mt-1 font-semibold">
                  One letter sheet. Cut on the dashed lines. Tape one on the pitcher or cooler.
                </p>
                <div className="mt-3 sm:max-w-sm">
                  <Image
                    src="/print/cooler-labels-letter.png"
                    alt="Cooler labels. Still ice cold. Fresh squeezed this morning. Rascal checked. Cut on the dashed line."
                    width={1224}
                    height={1584}
                    sizes="(min-width: 640px) 384px, calc(100vw - 3.5rem)"
                    className="h-auto w-full rounded-2xl ring-1 ring-ink/10"
                  />
                </div>
                <div className="mt-4">
                  <PrintCoolerLabels />
                </div>
              </div>
              <div className="mt-8">
                <h3 className="font-sans text-sm font-extrabold uppercase">Menu card</h3>
                <p className="mt-1 font-semibold">
                  {"One letter sheet. Write today's prices, set the card on the table."}
                </p>
                <div className="mt-3 sm:max-w-sm">
                  <Image
                    src="/print/prices-menu-card-letter.png"
                    alt="Today's prices. Cup, big cup, and pitcher, with a blank for each price. Rascal says ask about refills."
                    width={1224}
                    height={1584}
                    sizes="(min-width: 640px) 384px, calc(100vw - 3.5rem)"
                    className="h-auto w-full rounded-2xl ring-1 ring-ink/10"
                  />
                </div>
                <div className="mt-4">
                  <PrintPricesMenuCard />
                </div>
              </div>
              <div className="mt-8">
                <h3 className="font-sans text-sm font-extrabold uppercase">Tip jar label</h3>
                <p className="mt-1 font-semibold">
                  One letter sheet, two labels. Tape one around a clean jar.
                </p>
                <div className="mt-3 sm:max-w-sm">
                  <Image
                    src="/print/tip-jar-label-letter.png"
                    alt="Tip jar labels. Tips. Thank you. Every coin goes in the jar. Rascal says say thanks out loud. Cut on the dashed line."
                    width={1224}
                    height={1584}
                    sizes="(min-width: 640px) 384px, calc(100vw - 3.5rem)"
                    className="h-auto w-full rounded-2xl ring-1 ring-ink/10"
                  />
                </div>
                <div className="mt-4">
                  <PrintTipJarLabel />
                </div>
              </div>
              <div className="mt-8">
                <h3 className="font-sans text-sm font-extrabold uppercase">Sold out sign</h3>
                <p className="mt-1 font-semibold">
                  One letter sheet. Tape it to the table or front door when the pitcher runs dry.
                </p>
                <div className="mt-3 sm:max-w-sm">
                  <Image
                    src="/print/sold-out-sign-letter.png"
                    alt="Sold out sign. Sold out. We squeezed the last drop today. Back next Saturday, with lines for the next day and time."
                    width={1224}
                    height={1584}
                    sizes="(min-width: 640px) 384px, calc(100vw - 3.5rem)"
                    className="h-auto w-full rounded-2xl ring-1 ring-ink/10"
                  />
                </div>
                <div className="mt-4">
                  <PrintSoldOutSign />
                </div>
              </div>
              <div className="mt-8">
                <h3 className="font-sans text-sm font-extrabold uppercase">Hot cocoa menu</h3>
                <p className="mt-1 font-semibold">
                  {"One letter sheet. Write today's prices. Tape it to the table when the weather turns cold."}
                </p>
                <div className="mt-3 sm:max-w-sm">
                  <Image
                    src="/print/hot-cocoa-menu-letter.png"
                    alt="Hot cocoa menu. Hot cocoa. Warm cups, driveway side. Lines for cocoa, a big cup, marshmallows, and whipped cream."
                    width={1224}
                    height={1584}
                    sizes="(min-width: 640px) 384px, calc(100vw - 3.5rem)"
                    className="h-auto w-full rounded-2xl ring-1 ring-ink/10"
                  />
                </div>
                <div className="mt-4">
                  <PrintHotCocoaMenu />
                </div>
              </div>
              <div className="mt-8">
                <h3 className="font-sans text-sm font-extrabold uppercase">Cup sleeve and flavor markers</h3>
                <p className="mt-1 font-semibold">
                  Saturday Dec 26. One letter sheet. Cut the sleeve and the flags. Write a flavor on each flag.
                </p>
                <div className="mt-3 sm:max-w-sm">
                  <Image
                    src="/print/cup-sleeve-flavor-markers-letter.png"
                    alt="Cup sleeve and flavor markers. A cut-out sleeve for a 12 oz cup, and six flags with a blank for each flavor."
                    width={1224}
                    height={1584}
                    sizes="(min-width: 640px) 384px, calc(100vw - 3.5rem)"
                    className="h-auto w-full rounded-2xl ring-1 ring-ink/10"
                  />
                </div>
                <div className="mt-4">
                  <PrintCupSleeveFlavorMarkers />
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <BakePrint kitId={kit.id} />

        <div className="no-print mx-auto grid w-full max-w-3xl gap-4 px-4 pb-12">
          <div className="flex flex-col gap-3 sm:flex-row">
            <PrintBrief />
            <Link
              href="/apps"
              className="tap inline-flex h-14 items-center justify-center rounded-2xl bg-card px-6 text-lg font-extrabold text-ink ring-1 ring-border"
            >
              The app
            </Link>
          </div>
          {kit.id === "lemonade" ? <TellMe ink /> : null}
        </div>
      </main>
    </SiteChrome>
  );
}
