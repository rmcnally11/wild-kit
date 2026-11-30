import { NextResponse } from "next/server";
import Stripe from "stripe";

import { PACK_CHECKOUT_FAILED, refusePackApi, stripeTestSecret } from "@/app/pack/guard";
import { STAND_PACK_CENTS, STAND_PACK_NAME } from "@/lib/brand";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function checkoutOrigin(request: Request) {
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  const refused = refusePackApi();
  if (refused) return refused;

  const key = stripeTestSecret();
  if (!key) {
    return NextResponse.json({ error: PACK_CHECKOUT_FAILED }, { status: 503 });
  }

  try {
    const stripe = new Stripe(key);
    const origin = checkoutOrigin(request);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: STAND_PACK_CENTS,
            product_data: { name: STAND_PACK_NAME },
          },
        },
      ],
      success_url: `${origin}/pack/thanks?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pack`,
    });
    if (!session.url) {
      return NextResponse.json({ error: PACK_CHECKOUT_FAILED }, { status: 502 });
    }
    return NextResponse.json({ url: session.url });
  } catch {
    return NextResponse.json({ error: PACK_CHECKOUT_FAILED }, { status: 502 });
  }
}
