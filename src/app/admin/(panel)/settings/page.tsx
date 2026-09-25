import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { defaultMedia } from "@/content/media";
import { defaultOrganization, type OrganizationSettings } from "@/content/organization";
import { saveMediaSlots, saveOrganization } from "@/admin/actions/structure";
import { Editor } from "@/admin/components/Editor";
import { FilterTabs, PageHeader } from "@/admin/components/ui";
import { mediaFields, organizationFields } from "@/admin/entities";
import { toFormValues } from "@/admin/fields";
import { getT } from "@/admin/i18n/server";
import { requireUser } from "@/lib/server/auth";

export async function generateMetadata() {
  return { title: (await getT())("Sozlamalar") };
}

export default async function SettingsPage({ searchParams }: PageProps<"/admin/settings">) {
  await requireUser("admin");
  const t = await getT();
  const tab = (await searchParams).tab === "media" ? "media" : "organization";
  const db = await getDb();
  const rows = await db.select().from(schema.settings).where(eq(schema.settings.key, tab));
  const value = rows[0]?.value as Record<string, unknown> | undefined;

  return (
    <>
      <PageHeader title={t("Sozlamalar")} description={t("Saytdagi rasmiy maʼlumotlar va bosh sahifa rasmlari.")} />
      <div className="mb-6 border border-ink-950/10 bg-white">
        <FilterTabs
          items={[
            { label: t("Tashkilot maʼlumotlari"), href: "/admin/settings", active: tab === "organization" },
            { label: t("Bosh sahifa rasmlari"), href: "/admin/settings?tab=media", active: tab === "media" },
          ]}
        />
      </div>
      {tab === "organization" ? (
        <Editor
          key="org"
          fields={organizationFields}
          initial={toFormValues(organizationFields, (() => {
            const o = { ...defaultOrganization, ...(value as Partial<OrganizationSettings>) };
            return { ...o, ...o.social };
          })())}
          save={saveOrganization}
          viewHref="/uz/contact"
        />
      ) : (
        <Editor key="media" fields={mediaFields} initial={toFormValues(mediaFields, { ...defaultMedia, hero: value?.hero ?? null })} save={saveMediaSlots} viewHref="/uz" />
      )}
    </>
  );
}
