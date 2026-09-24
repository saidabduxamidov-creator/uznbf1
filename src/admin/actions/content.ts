"use server";

import { and, eq, ne } from "drizzle-orm";
import { updateTag } from "next/cache";
import { getDb, schema } from "@/db/client";
import { CONTENT_TAG } from "@/lib/content";
import { audit } from "@/lib/server/audit";
import { requireUser } from "@/lib/server/auth";
import { entities, entityKeys, type EntityKey } from "../entities";
import { normalize, slugify, type Values } from "../fields";
import type { ActionResult } from "./result";

/* eslint-disable @typescript-eslint/no-explicit-any */
const tables: Record<EntityKey, any> = {
  competitions: schema.competitions,
  athletes: schema.athletes,
  news: schema.news,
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
  assertKey(keyRaw);
  const key = keyRaw;
  const config = entities[key];
  const { data, errors } = normalize(config.fields, input);
  if (Object.keys(errors).length) return { ok: false, error: "Belgilangan maydonlarni tekshiring.", fieldErrors: errors };

  const title = titleOf(key, data);
  const slug = await uniqueSlug(key, slugify((data.slug as string) || title), id);
  const row = toRow(key, data, slug);
  const db = await getDb();
  const table = tables[key];

  let savedId = id;
  if (id) {
    const res = await db.update(table).set(row).where(eq(table.id, id)).returning({ id: table.id });
    if (!res.length) return { ok: false, error: "Yozuv topilmadi." };
  } else {
    const [created] = await db.insert(table).values(row).returning({ id: table.id });
    savedId = created.id;
  }

  updateTag(CONTENT_TAG);
  await audit(user, id ? "update" : "create", key, savedId, title);
  return { ok: true, id: savedId! };
}

export async function deleteEntity(keyRaw: string, id: string): Promise<ActionResult> {
  const user = await requireUser();
  assertKey(keyRaw);
  const db = await getDb();
  const table = tables[keyRaw];
  const [row] = await db.delete(table).where(eq(table.id, id)).returning({ data: table.data });
  if (!row) return { ok: false, error: "Yozuv topilmadi." };
  updateTag(CONTENT_TAG);
  await audit(user, "delete", keyRaw, id, titleOf(keyRaw, row.data as Values));
  return { ok: true };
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
