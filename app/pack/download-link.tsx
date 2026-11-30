"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

function sessionFromLocation() {
  const value = new URLSearchParams(window.location.search).get("session_id");
  if (!value || !/^cs_test_[A-Za-z0-9]+$/.test(value)) return "";
  return value;
}

export function DownloadLink() {
  const sessionId = useSyncExternalStore(subscribe, sessionFromLocation, () => null);

  if (!sessionId) {
    return <p className="mt-6 font-semibold">That link is missing a test payment.</p>;
  }

  return (
    <a
      href={`/api/pack/download?session_id=${encodeURIComponent(sessionId)}`}
      className="tap mt-8 inline-flex h-12 items-center justify-center rounded-2xl bg-ink px-6 font-extrabold text-cream"
    >
      Download the PDF
    </a>
  );
}
