import { count, desc } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { actionLabel, entityLabel } from "@/admin/labels";
import { Card, EmptyState, fmtDateTime, PageHeader, Pagination, Table, td, th } from "@/admin/components/ui";
import { getAdminLang, getT } from "@/admin/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("Harakatlar jurnali") };
}
const PER_PAGE = 50;

export default async function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const [t, lang] = await Promise.all([getT(), getAdminLang()]);
  const db = await getDb();
  const [rows, [{ n }]] = await Promise.all([
    db.select().from(schema.auditLog).orderBy(desc(schema.auditLog.createdAt)).limit(PER_PAGE).offset((page - 1) * PER_PAGE),
    db.select({ n: count() }).from(schema.auditLog),
  ]);
  return (
    <>
      <PageHeader title={t("Harakatlar jurnali")} description={t("Admin panelda kim, qachon va nimani oʻzgartirgani.")} />
      <Card>
        {rows.length === 0 ? (
          <EmptyState title={t("Jurnal boʻsh")} />
        ) : (
          <Table>
            <thead>
              <tr>
                <th className={th}>{t("Vaqt")}</th>
                <th className={th}>{t("Foydalanuvchi")}</th>
                <th className={th}>{t("Harakat")}</th>
                <th className={th}>{t("Tafsilot")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className={`${td} whitespace-nowrap text-stone-600`}>{fmtDateTime(r.createdAt)}</td>
                  <td className={td}>{r.userName ?? t("Tizim")}</td>
                  <td className={td}>
                    {lang === "ru"
                      ? `${t(entityLabel[r.entity] ?? r.entity)}: ${t(actionLabel[r.action] ?? r.action)}`
                      : `${t(entityLabel[r.entity] ?? r.entity)} — ${t(actionLabel[r.action] ?? r.action)}`}
                  </td>
                  <td className={`${td} text-stone-600`}>{r.summary ? t(r.summary) : ""}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        <Pagination page={page} pages={Math.ceil(n / PER_PAGE)} hrefFor={(p) => `/admin/activity?page=${p}`} labels={{ prev: t("← Oldingi"), next: t("Keyingi →") }} />
      </Card>
    </>
  );
}
