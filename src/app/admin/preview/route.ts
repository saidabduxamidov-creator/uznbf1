import { eq } from "drizzle-orm";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, schema } from "@/db/client";
import { isLocale } from "@/i18n/config";
import { getSessionUser } from "@/lib/server/auth";

const UUID = /^[0-9a-f-]{36}$/i;

/**
 * "Preview" button in the Admin editor: turns on Draft Mode for this browser
 * and opens the record on the public site, including unpublished drafts.
 * Only signed-in admins get here, and the target path is built from the
 * database record (never from the query string).
 */
export async function GET(request: Request) {
  if (!(await getSessionUser())) redirect("/admin/login");
  const sp = new URL(request.url).searchParams;
  const entity = sp.get("entity");
  const id = sp.get("id") ?? "";
  const locale = isLocale(sp.get("locale")) ? sp.get("locale")! : "uz";
  const db = await getDb();

  let path: string | null = null;
  if (entity === "leadership") {
    const [row] = await db.select({ slug: schema.leaders.slug }).from(schema.leaders).where(eq(schema.leaders.slug, id));
    if (row) path = `/${locale}/leadership/${row.slug}`;
  } else if (UUID.test(id) && (entity === "news" || entity === "competitions" || entity === "athletes")) {
    const t = schema[entity] as typeof schema.news;
    const [row] = await db.select({ slug: t.slug }).from(t).where(eq(t.id, id));
    if (row) path = `/${locale}/${entity}/${row.slug}`;
  }
  if (!path) return new Response("Not found", { status: 404 });

  (await draftMode()).enable();
  redirect(path);
}
