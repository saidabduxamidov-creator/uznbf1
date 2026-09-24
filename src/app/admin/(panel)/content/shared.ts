import { desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getDb, schema } from "@/db/client";
import { entities, entityKeys, type EntityKey } from "@/admin/entities";

/* eslint-disable @typescript-eslint/no-explicit-any */
export const tables: Record<EntityKey, any> = {
  competitions: schema.competitions,
  athletes: schema.athletes,
  news: schema.news,
  documents: schema.documents,
  partners: schema.partners,
};

export function resolveEntity(key: string) {
  if (!(entityKeys as readonly string[]).includes(key)) notFound();
  return entities[key as EntityKey];
}

/** Public URL of a record, for "View on site" links. */
export function publicPath(key: EntityKey, slug: string) {
  switch (key) {
    case "competitions":
      return `/uz/competitions/${slug}`;
    case "athletes":
      return `/uz/athletes/${slug}`;
    case "news":
      return `/uz/news/${slug}`;
    case "documents":
      return `/uz/documents#${slug}`;
    case "partners":
      return `/uz#partners`;
  }
}

export async function listRows(key: EntityKey) {
  const db = await getDb();
  const t = tables[key];
  return db.select().from(t).orderBy(desc(t.updatedAt)).limit(500) as Promise<any[]>;
}

export async function getRow(key: EntityKey, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await getDb();
  const t = tables[key];
  const [row] = await db.select().from(t).where(eq(t.id, id));
  if (!row) notFound();
  return row as any;
}

export function titleFor(key: EntityKey, data: Record<string, unknown>) {
  const v = data[entities[key].titleField];
  if (typeof v === "string") return v;
  const o = v as Record<string, string> | null;
  return o?.uz || o?.ru || o?.en || "(nomsiz)";
}
