import { deleteEntityForever, duplicateEntity, restoreEntity, saveEntity, trashEntity } from "@/admin/actions/content";
import { ActionButton } from "@/admin/components/Actions";
import { Editor } from "@/admin/components/Editor";
import { Badge, PageHeader } from "@/admin/components/ui";
import { toFormValues } from "@/admin/fields";
import { getT } from "@/admin/i18n/server";
import { requireUser } from "@/lib/server/auth";
import { getRow, previewPath, publicPath, resolveEntity, titleFor, TRASH_DAYS } from "../../shared";

export async function generateMetadata({ params }: PageProps<"/admin/content/[entity]/[id]">) {
  const config = resolveEntity((await params).entity);
  return { title: (await getT())(config.singular) };
}

export default async function EditEntityPage({ params }: PageProps<"/admin/content/[entity]/[id]">) {
  const user = await requireUser();
  const t = await getT();
  const { entity, id } = await params;
  const config = resolveEntity(entity);
  const row = await getRow(config.key, id);
  const doc = { ...row.data, slug: row.slug, published: row.published, featured: row.featured, sortOrder: row.sortOrder, date: row.date ?? row.data?.date };
  const title = titleFor(config.key, row.data, t("(nomsiz)"));
  const back = `/admin/content/${config.key}`;
  const trashed = !!row.deletedAt;

  return (
    <>
      <PageHeader
        back={{ href: trashed ? `${back}?tab=trash` : back, label: t(config.title) }}
        title={title}
        actions={
          <>
            {trashed ? <Badge tone="red">{t("Savatda")}</Badge> : row.published ? <Badge tone="green">{t("Saytda")}</Badge> : <Badge>{t("Qoralama")}</Badge>}
            {!trashed && (config.key === "news" || config.key === "competitions") && (
              <ActionButton action={duplicateEntity.bind(null, config.key, row.id)} redirectTo={`${back}/{id}`}>
                {t("Nusxa olish")}
              </ActionButton>
            )}
            {!trashed && (
              <ActionButton action={trashEntity.bind(null, config.key, row.id)} variant="danger" confirm={t("«{title}» savatga oʻtkazilsinmi?", { title })} redirectTo={back}>
                {t("Oʻchirish")}
              </ActionButton>
            )}
          </>
        }
      />
      {trashed && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-crimson-500/30 bg-crimson-500/5 px-4 py-3 text-[14px] text-crimson-500">
          <span>{t("Bu yozuv savatda: saytda koʻrinmaydi va {n} kundan keyin butunlay oʻchiriladi.", { n: TRASH_DAYS })}</span>
          <span className="flex gap-2">
            <ActionButton action={restoreEntity.bind(null, config.key, row.id)} variant="secondary">
              {t("Savatdan qaytarish")}
            </ActionButton>
            {user.role === "admin" && (
              <ActionButton
                action={deleteEntityForever.bind(null, config.key, row.id)}
                variant="danger"
                confirm={t("«{title}» butunlay oʻchirilsinmi? Bu amalni qaytarib boʻlmaydi.", { title })}
                redirectTo={`${back}?tab=trash`}
              >
                {t("Butunlay oʻchirish")}
              </ActionButton>
            )}
          </span>
        </div>
      )}
      <Editor
        fields={config.fields}
        initial={toFormValues(config.fields, doc)}
        save={saveEntity.bind(null, config.key, row.id)}
        viewHref={row.published && !trashed ? publicPath(config.key, row.slug) : null}
        previewHref={trashed ? null : previewPath(config.key, row.id)}
      />
    </>
  );
}
