"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Resend } from "resend";

import { SHEET_NEED, SHEET_TRAP, handleNextSheet } from "@/lib/saturday-sheet";

export async function submitSaturdaySheet(formData: FormData) {
  const incoming = await headers();
  const request = new Request("http://localhost/api/next-sheet", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": incoming.get("x-forwarded-for") || "",
      "x-real-ip": incoming.get("x-real-ip") || "",
    },
    body: JSON.stringify({
      email: String(formData.get("email") ?? ""),
      [SHEET_TRAP]: String(formData.get(SHEET_TRAP) ?? ""),
    }),
  });

  const response = await handleNextSheet(request, {
    flag: process.env.EMAIL_FORM_PUBLIC,
    apiKey: process.env.RESEND_API_KEY,
    audienceId: process.env.RESEND_SATURDAY_SHEET_AUDIENCE_ID,
    contactsFor: (apiKey) => new Resend(apiKey).contacts,
  });

  if (response.status === 404) redirect("/about");
  if (response.status === 400) {
    const body = (await response.json()) as { error?: string };
    redirect(body.error === SHEET_NEED ? "/about?sheet=need" : "/about?sheet=fail");
  }
  if (response.status === 429) redirect("/about?sheet=slow");
  if (!response.ok) redirect("/about?sheet=fail");
  redirect("/about?sheet=ok");
}
