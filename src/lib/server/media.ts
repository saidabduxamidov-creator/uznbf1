import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { eq, inArray } from "drizzle-orm";
import { getDb, isServerless, schema } from "@/db/client";
import { defaultMedia } from "@/content/media";

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 12 * 1024 * 1024;

export type UploadKind = "image" | "document";

export interface StoredFile {
  id: string;
  src: string;
  filename: string;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
}

/* ------------------------------------------------------------- Storage */

/**
 * Where uploaded bytes are kept.
 * - "disk" (default): files under MEDIA_DIR (default `.data/uploads`) — fast,
 *   keeps the database small. For a laptop, VPS or any server with a disk.
 * - "database": bytes stored in PostgreSQL — for serverless hosts without a
 *   persistent disk (chosen automatically on Vercel and Netlify).
 * Files already stored keep working when the setting changes.
 */
export function storageDriver(): "disk" | "database" {
  const v = process.env.MEDIA_STORAGE;
  if (v === "disk" || v === "database") return v;
  return isServerless() ? "database" : "disk";
}

// Runtime data directory: excluded from build-time file tracing (turbopackIgnore).
const mediaDir = () => path.resolve(/* turbopackIgnore: true */ process.env.MEDIA_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), ".data", "uploads"));

/** Absolute path of a stored file; refuses anything outside MEDIA_DIR. */
function diskPath(relative: string) {
  const root = mediaDir();
  const full = path.resolve(root, relative);
  if (!full.startsWith(root + path.sep)) throw new Error("invalid-path");
  return full;
}

const EXT: Record<string, string> = { "image/webp": "webp", "application/pdf": "pdf" };

function sniff(buf: Buffer): string | null {
  if (buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (buf.subarray(4, 12).toString("ascii").startsWith("ftypavif")) return "image/avif";
  if (buf.subarray(0, 5).toString("ascii") === "%PDF-") return "application/pdf";
  return null;
}

/**
 * Validates and stores an uploaded file.
 * Images are auto-rotated, limited to 2400px and re-encoded as WebP
 * (strips EXIF/GPS metadata). Documents must be PDF.
 */
export async function storeUpload(file: File, kind: UploadKind, userId: string | null): Promise<StoredFile> {
  const input = Buffer.from(await file.arrayBuffer());
  const detected = sniff(input);

  let data = input;
  let mime = detected;
  let width: number | null = null;
  let height: number | null = null;
  let filename = file.name.replace(/[^\p{L}\p{N}._ -]+/gu, "_").slice(0, 120) || "file";

  if (kind === "image") {
    if (!detected || !detected.startsWith("image/")) throw new Error("unsupported-type");
    if (input.length > MAX_IMAGE_BYTES) throw new Error("too-large");
    const sharp = (await import("sharp")).default;
    const out = await sharp(input)
      .rotate()
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer({ resolveWithObject: true });
    data = out.data;
    mime = "image/webp";
    width = out.info.width;
    height = out.info.height;
    filename = filename.replace(/\.[a-z0-9]+$/i, "") + ".webp";
  } else {
    if (detected !== "application/pdf") throw new Error("unsupported-type");
    if (input.length > MAX_DOCUMENT_BYTES) throw new Error("too-large");
  }

  const id = randomUUID();
  let storagePath: string | null = null;
  if (storageDriver() === "disk") {
    const month = new Date().toISOString().slice(0, 7).replace("-", "/");
    storagePath = `${month}/${id}.${EXT[mime!]}`;
    const full = diskPath(storagePath);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, data);
  }

  const db = await getDb();
  try {
    await db.insert(schema.media).values({
      id,
      filename,
      mime: mime!,
      size: data.length,
      width,
      height,
      data: storagePath ? null : data,
      storagePath,
      uploadedBy: userId,
    });
  } catch (err) {
    if (storagePath) await unlink(diskPath(storagePath)).catch(() => {});
    throw err;
  }

  return { id, src: `/files/${id}`, filename, mime: mime!, size: data.length, width, height };
}

