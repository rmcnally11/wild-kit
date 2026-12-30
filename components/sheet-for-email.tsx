"use client";

import { useEffect, useRef } from "react";

import { bindSheetForEmail } from "@/lib/sheet-for-email-bind";
import {
  SHEET_EMAIL_BUTTON,
  SHEET_EMAIL_CANCEL,
  SHEET_EMAIL_LABEL,
  SHEET_EMAIL_LINE,
  SHEET_EMAIL_LIST,
  SHEET_EMAIL_SKIP,
  SHEET_EMAIL_TITLE,
} from "@/lib/sheet-for-email";

export function SheetForEmail() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return bindSheetForEmail(root);
  }, []);

  return (
    <div ref={rootRef} className="no-print">
      <dialog
        id="sheet-for-email"
        aria-labelledby="sheet-for-email-title"
        aria-describedby="sheet-for-email-line"
        className="fixed inset-0 z-50 m-auto max-h-[min(90vh,40rem)] w-[min(100%-2rem,28rem)] max-w-full overflow-y-auto rounded-[1.6rem] bg-card p-5 text-ink ring-1 ring-border backdrop:bg-ink/40"
      >
        <form id="sheet-for-email-form" noValidate className="grid min-w-0 gap-3">
          <h2 id="sheet-for-email-title" className="font-display text-3xl leading-none">
            {SHEET_EMAIL_TITLE}
          </h2>
          <p id="sheet-for-email-line" className="font-semibold leading-7">
            {SHEET_EMAIL_LINE}
          </p>
          <label htmlFor="sheet-for-email-input" className="text-sm font-extrabold">
            {SHEET_EMAIL_LABEL}
          </label>
          <input
            id="sheet-for-email-input"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            className="h-12 w-full min-w-0 rounded-2xl bg-cream px-4 font-semibold text-ink ring-1 ring-border"
          />
          <p id="sheet-for-email-list" className="font-semibold text-ink">
            {SHEET_EMAIL_LIST}
          </p>
          <p
            id="sheet-for-email-error"
            role="alert"
            hidden
            className="font-extrabold text-ink"
          />
          <button
            type="submit"
            className="tap inline-flex h-12 w-full items-center justify-center rounded-2xl bg-lemonade px-6 text-lg font-extrabold text-ink"
          >
            {SHEET_EMAIL_BUTTON}
          </button>
          <p id="sheet-for-email-saving" role="status" aria-live="polite" className="sr-only" />
          <button
            type="button"
            id="sheet-for-email-skip"
            className="tap inline-flex h-12 w-full items-center justify-center rounded-2xl bg-cream px-6 text-lg font-extrabold text-ink ring-1 ring-border"
          >
            {SHEET_EMAIL_SKIP}
          </button>
          <button
            type="button"
            id="sheet-for-email-cancel"
            className="tap inline-flex min-h-11 h-12 w-full items-center justify-center px-6 font-extrabold text-ink underline"
          >
            {SHEET_EMAIL_CANCEL}
          </button>
        </form>
      </dialog>
    </div>
  );
}
