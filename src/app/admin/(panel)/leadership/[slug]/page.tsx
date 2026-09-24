import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import type { Leader } from "@/content/types";
import { saveLeader } from "@/admin/actions/structure";
import { Editor } from "@/admin/components/Editor";
import { PageHeader } from "@/admin/components/ui";
import { leaderFields } from "@/admin/entities";
import { toFormValues } from "@/admin/fields";
import { getAdminLang, getT } from "@/admin/i18n/server";

export default async function EditLeader({ params }: PageProps<"/admin/leadership/[slug]">) {
  const { slug } = await params;
  const [t, lang] = await Promise.all([getT(), getAdminLang()]);
  const db = await getDb();
  const [row] = await db.select().from(schema.leaders).where(eq(schema.leaders.slug, slug));
  if (!row) notFound();
  const d = row.data as Leader;
  const doc = { ...d, published: row.published, gallery: (d.gallery ?? []).map((image) => ({ image })) };

  return (
    <>
      <PageHeader
        back={{ href: "/admin/leadership", label: t("Rahbariyat") }}
        title={d.title[lang] || d.title.uz}
        description={t("Faqat toʻldirilgan maydonlar saytda koʻrsatiladi. Boʻsh qoldirilganlari yashirinadi.")}
      />
      <Editor
        fields={leaderFields}
        initial={toFormValues(leaderFields, doc as never)}
        save={saveLeader.bind(null, slug)}
        viewHref={row.published ? `/uz/leadership/${slug}` : "/uz#leadership"}
        previewHref={`/admin/preview?entity=leadership&id=${slug}`}
      />
    </>
  );
}
