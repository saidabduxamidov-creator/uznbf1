import Link from "next/link";
import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import type { Region } from "@/content/types";
import { Badge, Card, PageHeader, Table, td, th } from "@/admin/components/ui";
import { getAdminLang, getT } from "@/admin/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("Hududlar") };
}

export default async function RegionsAdmin() {
  const [t, lang] = await Promise.all([getT(), getAdminLang()]);
  const db = await getDb();
  const rows = await db.select().from(schema.regions).orderBy(asc(schema.regions.sortOrder));
  return (
    <>
      <PageHeader title={t("Hududlar")} description={t("14 ta hudud. Hududiy boʻlinma tashkil etilganda uning vakili va aloqa maʼlumotlarini kiriting.")} />
      <Card>
        <Table>
          <thead>
            <tr>
              <th className={th}>{t("Hudud")}</th>
              <th className={th}>{t("Vakil")}</th>
              <th className={th}>{t("Holati")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const d = r.data as Region;
              return (
                <tr key={r.slug} className="hover:bg-ink-950/[0.02]">
                  <td className={td}>
                    <Link href={`/admin/regions/${r.slug}`} className="font-semibold hover:text-azure-700">
                      {d.name[lang]}
                    </Link>
                  </td>
                  <td className={td}>{d.branch?.representative?.[lang] || d.branch?.representative?.uz || "—"}</td>
                  <td className={td}>{d.branch ? <Badge tone="green">{t("Boʻlinma bor")}</Badge> : <Badge>{t("Tez orada")}</Badge>}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
