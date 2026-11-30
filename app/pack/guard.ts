import { notFound } from "next/navigation";
import { NextResponse } from "next/server";

import { standPackApiBlock, standPackServed, standPackTestKey } from "@/lib/brand";

export const PACK_HIDDEN = "Saturday Stand Pack is not on the public site.";
export const PACK_TEST_KEY = "Test checkout is not configured. A live key is refused.";
export const PACK_UNPAID = "That payment is not paid.";
export const PACK_CHECKOUT_FAILED = "Test checkout did not start.";

export function assertPackPage() {
  if (!standPackServed(process.env.VERCEL_ENV)) notFound();
}

export function packCheckoutReady() {
  return standPackTestKey(process.env.STRIPE_SECRET_KEY);
}

export function refusePackApi(): NextResponse | null {
  const block = standPackApiBlock(process.env.VERCEL_ENV, process.env.STRIPE_SECRET_KEY);
  switch (block) {
    case "hidden":
      return NextResponse.json({ error: PACK_HIDDEN }, { status: 503 });
    case "test-key":
      return NextResponse.json({ error: PACK_TEST_KEY }, { status: 503 });
    case null:
      return null;
    default: {
      const neverBlock: never = block;
      return neverBlock;
    }
  }
}

export function testSessionId(value: string | null) {
  if (!value || !/^cs_test_[A-Za-z0-9]+$/.test(value)) return null;
  return value;
}

export function stripeTestSecret() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key?.startsWith("sk_test_")) return null;
  return key;
}
