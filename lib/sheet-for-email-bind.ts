import { SHEET_NEED } from "@/lib/saturday-sheet";
import {
  SHEET_EMAIL_KEY,
  SHEET_EMAIL_REMEMBERED,
  SHEET_EMAIL_BUTTON,
  SHEET_EMAIL_SAVE,
  SHEET_EMAIL_SAVING,
  SHEET_EMAIL_SKIP_KEY,
  lemonadePrintButtonLabel,
  lemonadePrintPdfHref,
  sheetEmailInvalid,
  sheetEmailRemembered,
  sheetSaveOpensSheet,
  sheetSaveRemembersBrowser,
} from "@/lib/sheet-for-email";

type SheetNodes = {
  dialog: HTMLDialogElement;
  form: HTMLFormElement;
  input: HTMLInputElement;
  error: HTMLElement;
  skip: HTMLButtonElement;
  cancel: HTMLButtonElement;
  submit: HTMLButtonElement;
  savingStatus: HTMLElement;
};

function nodesFrom(root: ParentNode): SheetNodes | null {
  const dialog = root.querySelector<HTMLDialogElement>("#sheet-for-email");
  const form = root.querySelector<HTMLFormElement>("#sheet-for-email-form");
  const input = root.querySelector<HTMLInputElement>("#sheet-for-email-input");
  const error = root.querySelector<HTMLElement>("#sheet-for-email-error");
  const skip = root.querySelector<HTMLButtonElement>("#sheet-for-email-skip");
  const cancel = root.querySelector<HTMLButtonElement>("#sheet-for-email-cancel");
  const submit = root.querySelector<HTMLButtonElement>('button[type="submit"]');
  const savingStatus = root.querySelector<HTMLElement>("#sheet-for-email-saving");
  if (!dialog || !form || !input || !error || !skip || !cancel || !submit || !savingStatus) return null;
  return { dialog, form, input, error, skip, cancel, submit, savingStatus };
}

function browserStore(kind: "localStorage" | "sessionStorage") {
  try {
    return window[kind];
  } catch {
    return null;
  }
}

