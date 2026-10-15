import "server-only";
import { eq, isNull } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { getDb, schema } from "@/db/client";
import { CONTENT_TAG } from "@/lib/content";
import { parseVideoUrl } from "@/lib/video";
import { captionCategory, captionTitle, fetchInstagramPreview } from "./instagram";
import { storeUpload } from "./media";

const RETRY_MS = 6 * 3600_000;
let lastRun = 0;

/**
 * Gives Instagram videos without a cover the post's own image. Videos added
 * with `autoTitle` / `autoCategory` (seeded links) also take their title and
 * category from the caption. Runs in the background after a page is sent,
 * at most every few minutes, and retries a failed post after a few hours.
 */
export async function ensureVideoCovers(force = false) {
  if (!force && Date.now() - lastRun < 5 * 60_000) return;
  lastRun = Date.now();

  const db = await getDb();
  const rows = await db.select().from(schema.videos).where(isNull(schema.videos.deletedAt));
  let changed = false;

  for (const row of rows) {
    const data = { ...(row.data as Record<string, unknown>) };
    const source = parseVideoUrl(data.url as string);
    if (source?.platform !== "instagram" || data.cover) continue;
    if (typeof data.coverTriedAt === "number" && Date.now() - data.coverTriedAt < RETRY_MS) continue;

    data.coverTriedAt = Date.now();
    const preview = await fetchInstagramPreview(source.watch);
    if (preview?.caption) {
      if (data.autoTitle) {
        const title = captionTitle(preview.caption);
        data.title = { uz: title, ru: title, en: title };
        delete data.autoTitle;
      }
      if (data.autoCategory) {
        data.category = captionCategory(preview.caption);
        delete data.autoCategory;
      }
    }
    if (preview?.image) {
      try {
        const code = source.watch.split("/").filter(Boolean).pop();
        const file = new File([new Uint8Array(preview.image)], `instagram-${code}.jpg`, { type: "image/jpeg" });
        const stored = await storeUpload(file, "image", null);
        const alt = (data.title as Record<string, string> | undefined) ?? { uz: "", ru: "", en: "" };
        data.cover = { src: stored.src, alt };
        changed = true;
      } catch {
        // Unsupported or broken image: keep the designed placeholder.
      }
    }
    if (preview?.caption) changed = true;
    await db.update(schema.videos).set({ data, updatedAt: new Date() }).where(eq(schema.videos.id, row.id));
  }

  if (changed) {
    try {
      revalidateTag(CONTENT_TAG, "max");
    } catch {
      // Outside a request scope the cache simply expires on its own (1 hour).
    }
  }
}
