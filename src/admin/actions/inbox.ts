"use server";

import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import type { ApplicationStatus, MessageStatus } from "@/db/schema";
import { audit } from "@/lib/server/audit";
import { requireUser } from "@/lib/server/auth";
import { memberFields, memberNumber } from "../memberFields";
import { normalize, type Values } from "../fields";
import { getT } from "../i18n/server";
import type { ActionResult } from "./result";

const APP_STATUSES: ApplicationStatus[] = ["new", "reviewing", "approved", "rejected"];
const MSG_STATUSES: MessageStatus[] = ["new", "read", "archived"];

/* ----------------------------------------------------------- Applications */

export async function setApplicationStatus(id: string, status: ApplicationStatus): Promise<ActionResult> {
  const user = await requireUser();
  const t = await getT();
  if (!APP_STATUSES.includes(status) || status === "approved") return { ok: false, error: t("Notoʻgʻri holat.") };
  const db = await getDb();
  const [row] = await db
    .update(schema.applications)
    .set({ status, reviewedBy: user.name, updatedAt: new Date() })
    .where(eq(schema.applications.id, id))
    .returning({ reference: schema.applications.reference });
  if (!row) return { ok: false, error: t("Ariza topilmadi.") };
  await audit(user, "status", "applications", id, `${row.reference} → ${status}`);
  return { ok: true };
}

export async function saveApplicationNotes(id: string, notes: string): Promise<ActionResult> {
  const user = await requireUser();
  const db = await getDb();
  await db
    .update(schema.applications)
    .set({ adminNotes: notes.trim().slice(0, 5000) || null, updatedAt: new Date() })
    .where(eq(schema.applications.id, id));
  await audit(user, "update", "applications", id, "Izoh");
  return { ok: true };
}

/** Approves an application and registers the applicant as a member. */
export async function approveApplication(id: string): Promise<ActionResult<{ memberId: string; number: string }>> {
  const user = await requireUser();
  const t = await getT();
  const db = await getDb();
  const [app] = await db.select().from(schema.applications).where(eq(schema.applications.id, id));
  if (!app) return { ok: false, error: t("Ariza topilmadi.") };
  if (app.memberId) return { ok: false, error: t("Bu ariza boʻyicha aʼzo allaqachon roʻyxatga olingan.") };

  const [member] = await db
    .insert(schema.members)
    .values({
      type: app.type,
      name: app.name,
      contactPerson: app.contactPerson,
      birthDate: app.birthDate,
      phone: app.phone,
      email: app.email,
      region: app.region,
      role: app.role,
      club: app.club,
      applicationId: app.id,
    })
    .returning({ id: schema.members.id, number: schema.members.number });

  await db
    .update(schema.applications)
    .set({ status: "approved", memberId: member.id, reviewedBy: user.name, updatedAt: new Date() })
    .where(eq(schema.applications.id, id));
  const number = memberNumber(member.number);
  await audit(user, "status", "applications", id, `${app.reference} tasdiqlandi → ${number}`);
  return { ok: true, memberId: member.id, number };
}

export async function deleteApplication(id: string): Promise<ActionResult> {
  const user = await requireUser("admin");
  const t = await getT();
  const db = await getDb();
  const [row] = await db
    .delete(schema.applications)
    .where(eq(schema.applications.id, id))
    .returning({ reference: schema.applications.reference });
  if (!row) return { ok: false, error: t("Ariza topilmadi.") };
  await audit(user, "delete", "applications", id, row.reference);
  return { ok: true };
}

/* --------------------------------------------------------------- Members */

export async function saveMember(id: string | null, input: Values): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const t = await getT();
  const { data, errors } = normalize(memberFields, input, t);
  if (Object.keys(errors).length) return { ok: false, error: t("Belgilangan maydonlarni tekshiring."), fieldErrors: errors };

  const row = {
    type: data.type as "individual" | "collective",
    status: data.status as "active" | "suspended" | "left",
    joinedAt: data.joinedAt as string,
    name: data.name as string,
    contactPerson: (data.contactPerson as string) ?? null,
    birthDate: (data.birthDate as string) ?? null,
    phone: (data.phone as string) ?? null,
    email: (data.email as string) ?? null,
    region: data.region as string,
    role: (data.role as string) ?? null,
    club: (data.club as string) ?? null,
    notes: (data.notes as string) ?? null,
    updatedAt: new Date(),
  };
  const db = await getDb();
  let savedId = id;
  if (id) {
    const res = await db.update(schema.members).set(row).where(eq(schema.members.id, id)).returning({ id: schema.members.id });
    if (!res.length) return { ok: false, error: t("Aʼzo topilmadi.") };
  } else {
    const [created] = await db.insert(schema.members).values(row).returning({ id: schema.members.id });
    savedId = created.id;
  }
  await audit(user, id ? "update" : "create", "members", savedId, row.name);
  return { ok: true, id: savedId! };
}

export async function deleteMember(id: string): Promise<ActionResult> {
  const user = await requireUser("admin");
  const t = await getT();
  const db = await getDb();
  const [row] = await db.delete(schema.members).where(eq(schema.members.id, id)).returning({ name: schema.members.name });
  if (!row) return { ok: false, error: t("Aʼzo topilmadi.") };
  await db.update(schema.applications).set({ memberId: null }).where(eq(schema.applications.memberId, id));
  await audit(user, "delete", "members", id, row.name);
  return { ok: true };
}

/* -------------------------------------------------------------- Messages */

export async function setMessageStatus(id: string, status: MessageStatus): Promise<ActionResult> {
  const user = await requireUser();
  const t = await getT();
  if (!MSG_STATUSES.includes(status)) return { ok: false, error: t("Notoʻgʻri holat.") };
  const db = await getDb();
  await db.update(schema.messages).set({ status }).where(eq(schema.messages.id, id));
  if (status === "archived") await audit(user, "status", "messages", id, "Arxivlandi");
  return { ok: true };
}

export async function saveMessageNotes(id: string, notes: string): Promise<ActionResult> {
  await requireUser();
  const db = await getDb();
  await db.update(schema.messages).set({ adminNotes: notes.trim().slice(0, 5000) || null }).where(eq(schema.messages.id, id));
  return { ok: true };
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  const user = await requireUser("admin");
  const db = await getDb();
  await db.delete(schema.messages).where(eq(schema.messages.id, id));
  await audit(user, "delete", "messages", id);
  return { ok: true };
}
