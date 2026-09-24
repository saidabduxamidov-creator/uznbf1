import { deleteEntity, saveEntity } from "@/admin/actions/content";
import { ActionButton } from "@/admin/components/Actions";
import { Editor } from "@/admin/components/Editor";
import { Badge, PageHeader } from "@/admin/components/ui";
import { toFormValues } from "@/admin/fields";
import { getRow, publicPath, resolveEntity, titleFor } from "../../shared";

export default async function EditEntityPage({ params }: PageProps<"/admin/content/[entity]/[id]">) {
  const { entity, id } = await params;
  const config = resolveEntity(entity);
  const row = await getRow(config.key, id);
  const doc = { ...row.data, slug: row.slug, published: row.published, featured: row.featured, sortOrder: row.sortOrder, date: row.date ?? row.data?.date };

  return (
    <>
      <PageHeader
        back={{ href: `/admin/content/${config.key}`, label: config.title }}
        title={titleFor(config.key, row.data)}
        actions={
          <>
            {row.published ? <Badge tone="green">Saytda</Badge> : <Badge>Qoralama</Badge>}
            <ActionButton
              action={deleteEntity.bind(null, config.key, row.id)}
              variant="danger"
              confirm={`«${titleFor(config.key, row.data)}» butunlay oʻchirilsinmi?`}
              redirectTo={`/admin/content/${config.key}`}
            >
              Oʻchirish
            </ActionButton>
          </>
        }
      />
      <Editor
        fields={config.fields}
        initial={toFormValues(config.fields, doc)}
        save={saveEntity.bind(null, config.key, row.id)}
        viewHref={row.published ? publicPath(config.key, row.slug) : null}
      />
    </>
  );
}
