"use server";

import { and, eq, isNotNull, isNull, ne } from "drizzle-orm";
import { updateTag } from "next/cache";
import { after } from "next/server";
import { getDb, schema } from "@/db/client";
import { CONTENT_TAG } from "@/lib/content";
import { audit } from "@/lib/server/audit";
import { parseVideoUrl } from "@/lib/video";
import { ensureVideoCovers } from "@/lib/server/videoCovers";
import { requireUser } from "@/lib/server/auth";
import { entities, entityKeys, type EntityKey } from "../entities";
import { normalize, slugify, type Values } from "../fields";
import { getT } from "../i18n/server";
import type { ActionResult } from "./result";

/* eslint-disable @typescript-eslint/no-explicit-any */
const tables: Record<EntityKey, any> = {
  competitions: schema.competitions,
  athletes: schema.athletes,
  news: schema.news,
  videos: schema.videos,
  documents: schema.documents,
  partners: schema.partners,
};

function assertKey(key: string): asserts key is EntityKey {
  if (!(entityKeys as readonly string[]).includes(key)) throw new Error("Unknown entity");
}

function titleOf(key: EntityKey, data: Values) {
  const v = data[entities[key].titleField];
  if (typeof v === "string") return v;
  const loc = v as Record<string, string> | null;
  return loc?.uz || loc?.ru || loc?.en || "";
}

/** Splits normalised form data into indexed columns + the JSON document. */
function toRow(key: EntityKey, data: Values, slug: string) {
  const { published, slug: _s, sortOrder, featured, ...doc } = data;
  const base = { slug, published: !!published, updatedAt: new Date() };
  switch (key) {
    case "competitions":
      return { ...base, startDate: (doc.startDate as string) ?? null, featured: !!featured, data: { ...doc, featured: !!featured } };
    case "news":
    case "videos":
      return { ...base, date: (doc.date as string) ?? null, data: doc };
    case "documents":
      return { ...base, sortOrder: (sortOrder as number) ?? 0, data: { ...doc, format: doc.file ? "PDF" : null, languages: doc.languages ?? [] } };
    case "athletes":
    case "partners":
      return { ...base, sortOrder: (sortOrder as number) ?? 0, data: doc };
  }
}

async function uniqueSlug(key: EntityKey, wanted: string, excludeId: string | null) {
  const db = await getDb();
  const table = tables[key];
  let slug = wanted || `${key}-${Date.now().toString(36)}`;
  for (let i = 2; i < 100; i++) {
    const cond = excludeId ? and(eq(table.slug, slug), ne(table.id, excludeId)) : eq(table.slug, slug);
    const [hit] = await db.select({ id: table.id }).from(table).where(cond).limit(1);
    if (!hit) return slug;
    slug = `${wanted}-${i}`;
  }
  return `${wanted}-${Date.now().toString(36)}`;
}

export async function saveEntity(keyRaw: string, id: string | null, input: Values): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const t = await getT();
  assertKey(keyRaw);
  const key = keyRaw;
  const config = entities[key];
  const { data, errors } = normalize(config.fields, input, t);
  if (key === "videos" && data.url && !parseVideoUrl(data.url as string))
    errors.url = t("Bu havoladan video ochib boʻlmaydi. YouTube, Instagram, Telegram yoki Facebook havolasini kiriting.");
  if (Object.keys(errors).length) return { ok: false, error: t("Belgilangan maydonlarni tekshiring."), fieldErrors: errors };

  const title = titleOf(key, data);
  const slug = await uniqueSlug(key, slugify((data.slug as string) || title), id);
  const row = toRow(key, data, slug);
  const db = await getDb();
  const table = tables[key];

  let savedId = id;
  if (id) {
    const res = await db.update(table).set(row).where(eq(table.id, id)).returning({ id: table.id });
    if (!res.length) return { ok: false, error: t("Yozuv topilmadi.") };
  } else {
    const [created] = await db.insert(table).values(row).returning({ id: table.id });
    savedId = created.id;
  }

  // Only one competition can be featured on the homepage at a time.
  if (key === "competitions" && (row as { featured?: boolean }).featured) {
    await db.update(table).set({ featured: false }).where(and(eq(table.featured, true), ne(table.id, savedId)));
  }

  updateTag(CONTENT_TAG);
  // Instagram video without a cover: fetch the post's image after responding.
  if (key === "videos" && !data.cover && parseVideoUrl(data.url as string)?.platform === "instagram") after(() => ensureVideoCovers(true));
  await audit(user, id ? "update" : "create", key, savedId, title);
  return { ok: true, id: savedId! };
}

