"use server";

import { isLocale } from "@/i18n/config";
import { saveSubmission } from "@/lib/submissions";
import { contactSchema, membershipSchema, toFieldErrors, type ErrorKey } from "@/lib/validation/forms";

export type FormResult =
  | { status: "success"; reference: string }
  | { status: "invalid"; fieldErrors: Record<string, ErrorKey> }
  | { status: "error" };

async function handle(kind: "membership" | "contact", locale: string, input: unknown): Promise<FormResult> {
  const parsed = kind === "membership" ? membershipSchema.safeParse(input) : contactSchema.safeParse(input);
  if (!parsed.success) return { status: "invalid", fieldErrors: toFieldErrors(parsed.error) };

  // Honeypot filled → pretend success, store nothing.
  const { website, ...data } = parsed.data;
  if (website) return { status: "success", reference: "UZNBF" };

  try {
    const reference = await saveSubmission(kind, isLocale(locale) ? locale : "uz", data);
    return { status: "success", reference };
  } catch (err) {
    console.error(`[uznbf:${kind}] submission failed`, err);
    return { status: "error" };
  }
}

export async function submitMembershipApplication(locale: string, input: unknown) {
  return handle("membership", locale, input);
}

export async function submitContactMessage(locale: string, input: unknown) {
  return handle("contact", locale, input);
}
