import { and, asc, count, desc, eq, isNotNull, isNull, lt, sql, type SQL } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getDb, schema } from "@/db/client";
import { entities, entityKeys, type EntityKey } from "@/admin/entities";

/* eslint-disable @typescript-eslint/no-explicit-any */
export const tables: Record<EntityKey, any> = {
  competitions: schema.competitions,
  athletes: schema.athletes,
  news: schema.news,
  videos: schema.videos,
  documents: schema.documents,
  partners: schema.partners,
};

/** Trashed records are removed for good after this many days. */
export const TRASH_DAYS = 30;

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
    case "videos":
      return `/uz/media#${slug}`;
    case "documents":
      return `/uz/documents#${slug}`;
    case "partners":
      return `/uz#partners`;
  }
}

/** Draft preview on the real site (records that have their own page). */
export function previewPath(key: EntityKey, id: string) {
  return key === "news" || key === "competitions" || key === "athletes" ? `/admin/preview?entity=${key}&id=${id}` : null;
}

/** Image field shown as a thumbnail in lists. */
export const thumbField: Partial<Record<EntityKey, string>> = { news: "image", competitions: "image", athletes: "portrait", partners: "logo", videos: "cover" };

export type ListTab = "all" | "published" | "drafts" | "trash";
export const PER_PAGE = 20;

export async function listRows(key: EntityKey, opts: { tab: ListTab; q: string; page: number }) {
  const db = await getDb();
  const t = tables[key];
  await purgeExpiredTrash(key);

  const conds: SQL[] = [opts.tab === "trash" ? isNotNull(t.deletedAt) : isNull(t.deletedAt)];
  if (opts.tab === "published") conds.push(eq(t.published, true));
  if (opts.tab === "drafts") conds.push(eq(t.published, false));
  if (opts.q) {
    const pattern = `%${opts.q.replace(/[%_\\]/g, "\\$&")}%`;
    conds.push(sql`((${t.data} -> ${entities[key].titleField})::text ILIKE ${pattern} OR ${t.slug} ILIKE ${pattern})`);
  }
  const where = and(...conds);
  const order =
    opts.tab === "trash"
      ? [desc(t.deletedAt)]
      : key === "news" || key === "videos"
        ? [sql`${t.date} DESC NULLS LAST`, desc(t.createdAt)]
        : key === "competitions"
          ? [sql`${t.startDate} DESC NULLS LAST`, desc(t.createdAt)]
          : [asc(t.sortOrder), desc(t.updatedAt)];

  const [rows, [{ n }], counts] = await Promise.all([
    db.select().from(t).where(where).orderBy(...order).limit(PER_PAGE).offset((opts.page - 1) * PER_PAGE) as Promise<any[]>,
    db.select({ n: count() }).from(t).where(where),
    db
      .select({
        live: sql<number>`count(*) filter (where ${t.deletedAt} is null)::int`,
        published: sql<number>`count(*) filter (where ${t.deletedAt} is null and ${t.published})::int`,
        trash: sql<number>`count(*) filter (where ${t.deletedAt} is not null)::int`,
      })
      .from(t),
  ]);
  const c = counts[0];
  return { rows, total: n, counts: { all: c.live, published: c.published, drafts: c.live - c.published, trash: c.trash } };
}

async function purgeExpiredTrash(key: EntityKey) {
  const db = await getDb();
  const t = tables[key];
  await db.delete(t).where(and(isNotNull(t.deletedAt), lt(t.deletedAt, new Date(Date.now() - TRASH_DAYS * 86400_000))));
}

export async function getRow(key: EntityKey, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await getDb();
  const t = tables[key];
  const [row] = await db.select().from(t).where(eq(t.id, id));
  if (!row) notFound();
  return row as any;
}

export function titleFor(key: EntityKey, data: Record<string, unknown>, fallback: string) {
  const v = data[entities[key].titleField];
  if (typeof v === "string") return v || fallback;
  const o = v as Record<string, string> | null;
  return o?.uz || o?.ru || o?.en || fallback;
}
