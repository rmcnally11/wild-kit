import { Resend } from "resend";

import {
  emailFormPublic,
  handleNextSheet,
  sheetHiddenResponse,
  sheetMethodNotAllowed,
} from "@/lib/saturday-sheet";

function closedOrMethod() {
  if (!emailFormPublic(process.env.EMAIL_FORM_PUBLIC)) return sheetHiddenResponse();
  return sheetMethodNotAllowed();
}

export async function GET() {
  return closedOrMethod();
}

export async function HEAD() {
  return closedOrMethod();
}

export async function PUT() {
  return closedOrMethod();
}

export async function PATCH() {
  return closedOrMethod();
}

export async function DELETE() {
  return closedOrMethod();
}

export async function OPTIONS() {
  return closedOrMethod();
}

export async function POST(request: Request) {
  return handleNextSheet(request, {
    flag: process.env.EMAIL_FORM_PUBLIC,
    apiKey: process.env.RESEND_API_KEY,
    audienceId: process.env.RESEND_SATURDAY_SHEET_AUDIENCE_ID,
    contactsFor: (apiKey) => new Resend(apiKey).contacts,
  });
}
