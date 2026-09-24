import "server-only";
import { getDb, schema } from "@/db/client";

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

function sniff(buf: Buffer): string | null {
  if (buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (buf.subarray(4, 12).toString("ascii").startsWith("ftypavif")) return "image/avif";
  if (buf.subarray(0, 5).toString("ascii") === "%PDF-") return "application/pdf";
  return null;
}

/**
 * Validates and stores an uploaded file in the database.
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

  const db = await getDb();
  const [row] = await db
    .insert(schema.media)
    .values({ filename, mime: mime!, size: data.length, width, height, data, uploadedBy: userId })
    .returning({ id: schema.media.id });

  return { id: row.id, src: `/files/${row.id}`, filename, mime: mime!, size: data.length, width, height };
}
