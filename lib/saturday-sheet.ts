import { isEmail } from "@/lib/email";

export const SHEET_LINE = "Get next Saturday's sheet first.";
export const SHEET_NEED = "Need a grown-up email.";
export const SHEET_BUTTON = "Count me in";
export const SHEET_OK = "You're in. The next Saturday sheet will come by email.";
export const SHEET_TRAP = "website";
export const SHEET_TRAP_BAD = "Could not save that email.";
export const SHEET_MISSING = "The Saturday sheet list is not wired yet.";
export const SHEET_FAIL = "Could not save that email. Try again.";
export const SHEET_SLOW = "Wait a minute and try again.";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 8;
const rateHits = new Map<string, number[]>();

export type SheetContactCreate = (payload: {
  email: string;
  audienceId: string;
  unsubscribed: boolean;
}) => Promise<{ error: { message?: string } | null }>;

export type SheetContacts = {
  create: SheetContactCreate;
};

export type SheetSaveDeps = {
  flag: string | undefined;
  apiKey: string | undefined;
  audienceId: string | undefined;
  contactsFor: (apiKey: string) => SheetContacts;
  now?: number;
};

/** The form renders only when this is the string "true". Unset stays off. */
export function emailFormPublic(flag: string | undefined) {
  return flag === "true";
}

export function sheetHiddenResponse() {
  return new Response(null, { status: 404 });
}

export function sheetMethodNotAllowed() {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}

/** Check the address. Saving happens in handleNextSheet. */
export function sheetReply(
  email: string,
): { status: 400; body: { error: string } } | { status: 200; body: { ok: true } } {
  if (!isEmail(email)) {
    return { status: 400, body: { error: SHEET_NEED } };
  }
  return { status: 200, body: { ok: true } };
}

export function sheetClientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  if (first) return first;
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function resetSheetRateLimit() {
  rateHits.clear();
}

export function sheetRateLimited(key: string, now = Date.now()) {
  const recent = (rateHits.get(key) || []).filter((stamp) => now - stamp < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    rateHits.set(key, recent);
    return true;
  }
  recent.push(now);
  rateHits.set(key, recent);
  return false;
}

function alreadyOnTheList(message: string | undefined) {
  return typeof message === "string" && /already exists/i.test(message);
}

/** Save a grown-up email to the Saturday sheet audience. Sends no mail. */
export async function handleNextSheet(request: Request, deps: SheetSaveDeps): Promise<Response> {
  if (!emailFormPublic(deps.flag)) return sheetHiddenResponse();

  if (sheetRateLimited(sheetClientKey(request), deps.now ?? Date.now())) {
    return Response.json({ error: SHEET_SLOW }, { status: 429 });
  }

  let email = "";
  let trap = "";
  try {
    const body = (await request.json()) as { email?: unknown; website?: unknown };
    if (body && typeof body.email === "string") email = body.email;
    if (body && typeof body.website === "string") trap = body.website;
  } catch {
    email = "";
  }

  if (trap.trim()) {
    return Response.json({ error: SHEET_TRAP_BAD }, { status: 400 });
  }

  const checked = sheetReply(email);
  if (checked.status === 400) {
    return Response.json(checked.body, { status: 400 });
  }

  const apiKey = deps.apiKey?.trim();
  const audienceId = deps.audienceId?.trim();
  if (!apiKey || !audienceId) {
    console.error("next-sheet is missing a Resend setting");
    return Response.json({ error: SHEET_MISSING }, { status: 503 });
  }

  try {
    const { error } = await deps.contactsFor(apiKey).create({
      email: email.trim().toLowerCase(),
      audienceId,
      unsubscribed: false,
    });
    if (error) {
      if (alreadyOnTheList(error.message)) {
        return Response.json({ ok: true });
      }
      console.error("next-sheet could not save a contact");
      return Response.json({ error: SHEET_FAIL }, { status: 502 });
    }
  } catch {
    console.error("next-sheet could not save a contact");
    return Response.json({ error: SHEET_FAIL }, { status: 502 });
  }

  return Response.json({ ok: true });
}
