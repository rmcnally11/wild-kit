import type { Metadata } from "next";

import { DownloadLink } from "@/app/pack/download-link";
import { assertPackPage } from "@/app/pack/guard";
import { SiteChrome } from "@/components/site-chrome";
import { HOME_PRINT, STAND_PACK_NAME, standPackServed } from "@/lib/brand";

export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  if (!standPackServed(process.env.VERCEL_ENV)) {
    return {
      title: "Wrong corner.",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: "Download the pack",
    description: `${STAND_PACK_NAME}. ${HOME_PRINT}`,
    robots: { index: false, follow: false },
  };
}

export default function PackThanksPage() {
  assertPackPage();

  return (
    <SiteChrome>
      <main id="main">
        <section className="bg-leaf text-ink">
          <div className="mx-auto w-full max-w-3xl px-4 py-10 md:py-14">
            <p className="text-sm font-extrabold tracking-wide uppercase">Grown-up first</p>
            <h1 className="font-display mt-2 text-[clamp(2.4rem,8vw,4rem)] leading-[0.92]">
              Download the pack
            </h1>
            <p className="mt-4 text-lg font-semibold">
              {HOME_PRINT} The download checks that the $4 payment went through.
            </p>
            <DownloadLink />
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
