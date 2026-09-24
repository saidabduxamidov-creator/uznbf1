import { saveEntity } from "@/admin/actions/content";
import { Editor } from "@/admin/components/Editor";
import { PageHeader } from "@/admin/components/ui";
import { toFormValues } from "@/admin/fields";
import { resolveEntity } from "../../shared";

export default async function NewEntityPage({ params }: PageProps<"/admin/content/[entity]/new">) {
  const { entity } = await params;
  const config = resolveEntity(entity);
  const defaults: Record<string, unknown> = { published: false };
  if (config.key === "news") defaults.date = new Date().toISOString().slice(0, 10);
  if (config.key === "news") defaults.category = "federation";
  if (config.key === "competitions") Object.assign(defaults, { level: "national", status: "announced" });
  if (config.key === "documents") Object.assign(defaults, { kind: "other", official: true, languages: ["uz"] });

  return (
    <>
      <PageHeader back={{ href: `/admin/content/${config.key}`, label: config.title }} title={`Yangi: ${config.singular}`} />
      <Editor
        fields={config.fields}
        initial={toFormValues(config.fields, defaults)}
        save={saveEntity.bind(null, config.key, null)}
        redirectOnCreate={`/admin/content/${config.key}/{id}`}
      />
    </>
  );
}
