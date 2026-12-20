import type { Metadata } from "next";

import { assertPackPage, packCheckoutReady } from "@/app/pack/guard";
import { CheckoutButton } from "@/app/pack/checkout-button";
import { SiteChrome } from "@/components/site-chrome";
import {
  FACE_LINE,
  FIRST_APP,
  HOME_PRINT,
  MASTER,
  MONEY,
  STAND_PACK_NAME,
  standPackServed,
} from "@/lib/brand";
import { Rascal } from "@/lib/rascal";

export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  if (!standPackServed(process.env.VERCEL_ENV)) {
    return {
      title: "Wrong corner.",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: STAND_PACK_NAME,
    description: `${HOME_PRINT} $4 USD. One time.`,
    robots: { index: false, follow: false },
  };
}

const SHEETS = [
  "Arrow signs",
  "Stand map",
  "Cup tally",
  "Menu card",
  "Cooler labels",
  "Come-again stubs",
  "Open / back soon",
];

export default function PackPage() {
  assertPackPage();

  return (
    <SiteChrome>
      <main id="main">
        <section className="bg-lemonade text-ink">
          <div className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-10 md:grid-cols-[1fr_auto] md:items-end md:py-14">
            <div>
              <p className="text-sm font-extrabold tracking-wide uppercase">Grown-up first</p>
              <h1 className="font-display mt-2 text-[clamp(2.4rem,8vw,4rem)] leading-[0.92]">
                {STAND_PACK_NAME}
              </h1>
              <p className="mt-4 text-lg font-semibold">{FACE_LINE}</p>
              <p className="mt-2 text-lg font-semibold">{MASTER}</p>
            </div>
            <Rascal pose="wave" size={96} line="" />
          </div>
        </section>
        <div className="mx-auto grid w-full max-w-3xl gap-4 px-4 py-8">
          <section className="rounded-[1.6rem] bg-card p-6 text-ink ring-1 ring-border">
            <h2 className="font-display text-3xl leading-none">What&apos;s in the pack</h2>
            <p className="mt-3 font-semibold leading-7">
              One PDF for {FIRST_APP}. Arrow signs, a stand map, a cup tally, the menu card,
              cooler labels, and come-again stubs. Then the open / back soon tent. {HOME_PRINT}
            </p>
            <ul className="mt-4 grid gap-2 font-semibold">
              {SHEETS.map((sheet) => (
                <li key={sheet}>{sheet}</li>
              ))}
            </ul>
          </section>
          <section className="rounded-[1.6rem] bg-ink p-6 text-cream">
            <h2 className="font-display text-3xl leading-none">$4 USD. One time.</h2>
            <p className="mt-3 font-semibold leading-7">
              You pay. Then you download the PDF and print it at home. {MONEY.noVenmo}
            </p>
            <div className="mt-6">
              <CheckoutButton configured={packCheckoutReady()} />
            </div>
          </section>
        </div>
      </main>
    </SiteChrome>
  );
}
