"use server";

import { audit } from "@/lib/server/audit";
import { requireUser } from "@/lib/server/auth";
import { storeUpload, type UploadKind } from "@/lib/server/media";

export type UploadResult =
  | { ok: true; src: string; filename: string; width: number | null; height: number | null }
  | { ok: false; error: string };

const messages: Record<string, string> = {
  "unsupported-type": "Bu turdagi fayl qabul qilinmaydi. Rasm: JPG, PNG, WebP. Hujjat: PDF.",
  "too-large": "Fayl juda katta.",
};

export async function uploadFile(formData: FormData): Promise<UploadResult> {
  const user = await requireUser();
  const file = formData.get("file");
  const kind = formData.get("kind") === "document" ? "document" : ("image" as UploadKind);
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Fayl tanlanmagan." };
  try {
    const stored = await storeUpload(file, kind, user.id);
    await audit(user, "upload", "media", stored.id, stored.filename);
    return { ok: true, src: stored.src, filename: stored.filename, width: stored.width, height: stored.height };
  } catch (err) {
    const code = err instanceof Error ? err.message : "";
    if (!messages[code]) console.error("[upload]", err);
    return { ok: false, error: messages[code] ?? "Faylni yuklab boʻlmadi. Qaytadan urinib koʻring." };
  }
}
