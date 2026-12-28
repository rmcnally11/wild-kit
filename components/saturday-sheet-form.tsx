import {
  SHEET_BUTTON,
  SHEET_FAIL,
  SHEET_LINE,
  SHEET_NEED,
  SHEET_OK,
  SHEET_SLOW,
  SHEET_TRAP,
} from "@/lib/saturday-sheet";
import { submitSaturdaySheet } from "@/lib/saturday-sheet-action";

function sheetMessage(sheet: string | undefined) {
  if (sheet === "ok") return { kind: "ok" as const, text: SHEET_OK };
  if (sheet === "need") return { kind: "error" as const, text: SHEET_NEED };
  if (sheet === "slow") return { kind: "error" as const, text: SHEET_SLOW };
  if (sheet === "fail") return { kind: "error" as const, text: SHEET_FAIL };
  return null;
}

export function SaturdaySheetForm({ sheet }: { sheet?: string }) {
  const message = sheetMessage(sheet);
  const error = message?.kind === "error" ? message.text : "";
  const ok = message?.kind === "ok";

  return (
    <form
      action={submitSaturdaySheet}
      noValidate
      className="relative min-w-0 max-w-full rounded-[1.6rem] bg-card p-5 text-ink ring-1 ring-border"
    >
      <h2 className="font-display text-3xl leading-none">{SHEET_LINE}</h2>
      <label htmlFor="saturday-sheet-email" className="mt-4 block text-sm font-extrabold">
        Grown-up email
      </label>
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="saturday-sheet-website">Leave this blank</label>
        <input
          id="saturday-sheet-website"
          name={SHEET_TRAP}
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <div className="mt-2 grid min-w-0 gap-3">
        <input
          id="saturday-sheet-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "saturday-sheet-error" : undefined}
          className={`h-12 w-full min-w-0 rounded-2xl bg-cream px-4 font-semibold text-ink ring-1 ${error ? "ring-ink" : "ring-border"}`}
        />
        <button
          type="submit"
          className="tap inline-flex h-12 w-full items-center justify-center rounded-2xl bg-lemonade px-6 text-lg font-extrabold text-ink"
        >
          {SHEET_BUTTON}
        </button>
      </div>
      {error ? (
        <p id="saturday-sheet-error" role="alert" className="mt-3 font-extrabold text-ink">
          {error}
        </p>
      ) : null}
      <p role="status" aria-live="polite" className={ok ? "mt-3 font-extrabold text-ink" : "sr-only"}>
        {ok ? SHEET_OK : ""}
      </p>
    </form>
  );
}
