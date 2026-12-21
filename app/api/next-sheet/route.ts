import { sheetReply } from "@/lib/saturday-sheet";

export async function POST(request: Request) {
  let email = "";
  try {
    const body = (await request.json()) as { email?: unknown };
    if (body && typeof body.email === "string") email = body.email;
  } catch {
    email = "";
  }

  const reply = sheetReply(email);
  return Response.json(reply.body, { status: reply.status });
}
