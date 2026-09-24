"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { getDb, schema } from "@/db/client";
import { isLocale } from "@/i18n/config";
import { notifySubmission } from "@/lib/server/notify";
import { rateLimit } from "@/lib/server/rate-limit";
import { contactSchema, membershipSchema, toFieldErrors, type ErrorKey } from "@/lib/validation/forms";

export type FormResult =
  | { status: "success"; reference: string }
  | { status: "invalid"; fieldErrors: Record<string, ErrorKey> }
  | { status: "error" };

const reference = (prefix: "M" | "C") => `UZNBF-${prefix}-${randomBytes(4).toString("hex").toUpperCase()}`;

async function allowSubmission() {
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim();
  // Generous for real people, stops scripted flooding: 10 submissions per hour per IP.
  return (await rateLimit(`submit:${ip}`, 10, 3600)).allowed;
}

export async function submitMembershipApplication(locale: string, input: unknown): Promise<FormResult> {
  const parsed = membershipSchema.safeParse(input);
  if (!parsed.success) return { status: "invalid", fieldErrors: toFieldErrors(parsed.error) };
  const { website, ...d } = parsed.data;
  if (website) return { status: "success", reference: "UZNBF" }; // honeypot

  try {
    if (!(await allowSubmission())) return { status: "error" };
    const ref = reference("M");
    const db = await getDb();
    await db.insert(schema.applications).values({
      reference: ref,
      type: d.type,
      locale: isLocale(locale) ? locale : "uz",
      name: d.type === "individual" ? d.fullName : d.orgName,
      contactPerson: d.type === "collective" ? d.contactPerson : null,
      birthDate: d.type === "individual" ? d.birthDate : null,
      phone: d.phone,
      email: d.email,
      region: d.region,
      role: d.type === "individual" ? d.role : null,
      orgType: d.type === "collective" ? d.orgType : null,
      club: d.type === "individual" ? d.club || null : null,
      experience: d.experience || null,
      message: d.message || null,
    });

    after(() =>
      notifySubmission(
        "membership",
        `🆕 UZNBF — yangi aʼzolik arizasi\n${ref}\n${d.type === "individual" ? d.fullName : d.orgName}\n${d.phone} · ${d.email}\nHudud: ${d.region}`,
        { reference: ref, data: d },
      ),
    );
    return { status: "success", reference: ref };
  } catch (err) {
    console.error("[membership] submission failed", err);
    return { status: "error" };
  }
}

export async function submitContactMessage(locale: string, input: unknown): Promise<FormResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { status: "invalid", fieldErrors: toFieldErrors(parsed.error) };
  const { website, consent: _c, ...d } = parsed.data;
  if (website) return { status: "success", reference: "UZNBF" };

  try {
    if (!(await allowSubmission())) return { status: "error" };
    const ref = reference("C");
    const db = await getDb();
    await db.insert(schema.messages).values({
      reference: ref,
      locale: isLocale(locale) ? locale : "uz",
      name: d.name,
      email: d.email,
      phone: d.phone || null,
      topic: d.topic,
      message: d.message,
    });
    after(() =>
      notifySubmission("contact", `✉️ UZNBF — yangi xabar (${d.topic})\n${d.name} · ${d.email}\n\n${d.message.slice(0, 500)}`, {
        reference: ref,
        data: d,
      }),
    );
    return { status: "success", reference: ref };
  } catch (err) {
    console.error("[contact] submission failed", err);
    return { status: "error" };
  }
}
