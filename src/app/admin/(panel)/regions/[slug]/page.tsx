import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import type { Region } from "@/content/types";
import { saveRegion } from "@/admin/actions/structure";
import { Editor } from "@/admin/components/Editor";
import { PageHeader } from "@/admin/components/ui";
import { regionFields } from "@/admin/entities";
import { toFormValues } from "@/admin/fields";
import { getAdminLang, getT } from "@/admin/i18n/server";

export default async function EditRegion({ params }: PageProps<"/admin/regions/[slug]">) {
  const { slug } = await params;
  const [t, lang] = await Promise.all([getT(), getAdminLang()]);
  const db = await getDb();
  const [row] = await db.select().from(schema.regions).where(eq(schema.regions.slug, slug));
  if (!row) notFound();
  const d = row.data as Region;
  const b = d.branch;
  const doc = {
    established: !!b,
    representative: b?.representative ?? null,
    clubs: b?.clubs ?? null,
    athletes: b?.athletes ?? null,
    events: b?.events ?? null,
    phone: b?.contact?.phone ?? null,
    email: b?.contact?.email ?? null,
    address: b?.contact?.address ?? null,
  };
  return (
    <>
      <PageHeader back={{ href: "/admin/regions", label: t("Hududlar") }} title={d.name[lang]} description={t("Maʼmuriy markaz: {c}", { c: d.center[lang] })} />
      <Editor fields={regionFields} initial={toFormValues(regionFields, doc)} save={saveRegion.bind(null, slug)} viewHref={`/uz/regions/${slug}`} />
    </>
  );
}