function readStore(kind: "localStorage" | "sessionStorage", key: string) {
  try {
    return browserStore(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function writeStore(kind: "localStorage" | "sessionStorage", key: string, value: string) {
  try {
    browserStore(kind)?.setItem(key, value);
  } catch {
    // Blocked storage must not stop the sheet.
  }
}

function asElement(node: EventTarget | null) {
  if (!node || typeof node !== "object" || !("closest" in node)) return null;
  const element = node as Element;
  return typeof element.closest === "function" ? element : null;
}

function printControl(node: EventTarget | null) {
  const element = asElement(node);
  if (!element) return null;
  const control = element.closest("a, button");
  if (!control || !("tagName" in control)) return null;
  const target = control as HTMLElement;
  if (target.tagName === "A") {
    return lemonadePrintPdfHref(target.getAttribute("href")) ? target : null;
  }
  return lemonadePrintButtonLabel(target.textContent || "") ? target : null;
}

function openPdf(href: string) {
  // "noopener" makes window.open return null even when the tab opened.
  const opened = window.open(href, "_blank");
  if (opened) {
    opened.opener = null;
    return;
  }
  window.location.assign(href);
}

/**
 * Bind the lemonade email prompt to the current dialog.
 * Call the returned function on unmount so a later page does not keep the listener.
 */
export function bindSheetForEmail(root: ParentNode) {
  const nodes = nodesFrom(root);
  if (!nodes) return () => {};

  const { dialog, form, input, error, skip, cancel, submit, savingStatus } = nodes;
  let bypass = false;
  let pending: HTMLElement | null = null;
  let lastFocus: HTMLElement | null = null;
  let saving = false;
  let saveId = 0;

  function remembered() {
    return sheetEmailRemembered(
      readStore("localStorage", SHEET_EMAIL_KEY),
      readStore("sessionStorage", SHEET_EMAIL_SKIP_KEY),
    );
  }

  function showError(message: string) {
    error.hidden = false;
    error.textContent = message;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", "sheet-for-email-error");
    input.classList.remove("ring-border");
    input.classList.add("ring-ink");
    input.focus();
  }

  function clearError() {
    error.hidden = true;
    error.textContent = "";
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    input.classList.remove("ring-ink");
    input.classList.add("ring-border");
  }

  function setSaving(next: boolean) {
    saving = next;
    submit.disabled = next;
    submit.textContent = next ? SHEET_EMAIL_SAVING : SHEET_EMAIL_BUTTON;
    form.setAttribute("aria-busy", next ? "true" : "false");
    savingStatus.textContent = next ? SHEET_EMAIL_SAVING : "";
  }

  function closePrompt() {
    if (dialog.open) dialog.close();
    clearError();
    input.value = "";
    setSaving(false);
    if (lastFocus) lastFocus.focus();
  }

  function openSheet(target: HTMLElement | null) {
    if (!target) return;
    if (target.tagName === "A") {
      const href = target.getAttribute("href");
      if (href) openPdf(href);
      return;
    }
    bypass = true;
    target.click();
    bypass = false;
  }

  function finishAndOpen(remember: "save" | "skip" | "none") {
    const target = pending;
    pending = null;
    try {
      if (remember === "save") writeStore("localStorage", SHEET_EMAIL_KEY, SHEET_EMAIL_REMEMBERED);
      if (remember === "skip") writeStore("sessionStorage", SHEET_EMAIL_SKIP_KEY, SHEET_EMAIL_REMEMBERED);
    } catch {
      // The sheet still opens when storage fails.
    }
    closePrompt();
    openSheet(target);
  }

  function openPrompt(target: HTMLElement) {
    pending = target;
    lastFocus = target;
    clearError();
    input.value = "";
    setSaving(false);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    input.focus();
  }

  function cancelPrompt() {
    saveId += 1;
    pending = null;
    closePrompt();
  }

  function onDocumentClick(event: MouseEvent) {
    if (bypass) return;
    if (!root.contains(dialog)) return;
    const control = printControl(event.target);
    if (!control) return;
    if (remembered()) return;
    event.preventDefault();
    event.stopPropagation();
    openPrompt(control);
  }

  function onSubmit(event: Event) {
    event.preventDefault();
    if (saving) return;
    const email = input.value;
    if (sheetEmailInvalid(email)) {
      showError(SHEET_NEED);
      return;
    }
    const requestId = ++saveId;
    setSaving(true);
    fetch(SHEET_EMAIL_SAVE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })
      .then((response) => {
        if (requestId !== saveId) return;
        setSaving(false);
        if (!sheetSaveOpensSheet(response.status)) {
          showError(SHEET_NEED);
          return;
        }
        finishAndOpen(sheetSaveRemembersBrowser(response.status) ? "save" : "none");
      })
      .catch(() => {
        if (requestId !== saveId) return;
        setSaving(false);
        finishAndOpen("none");
      });
  }

  function onSkip() {
    if (saving) {
      saveId += 1;
      setSaving(false);
    }
    finishAndOpen("skip");
  }

  function onCancel(event: Event) {
    if (event.type === "cancel") event.preventDefault();
    cancelPrompt();
  }

  function onDialogClick(event: MouseEvent) {
    if (event.target === dialog) cancelPrompt();
  }

  document.addEventListener("click", onDocumentClick, true);
  form.addEventListener("submit", onSubmit);
  skip.addEventListener("click", onSkip);
  cancel.addEventListener("click", onCancel);
  dialog.addEventListener("cancel", onCancel);
  dialog.addEventListener("click", onDialogClick);

  return () => {
    saveId += 1;
    document.removeEventListener("click", onDocumentClick, true);
    form.removeEventListener("submit", onSubmit);
    skip.removeEventListener("click", onSkip);
    cancel.removeEventListener("click", onCancel);
    dialog.removeEventListener("cancel", onCancel);
    dialog.removeEventListener("click", onDialogClick);
    if (dialog.open) dialog.close();
  };
}
