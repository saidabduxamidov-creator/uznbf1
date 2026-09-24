import { count, desc } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { actionLabel, entityLabel } from "@/admin/labels";
import { Card, EmptyState, fmtDateTime, PageHeader, Pagination, Table, td, th } from "@/admin/components/ui";

export const metadata = { title: "Harakatlar jurnali" };
const PER_PAGE = 50;

export default async function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const db = await getDb();
  const [rows, [{ n }]] = await Promise.all([
    db.select().from(schema.auditLog).orderBy(desc(schema.auditLog.createdAt)).limit(PER_PAGE).offset((page - 1) * PER_PAGE),
    db.select({ n: count() }).from(schema.auditLog),
  ]);
  return (
    <>
      <PageHeader title="Harakatlar jurnali" description="Admin panelda kim, qachon va nimani oʻzgartirgani." />
      <Card>
        {rows.length === 0 ? (
          <EmptyState title="Jurnal boʻsh" />
        ) : (
          <Table>
            <thead>
              <tr>
                <th className={th}>Vaqt</th>
                <th className={th}>Foydalanuvchi</th>
                <th className={th}>Harakat</th>
                <th className={th}>Tafsilot</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className={`${td} whitespace-nowrap text-stone-600`}>{fmtDateTime(r.createdAt)}</td>
                  <td className={td}>{r.userName ?? "Tizim"}</td>
                  <td className={td}>
                    {entityLabel[r.entity] ?? r.entity} — {actionLabel[r.action] ?? r.action}
                  </td>
                  <td className={`${td} text-stone-600`}>{r.summary ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        <Pagination page={page} pages={Math.ceil(n / PER_PAGE)} hrefFor={(p) => `/admin/activity?page=${p}`} />
      </Card>
    </>
  );
}
