import Link from "next/link";
import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import type { Region } from "@/content/types";
import { Badge, Card, PageHeader, Table, td, th } from "@/admin/components/ui";

export const metadata = { title: "Hududlar" };

export default async function RegionsAdmin() {
  const db = await getDb();
  const rows = await db.select().from(schema.regions).orderBy(asc(schema.regions.sortOrder));
  return (
    <>
      <PageHeader title="Hududlar" description="14 ta hudud. Hududiy boʻlinma tashkil etilganda uning vakili va aloqa maʼlumotlarini kiriting." />
      <Card>
        <Table>
          <thead>
            <tr>
              <th className={th}>Hudud</th>
              <th className={th}>Vakil</th>
              <th className={th}>Holati</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const d = r.data as Region;
              return (
                <tr key={r.slug} className="hover:bg-ink-950/[0.02]">
                  <td className={td}>
                    <Link href={`/admin/regions/${r.slug}`} className="font-semibold hover:text-azure-700">
                      {d.name.uz}
                    </Link>
                  </td>
                  <td className={td}>{d.branch?.representative?.uz ?? "—"}</td>
                  <td className={td}>{d.branch ? <Badge tone="green">Boʻlinma bor</Badge> : <Badge>Tez orada</Badge>}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
