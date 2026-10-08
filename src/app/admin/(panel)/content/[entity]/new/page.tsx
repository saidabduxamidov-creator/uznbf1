import { saveEntity } from "@/admin/actions/content";
import { Editor } from "@/admin/components/Editor";
import { PageHeader } from "@/admin/components/ui";
import { toFormValues } from "@/admin/fields";
import { getT } from "@/admin/i18n/server";
import { resolveEntity } from "../../shared";

export async function generateMetadata({ params }: PageProps<"/admin/content/[entity]/new">) {
  const config = resolveEntity((await params).entity);
  const t = await getT();
  return { title: t("Yangi: {x}", { x: t(config.singular) }) };
}

export default async function NewEntityPage({ params }: PageProps<"/admin/content/[entity]/new">) {
  const t = await getT();
  const { entity } = await params;
  const config = resolveEntity(entity);
  const defaults: Record<string, unknown> = { published: false };
  if (config.key === "news") Object.assign(defaults, { date: new Date().toISOString().slice(0, 10), category: "federation" });
  if (config.key === "competitions") Object.assign(defaults, { level: "national", status: "announced" });
  if (config.key === "documents") Object.assign(defaults, { kind: "other", official: true, languages: ["uz"] });
  if (config.key === "videos") Object.assign(defaults, { date: new Date().toISOString().slice(0, 10), category: "competitions" });

  return (
    <>
      <PageHeader back={{ href: `/admin/content/${config.key}`, label: t(config.title) }} title={t("Yangi: {x}", { x: t(config.singular) })} />
      <Editor
        fields={config.fields}
        initial={toFormValues(config.fields, defaults)}
        save={saveEntity.bind(null, config.key, null)}
        redirectOnCreate={`/admin/content/${config.key}/{id}`}
      />
    </>
  );
}
