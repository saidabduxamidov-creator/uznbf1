/**
 * Submission storage adapter.
 *
 * Today: forwards each submission as JSON to SUBMISSIONS_WEBHOOK_URL (any
 * endpoint — Supabase Edge Function, Make/Zapier, a CRM, an internal API).
 * Later: replace `deliver` with a direct database insert (e.g. Supabase
 * `from("membership_applications").insert(...)`) — callers do not change.
 *
 * Without a webhook, submissions are only written to the server log. That is
 * acceptable in development; in production it is refused unless
 * SUBMISSIONS_ALLOW_LOG_ONLY=true, so applications are never silently lost.
 */
import "server-only";

export type SubmissionKind = "membership" | "contact";

export class SubmissionNotConfiguredError extends Error {}

function reference(kind: SubmissionKind) {
  const prefix = kind === "membership" ? "M" : "C";
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `UZNBF-${prefix}-${id}`;
}

async function deliver(payload: Record<string, unknown>) {
  const url = process.env.SUBMISSIONS_WEBHOOK_URL;
  if (url) {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(process.env.SUBMISSIONS_WEBHOOK_SECRET
          ? { authorization: `Bearer ${process.env.SUBMISSIONS_WEBHOOK_SECRET}` }
          : {}),
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Submission webhook responded ${res.status}`);
    return;
  }

  const logOnlyAllowed =
    process.env.NODE_ENV !== "production" || process.env.SUBMISSIONS_ALLOW_LOG_ONLY === "true";
  if (!logOnlyAllowed) throw new SubmissionNotConfiguredError("SUBMISSIONS_WEBHOOK_URL is not configured");
  console.info("[uznbf:submission]", JSON.stringify(payload));
}

export async function saveSubmission(kind: SubmissionKind, locale: string, data: Record<string, unknown>) {
  const ref = reference(kind);
  await deliver({ kind, reference: ref, locale, submittedAt: new Date().toISOString(), data });
  return ref;
}
