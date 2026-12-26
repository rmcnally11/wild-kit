import { isEmail } from "@/lib/email";

export const SHEET_LINE = "Get next Saturday's sheet first.";
export const SHEET_NEED = "Need a grown-up email.";
export const SHEET_BUTTON = "Count me in";
export const SHEET_OK = "Thanks. This isn't switched on yet.";

/** The form renders only when this is the string "true". Unset stays off. */
export function emailFormPublic(flag: string | undefined) {
  return flag === "true";
}

/** Check the address. Nothing is stored and nothing is sent. */
export function sheetReply(
  email: string,
): { status: 400; body: { error: string } } | { status: 200; body: { ok: true } } {
  if (!isEmail(email)) {
    return { status: 400, body: { error: SHEET_NEED } };
  }
  return { status: 200, body: { ok: true } };
}
