import type { Metadata } from "next";

import { assertPackPage, testSessionId } from "@/app/pack/guard";
import { SiteChrome } from "@/components/site-chrome";
import { HOME_PRINT, STAND_PACK_NAME } from "@/lib/brand";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Download the pack",
  description: `${STAND_PACK_NAME}. ${HOME_PRINT}`,
  robots: { index: false, follow: false },
};

export default async function PackThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  assertPackPage();
  const { session_id: sessionId } = await searchParams;
  const paid = testSessionId(sessionId ?? null);

  return (
    <SiteChrome>
      <main>
        <section className="bg-leaf text-ink">
          <div className="mx-auto w-full max-w-3xl px-4 py-10 md:py-14">
            <p className="text-sm font-extrabold tracking-wide uppercase">Grown-up first</p>
            <h1 className="font-display mt-2 text-[clamp(2.4rem,8vw,4rem)] leading-[0.92]">
              Download the pack
            </h1>
            <p className="mt-4 text-lg font-semibold">
              {HOME_PRINT} The download checks that the $4 payment went through.
            </p>
            {paid ? (
              <a
                href={`/api/pack/download?session_id=${encodeURIComponent(paid)}`}
                className="tap mt-8 inline-flex h-12 items-center justify-center rounded-2xl bg-ink px-6 font-extrabold text-cream"
              >
                Download the PDF
              </a>
            ) : (
              <p className="mt-6 font-semibold">That link is missing a test payment.</p>
            )}
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
