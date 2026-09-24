import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db/client";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Serves uploaded images and documents. Files are immutable, so they are cached for a year. */
export async function GET(request: Request, ctx: RouteContext<"/files/[id]">) {
  const { id } = await ctx.params;
  if (!UUID.test(id)) return new Response("Not found", { status: 404 });

  const db = await getDb();
  const [file] = await db
    .select({ data: schema.media.data, mime: schema.media.mime, filename: schema.media.filename })
    .from(schema.media)
    .where(eq(schema.media.id, id))
    .limit(1);
  if (!file) return new Response("Not found", { status: 404 });

  const download = new URL(request.url).searchParams.has("download");
  return new Response(new Uint8Array(file.data), {
    headers: {
      "content-type": file.mime,
      "content-length": String(file.data.length),
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
      "content-disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
    },
  });
}
