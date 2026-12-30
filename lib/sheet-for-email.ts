import { emailFormPublic, sheetReply } from "@/lib/saturday-sheet";

export { emailFormPublic };

/** Boolean only. The email itself is never stored in the browser. */
export const SHEET_EMAIL_KEY = "wk-sheet-email";
export const SHEET_EMAIL_REMEMBERED = "1";
/** Session only. A skip is not a saved email. */
export const SHEET_EMAIL_SKIP_KEY = "wk-sheet-email-skip";

export const SHEET_EMAIL_TITLE = "Leave a grown-up email";
export const SHEET_EMAIL_LINE = "You'll give it once. Then the sheet opens.";
export const SHEET_EMAIL_LABEL = "Grown-up email";
export const SHEET_EMAIL_LIST = "Your email goes on the Saturday sheet list.";
export const SHEET_EMAIL_BUTTON = "Open the sheet";
export const SHEET_EMAIL_SAVING = "Saving…";
export const SHEET_EMAIL_SKIP = "Skip and open the sheet";
export const SHEET_EMAIL_CANCEL = "Not now";
export const SHEET_EMAIL_SAVE = "/api/next-sheet";

export const SHEET_EMAIL_PRINT_LABELS = ["Print the open sign", "Print this Saturday"] as const;

/** The prompt renders only when EMAIL_FORM_PUBLIC is the string "true". */
export function sheetForEmailPublic(flag: string | undefined) {
  return emailFormPublic(flag);
}

export function sheetEmailRemembered(
  value: string | null | undefined,
  sessionSkip?: string | null,
) {
  return value === SHEET_EMAIL_REMEMBERED || sessionSkip === SHEET_EMAIL_REMEMBERED;
}

/** Only a saved address stays remembered after the tab closes. */
export function sheetSaveRemembersBrowser(status: number) {
  return status >= 200 && status < 300;
}

export function sheetEmailInvalid(email: string) {
  return sheetReply(email).status === 400;
}

/**
 * A bad address stays on the prompt. A saved address opens the sheet.
 * 429 and 5xx also open the sheet, so a Saturday is never blocked.
 */
export function sheetSaveOpensSheet(status: number) {
  if (status === 400) return false;
  return true;
}

export function lemonadePrintPdfHref(href: string | null | undefined) {
  return typeof href === "string" && href.startsWith("/print/") && href.endsWith(".pdf");
}

export function lemonadePrintButtonLabel(label: string) {
  const text = label.trim();
  if ((SHEET_EMAIL_PRINT_LABELS as readonly string[]).includes(text)) return true;
  return text.startsWith("Print the ");
}
