"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { getDb, schema } from "@/db/client";
import { defaultMedia } from "@/content/media";
import { defaultOrganization, socialNetworks, type OrganizationSettings } from "@/content/organization";
import type { MediaAsset, Region } from "@/content/types";
import { CONTENT_TAG } from "@/lib/content";
import { audit } from "@/lib/server/audit";
import { requireUser } from "@/lib/server/auth";
import { leaderFields, mediaFields, organizationFields, regionFields } from "../entities";
import { normalize, type Values } from "../fields";
import { getT } from "../i18n/server";
import type { ActionResult } from "./result";

/* ----------------------------------------------------------- Leadership */

export async function saveLeader(slug: string, input: Values): Promise<ActionResult> {
  const user = await requireUser();
  const t = await getT();
  const { data, errors } = normalize(leaderFields, input, t);
  if (data.published && !data.name) errors.name = t("Eʼlon qilish uchun ism-sharif majburiy");
  if (Object.keys(errors).length) return { ok: false, error: t("Belgilangan maydonlarni tekshiring."), fieldErrors: errors };

  const { published, gallery, ...rest } = data;
  const doc = {
    ...rest,
    gallery: ((gallery as Values[]) ?? []).map((g) => g.image as MediaAsset | null).filter(Boolean),
    links: rest.links ?? [],
  };
  const db = await getDb();
  const res = await db
    .update(schema.leaders)
    .set({ data: doc, published: !!published, updatedAt: new Date() })
    .where(eq(schema.leaders.slug, slug))
    .returning({ slug: schema.leaders.slug });
  if (!res.length) return { ok: false, error: t("Lavozim topilmadi.") };

  updateTag(CONTENT_TAG);
  const name = (data.name as Record<string, string> | null)?.uz ?? "";
  await audit(user, "update", "leadership", slug, `${(data.title as Record<string, string>).uz}${name ? ` — ${name}` : ""}`);
  return { ok: true };
}

/* -------------------------------------------------------------- Regions */

export async function saveRegion(slug: string, input: Values): Promise<ActionResult> {
  const user = await requireUser();
  const t = await getT();
  const { data, errors } = normalize(regionFields, input, t);
  if (Object.keys(errors).length) return { ok: false, error: t("Belgilangan maydonlarni tekshiring."), fieldErrors: errors };

  const db = await getDb();
  const [row] = await db.select().from(schema.regions).where(eq(schema.regions.slug, slug));
  if (!row) return { ok: false, error: t("Hudud topilmadi.") };
  const current = row.data as Omit<Region, "slug">;
  const branch: Region["branch"] = data.established
    ? {
        representative: (data.representative as Region["name"]) ?? null,
        clubs: (data.clubs as number) ?? null,
        athletes: (data.athletes as number) ?? null,
        events: (data.events as number) ?? null,
        contact:
          data.phone || data.email || data.address
            ? {
                ...(data.phone ? { phone: data.phone as string } : {}),
                ...(data.email ? { email: data.email as string } : {}),
                ...(data.address ? { address: data.address as Region["name"] } : {}),
              }
            : null,
      }
    : null;

  await db
    .update(schema.regions)
    .set({ data: { ...current, branch }, updatedAt: new Date() })
    .where(eq(schema.regions.slug, slug));
  updateTag(CONTENT_TAG);
  await audit(user, "update", "regions", slug, current.name.uz);
  return { ok: true };
}

/* ------------------------------------------------------------- Settings */

export async function saveOrganization(input: Values): Promise<ActionResult> {
  const user = await requireUser("admin");
  const t = await getT();
  const { data, errors } = normalize(organizationFields, input, t);
  if (Object.keys(errors).length) return { ok: false, error: t("Belgilangan maydonlarni tekshiring."), fieldErrors: errors };

  const value: OrganizationSettings = {
    officialName: (data.officialName as OrganizationSettings["officialName"]) ?? defaultOrganization.officialName,
    legalForm: (data.legalForm as OrganizationSettings["legalForm"]) ?? null,
    address: (data.address as OrganizationSettings["address"]) ?? null,
    email: (data.email as string) ?? null,
    phone: (data.phone as string) ?? null,
    social: Object.fromEntries(socialNetworks.map((n) => [n, (data[n] as string) ?? null])) as OrganizationSettings["social"],
  };
  const db = await getDb();
  await db
    .insert(schema.settings)
    .values({ key: "organization", value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
  updateTag(CONTENT_TAG);
  await audit(user, "update", "settings", "organization", "Tashkilot maʼlumotlari");
  return { ok: true };
}

export async function saveMediaSlots(input: Values): Promise<ActionResult> {
  const user = await requireUser();
  const t = await getT();
  const { data, errors } = normalize(mediaFields, input, t);
  if (Object.keys(errors).length) return { ok: false, error: t("Belgilangan maydonlarni tekshiring."), fieldErrors: errors };
  const value = { ...defaultMedia, ...data };
  const db = await getDb();
  await db
    .insert(schema.settings)
    .values({ key: "media", value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
  updateTag(CONTENT_TAG);
  await audit(user, "update", "settings", "media", "Bosh sahifa rasmlari");
  return { ok: true };
}
