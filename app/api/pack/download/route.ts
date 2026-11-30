import { readFile } from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";
import Stripe from "stripe";

import { PACK_UNPAID, refusePackApi, stripeTestSecret, testSessionId } from "@/app/pack/guard";
import { STAND_PACK_CENTS } from "@/lib/brand";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const refused = refusePackApi();
  if (refused) return refused;

  const key = stripeTestSecret();
  if (!key) {
    return NextResponse.json({ error: PACK_UNPAID }, { status: 503 });
  }

  const sessionId = testSessionId(new URL(request.url).searchParams.get("session_id"));
  if (!sessionId) {
    return NextResponse.json({ error: PACK_UNPAID }, { status: 403 });
  }

  try {
    const stripe = new Stripe(key);
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const paid =
      session.payment_status === "paid" &&
      session.amount_total === STAND_PACK_CENTS &&
      session.currency === "usd";
    if (!paid) {
      return NextResponse.json({ error: PACK_UNPAID }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: PACK_UNPAID }, { status: 403 });
  }

  try {
    const pdf = await readFile(path.join(process.cwd(), "private", "stand-pack-letter.pdf"));
    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="saturday-stand-pack.pdf"',
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch {
    return NextResponse.json({ error: "The pack file is missing." }, { status: 500 });
  }
}
