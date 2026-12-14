"use client";

import { useId, useState, type FormEvent } from "react";

import { SHEET_BUTTON, SHEET_LINE, SHEET_NEED, SHEET_OK, sheetReply } from "@/lib/saturday-sheet";

export function SaturdaySheetForm() {
  const emailId = useId();
  const errorId = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOk(false);
    const reply = sheetReply(email);
    if (reply.status === 400) {
      setError(SHEET_NEED);
      return;
    }

    setError("");
    setSending(true);
    try {
      const res = await fetch("/api/next-sheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (res.status === 400) {
        setError(SHEET_NEED);
        return;
      }
      if (!res.ok || !data.ok) {
        setError("Try again.");
        return;
      }
      setOk(true);
      setEmail("");
    } catch {
      setError("Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="min-w-0 max-w-full rounded-[1.6rem] bg-card p-5 text-ink ring-1 ring-border"
    >
      <h2 className="font-display text-3xl leading-none">{SHEET_LINE}</h2>
      <label htmlFor={emailId} className="mt-4 block text-sm font-extrabold">
        Grown-up email
      </label>
      <div className="mt-2 grid min-w-0 gap-3">
        <input
          id={emailId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError("");
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`h-12 w-full min-w-0 rounded-2xl bg-cream px-4 font-semibold text-ink ring-1 ${error ? "ring-ink" : "ring-border"}`}
        />
        <button
          type="submit"
          disabled={sending}
          className="tap inline-flex h-12 w-full items-center justify-center rounded-2xl bg-lemonade px-6 text-lg font-extrabold text-ink"
        >
          {sending ? "One moment…" : SHEET_BUTTON}
        </button>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-3 font-extrabold text-ink">
          {error}
        </p>
      ) : null}
      <p role="status" aria-live="polite" className={ok ? "mt-3 font-extrabold text-ink" : "sr-only"}>
        {ok ? SHEET_OK : ""}
      </p>
    </form>
  );
}
