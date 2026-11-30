"use client";

import { useState } from "react";

export function CheckoutButton({ configured }: { configured: boolean }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (!configured) {
    return (
      <button
        type="button"
        disabled
        className="inline-flex h-12 cursor-not-allowed items-center justify-center rounded-2xl bg-lemonade px-6 font-extrabold text-ink opacity-70"
      >
        Test checkout not configured
      </button>
    );
  }

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        className="tap inline-flex h-12 items-center justify-center rounded-2xl bg-lemonade px-6 text-lg font-extrabold text-ink disabled:opacity-70"
        onClick={() => {
          setError("");
          setPending(true);
          void fetch("/api/pack/checkout", { method: "POST" })
            .then(async (res) => {
              const body = (await res.json()) as { url?: string; error?: string };
              if (!res.ok || !body.url) {
                setError(body.error || "Test checkout did not start.");
                setPending(false);
                return;
              }
              window.location.assign(body.url);
            })
            .catch(() => {
              setError("Test checkout did not start.");
              setPending(false);
            });
        }}
      >
        {pending ? "Opening checkout" : "Pay $4"}
      </button>
      {error ? <p className="mt-3 font-semibold text-cream">{error}</p> : null}
    </div>
  );
}