/** Moves a record to the trash (hidden from the site, restorable for 30 days). */
export async function trashEntity(keyRaw: string, id: string): Promise<ActionResult> {
  const user = await requireUser();
  const t = await getT();
  assertKey(keyRaw);
  const db = await getDb();
  const table = tables[keyRaw];
  const [row] = await db
    .update(table)
    .set({ deletedAt: new Date(), ...(keyRaw === "competitions" ? { featured: false } : {}) })
    .where(and(eq(table.id, id), isNull(table.deletedAt)))
    .returning({ data: table.data });
  if (!row) return { ok: false, error: t("Yozuv topilmadi.") };
  updateTag(CONTENT_TAG);
  await audit(user, "trash", keyRaw, id, titleOf(keyRaw, row.data as Values));
  return { ok: true };
}

export async function restoreEntity(keyRaw: string, id: string): Promise<ActionResult> {
  const user = await requireUser();
  const t = await getT();
  assertKey(keyRaw);
  const db = await getDb();
  const table = tables[keyRaw];
  const [row] = await db
    .update(table)
    .set({ deletedAt: null, updatedAt: new Date() })
    .where(and(eq(table.id, id), isNotNull(table.deletedAt)))
    .returning({ data: table.data });
  if (!row) return { ok: false, error: t("Yozuv topilmadi.") };
  updateTag(CONTENT_TAG);
  await audit(user, "restore", keyRaw, id, titleOf(keyRaw, row.data as Values));
  return { ok: true };
}

/** Permanently deletes a record that is already in the trash (administrators only). */
export async function deleteEntityForever(keyRaw: string, id: string): Promise<ActionResult> {
  const user = await requireUser("admin");
  const t = await getT();
  assertKey(keyRaw);
  const db = await getDb();
  const table = tables[keyRaw];
  const [row] = await db
    .delete(table)
    .where(and(eq(table.id, id), isNotNull(table.deletedAt)))
    .returning({ data: table.data });
  if (!row) return { ok: false, error: t("Yozuv topilmadi.") };
  await audit(user, "delete", keyRaw, id, titleOf(keyRaw, row.data as Values));
  return { ok: true };
}

/** Copies a record as a new draft, e.g. to reuse last year's competition. */
export async function duplicateEntity(keyRaw: string, id: string): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const t = await getT();
  assertKey(keyRaw);
  const db = await getDb();
  const table = tables[keyRaw];
  const [src] = await db.select().from(table).where(eq(table.id, id));
  if (!src) return { ok: false, error: t("Yozuv topilmadi.") };

  const field = entities[keyRaw].titleField;
  const data = structuredClone(src.data) as Values;
  const suffix: Record<string, string> = { uz: " (nusxa)", ru: " (копия)", en: " (copy)" };
  const title = data[field];
  if (typeof title === "string") data[field] = `${title}${suffix.uz}`;
  else if (title && typeof title === "object")
    data[field] = Object.fromEntries(Object.entries(title as Record<string, string>).map(([l, v]) => [l, v ? `${v}${suffix[l] ?? ""}` : v]));
  if (keyRaw === "competitions") data.featured = false;

  const { id: _id, createdAt: _c, deletedAt: _d, ...rest } = src;
  const [created] = await db
    .insert(table)
    .values({
      ...rest,
      data,
      slug: await uniqueSlug(keyRaw, `${src.slug}-copy`, null),
      published: false,
      ...(keyRaw === "competitions" ? { featured: false } : {}),
      updatedAt: new Date(),
    })
    .returning({ id: table.id });
  await audit(user, "create", keyRaw, created.id, titleOf(keyRaw, data));
  return { ok: true, id: created.id };
}

export async function setEntityPublished(keyRaw: string, id: string, published: boolean): Promise<ActionResult> {
  const user = await requireUser();
  assertKey(keyRaw);
  const db = await getDb();
  const table = tables[keyRaw];
  await db.update(table).set({ published, updatedAt: new Date() }).where(eq(table.id, id));
  updateTag(CONTENT_TAG);
  await audit(user, "publish", keyRaw, id, published ? "Eʼlon qilindi" : "Qoralamaga qaytarildi");
  return { ok: true };
}