/** Reads a stored file, or null when it does not exist. */
export async function readMedia(id: string) {
  const db = await getDb();
  const [row] = await db
    .select({ data: schema.media.data, storagePath: schema.media.storagePath, mime: schema.media.mime, filename: schema.media.filename })
    .from(schema.media)
    .where(eq(schema.media.id, id))
    .limit(1);
  if (!row) return null;
  if (row.storagePath) {
    try {
      return { mime: row.mime, filename: row.filename, bytes: await readFile(diskPath(row.storagePath)) };
    } catch {
      console.error(`[media] file missing on disk: ${row.storagePath}`);
      return null;
    }
  }
  return row.data ? { mime: row.mime, filename: row.filename, bytes: row.data } : null;
}

/** Deletes files (database rows and bytes on disk). */
export async function deleteMedia(ids: string[]) {
  if (!ids.length) return [];
  const db = await getDb();
  const rows = await db
    .delete(schema.media)
    .where(inArray(schema.media.id, ids))
    .returning({ id: schema.media.id, filename: schema.media.filename, storagePath: schema.media.storagePath });
  await Promise.all(rows.map((r) => (r.storagePath ? unlink(diskPath(r.storagePath)).catch(() => {}) : null)));
  return rows;
}

/* --------------------------------------------------------------- Usage */

export interface MediaUsage {
  entity: string;
  title: string;
  href: string;
  trashed?: boolean;
}

const FILE_REF = /\/files\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/gi;

const localizedTitle = (v: unknown) => {
  if (typeof v === "string") return v;
  const o = v as Record<string, string> | null;
  return o?.uz || o?.ru || o?.en || "";
};

/**
 * Where each file is referenced (content, leadership, settings), so files
 * that are in use cannot be deleted by accident. Content volume is small, so
 * scanning the JSON documents is simple and always accurate.
 */
export async function getMediaUsage(): Promise<Map<string, MediaUsage[]>> {
  const db = await getDb();
  const s = schema;
  const [news, competitions, athletes, documents, partners, videos, leaders, settings] = await Promise.all([
    db.select({ id: s.news.id, data: s.news.data, deletedAt: s.news.deletedAt }).from(s.news),
    db.select({ id: s.competitions.id, data: s.competitions.data, deletedAt: s.competitions.deletedAt }).from(s.competitions),
    db.select({ id: s.athletes.id, data: s.athletes.data, deletedAt: s.athletes.deletedAt }).from(s.athletes),
    db.select({ id: s.documents.id, data: s.documents.data, deletedAt: s.documents.deletedAt }).from(s.documents),
    db.select({ id: s.partners.id, data: s.partners.data, deletedAt: s.partners.deletedAt }).from(s.partners),
    db.select({ id: s.videos.id, data: s.videos.data, deletedAt: s.videos.deletedAt }).from(s.videos),
    db.select({ slug: s.leaders.slug, data: s.leaders.data }).from(s.leaders),
    db.select({ key: s.settings.key, value: s.settings.value }).from(s.settings),
  ]);

  const usage = new Map<string, MediaUsage[]>();
  const add = (json: unknown, use: MediaUsage) => {
    for (const m of JSON.stringify(json ?? null).matchAll(FILE_REF)) {
      const id = m[1].toLowerCase();
      const list = usage.get(id) ?? [];
      if (!list.some((u) => u.href === use.href)) list.push(use);
      usage.set(id, list);
    }
  };
  const titleFields = { news: "title", competitions: "name", athletes: "name", documents: "title", partners: "name", videos: "title" };
  const content = { news, competitions, athletes, documents, partners, videos };
  for (const [entity, rows] of Object.entries(content)) {
    const field = titleFields[entity as keyof typeof titleFields];
    for (const r of rows) {
      const title = localizedTitle((r.data as Record<string, unknown>)?.[field]);
      add(r.data, { entity, title, href: `/admin/content/${entity}/${r.id}`, trashed: !!r.deletedAt });
    }
  }
  for (const r of leaders) {
    const d = r.data as Record<string, unknown>;
    add(d, { entity: "leadership", title: localizedTitle(d.name) || localizedTitle(d.title), href: `/admin/leadership/${r.slug}` });
  }
  for (const r of settings) {
    const media = r.key === "media";
    // Settings may still hold photos of removed homepage slots; only current slots count.
    if (media) r.value = Object.fromEntries(Object.keys(defaultMedia).map((k) => [k, (r.value as Record<string, unknown>)?.[k] ?? null]));
    add(r.value, { entity: "settings", title: media ? "Bosh sahifa rasmlari" : "Tashkilot maʼlumotlari", href: media ? "/admin/settings?tab=media" : "/admin/settings" });
  }
  return usage;
}
