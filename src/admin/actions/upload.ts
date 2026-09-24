"use server";

import { and, count, desc, eq, ilike, like, notInArray, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { audit } from "@/lib/server/audit";
import { requireUser } from "@/lib/server/auth";
import { deleteMedia, getMediaUsage, storeUpload, type UploadKind } from "@/lib/server/media";
import { getT } from "../i18n/server";
import type { ActionResult } from "./result";

export type UploadResult =
  | { ok: true; id: string; src: string; filename: string; mime: string; width: number | null; height: number | null }
  | { ok: false; error: string };

export async function uploadFile(formData: FormData): Promise<UploadResult> {
  const user = await requireUser();
  const t = await getT();
  const file = formData.get("file");
  const kind = formData.get("kind") === "document" ? "document" : ("image" as UploadKind);
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: t("Fayl tanlanmagan.") };
  try {
    const stored = await storeUpload(file, kind, user.id);
    await audit(user, "upload", "media", stored.id, stored.filename);
    return { ok: true, id: stored.id, src: stored.src, filename: stored.filename, mime: stored.mime, width: stored.width, height: stored.height };
  } catch (err) {
    const code = err instanceof Error ? err.message : "";
    const messages: Record<string, string> = {
      "unsupported-type": t("Bu turdagi fayl qabul qilinmaydi. Rasm: JPG, PNG, WebP. Hujjat: PDF."),
      "too-large": t("Fayl juda katta."),
    };
    if (!messages[code]) console.error("[upload]", err);
    return { ok: false, error: messages[code] ?? t("Faylni yuklab boʻlmadi. Qaytadan urinib koʻring.") };
  }
}

/* -------------------------------------------------------------- Library */

export interface MediaItem {
  id: string;
  src: string;
  filename: string;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
  createdAt: string;
}

export type MediaFilter = "all" | "image" | "document" | "unused";
const PER_PAGE = 30;

/** Paged file list for the library page and the picker (never loads file bytes). */
export async function listMedia(opts: { q?: string; page?: number; filter?: MediaFilter }): Promise<{ items: MediaItem[]; total: number; perPage: number }> {
  await requireUser();
  const m = schema.media;
  const conds: SQL[] = [];
  if (opts.filter === "image") conds.push(like(m.mime, "image/%"));
  if (opts.filter === "document") conds.push(eq(m.mime, "application/pdf"));
  if (opts.filter === "unused") {
    const used = [...(await getMediaUsage()).keys()];
    if (used.length) conds.push(notInArray(m.id, used));
  }
  const q = opts.q?.trim().slice(0, 100);
  if (q) conds.push(ilike(m.filename, `%${q.replace(/[%_\\]/g, "\\$&")}%`));
  const where = conds.length ? and(...conds) : undefined;
  const page = Math.max(1, Math.floor(opts.page ?? 1));

  const db = await getDb();
  const [rows, [{ n }]] = await Promise.all([
    db
      .select({ id: m.id, filename: m.filename, mime: m.mime, size: m.size, width: m.width, height: m.height, createdAt: m.createdAt })
      .from(m)
      .where(where)
      .orderBy(desc(m.createdAt))
      .limit(PER_PAGE)
      .offset((page - 1) * PER_PAGE),
    db.select({ n: count() }).from(m).where(where),
  ]);
  return {
    items: rows.map((r) => ({ ...r, src: `/files/${r.id}`, createdAt: r.createdAt.toISOString() })),
    total: n,
    perPage: PER_PAGE,
  };
}

/** Deletes a file that is not used anywhere on the site. */
export async function deleteMediaFile(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const t = await getT();
  const used = (await getMediaUsage()).get(id.toLowerCase());
  if (used?.length) {
    return { ok: false, error: t("Fayl ishlatilmoqda: {where}. Avval u yerdan olib tashlang.", { where: used.map((u) => u.title || u.entity).join(", ") }) };
  }
  const [row] = await deleteMedia([id]);
  if (!row) return { ok: false, error: t("Fayl topilmadi.") };
  await audit(user, "delete", "media", id, row.filename);
  return { ok: true };
}
