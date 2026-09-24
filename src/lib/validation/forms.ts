/**
 * Form validation shared by the client (per-step feedback) and the server
 * action (authoritative check). Error messages are dictionary keys from
 * `forms.errors`, resolved to the visitor's language in the UI.
 */
import { z } from "zod";
import { defaultRegions as regions } from "@/content/regions";

export type ErrorKey = "required" | "email" | "phone" | "date" | "age" | "consent" | "tooLong";

const regionSlugs = regions.map((r) => r.slug) as [string, ...string[]];

const text = (max: number) =>
  z.string().trim().min(2, { message: "required" }).max(max, { message: "tooLong" });
const optionalText = (max: number) => z.string().trim().max(max, { message: "tooLong" }).optional().default("");

export const fields = {
  fullName: text(120),
  orgName: text(160),
  contactPerson: text(120),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: "date" })
    .refine((v) => !Number.isNaN(Date.parse(v)), { message: "date" })
    .refine(
      (v) => {
        const d = new Date(v);
        const now = new Date();
        const age = (now.getTime() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
        return age >= 5 && age <= 100;
      },
      { message: "age" },
    ),
  phone: z
    .string()
    .trim()
    .min(1, { message: "required" })
    .refine((v) => /^\+?[\d\s()-]{7,20}$/.test(v) && v.replace(/\D/g, "").length >= 7, { message: "phone" }),
  email: z.string().trim().min(1, { message: "required" }).email({ message: "email" }).max(160, { message: "tooLong" }),
  region: z.enum(regionSlugs, { message: "required" }),
  role: z.enum(["athlete", "coach", "judge", "enthusiast", "other"], { message: "required" }),
  orgType: z.enum(["club", "school", "other"], { message: "required" }),
  club: optionalText(160),
  experience: optionalText(1000),
  message: optionalText(1500),
  consent: z.literal(true, { message: "consent" }),
  topic: z.enum(["membership", "competitions", "partnership", "press", "other"], { message: "required" }),
  name: text(120),
  optionalPhone: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\+?[\d\s()-]{7,20}$/.test(v) && v.replace(/\D/g, "").length >= 7), {
      message: "phone",
    })
    .optional()
    .default(""),
  requiredMessage: z.string().trim().min(2, { message: "required" }).max(3000, { message: "tooLong" }),
};

/** Spam traps: an invisible field that must stay empty. */
const antiSpam = { website: z.string().max(0).optional().default("") };

export const membershipSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("individual"),
    fullName: fields.fullName,
    birthDate: fields.birthDate,
    phone: fields.phone,
    email: fields.email,
    region: fields.region,
    role: fields.role,
    club: fields.club,
    experience: fields.experience,
    message: fields.message,
    consent: fields.consent,
    ...antiSpam,
  }),
  z.object({
    type: z.literal("collective"),
    orgName: fields.orgName,
    contactPerson: fields.contactPerson,
    orgType: fields.orgType,
    phone: fields.phone,
    email: fields.email,
    region: fields.region,
    experience: fields.experience,
    message: fields.message,
    consent: fields.consent,
    ...antiSpam,
  }),
]);

export type MembershipApplication = z.infer<typeof membershipSchema>;

export const contactSchema = z.object({
  name: fields.name,
  email: fields.email,
  phone: fields.optionalPhone,
  topic: fields.topic,
  message: fields.requiredMessage,
  consent: fields.consent,
  ...antiSpam,
});

export type ContactMessage = z.infer<typeof contactSchema>;

/** Flattens a Zod error into { field: errorKey }. */
export function toFieldErrors(error: z.ZodError): Record<string, ErrorKey> {
  const out: Record<string, ErrorKey> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = (issue.message as ErrorKey) ?? "required";
  }
  return out;
}
