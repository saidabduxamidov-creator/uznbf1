import Link from "next/link";
import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { appStatus, regionName, typeLabel } from "@/admin/labels";
import { Badge, Card, EmptyState, FilterTabs, fmtDateTime, PageHeader, Pagination, SearchForm, Table, td, th } from "@/admin/components/ui";
import { getAdminLang, getT } from "@/admin/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("Arizalar") };
}
const PER_PAGE = 25;

export default async function ApplicationsPage({ searchParams }: PageProps<"/admin/applications">) {
  const sp = await searchParams;
  const [t, lang] = await Promise.all([getT(), getAdminLang()]);
  const status = typeof sp.status === "string" && sp.status in appStatus ? sp.status : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const db = await getDb();
  const tb = schema.applications;

  const conds: SQL[] = [];
  if (status) conds.push(eq(tb.status, status as never));
  if (q) conds.push(or(ilike(tb.name, `%${q}%`), ilike(tb.email, `%${q}%`), ilike(tb.phone, `%${q}%`), ilike(tb.reference, `%${q}%`))!);
  const where = conds.length ? and(...conds) : undefined;

  const [rows, [{ n }], counts] = await Promise.all([
    db.select().from(tb).where(where).orderBy(desc(tb.createdAt)).limit(PER_PAGE).offset((page - 1) * PER_PAGE),
    db.select({ n: count() }).from(tb).where(where),
    db.select({ status: tb.status, n: count() }).from(tb).groupBy(tb.status),
  ]);
  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const total = counts.reduce((s, c) => s + c.n, 0);
  const link = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]);
    return `/admin/applications${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <PageHeader title={t("Aʼzolik arizalari")} description={t("Saytdagi forma orqali kelgan arizalar. Tasdiqlangan ariza avtomatik ravishda aʼzolar reyestriga qoʻshiladi.")} />
      <Card>
        <FilterTabs
          items={[
            { label: t("Barchasi"), href: link({ q }), active: !status, count: total },
            ...Object.entries(appStatus).map(([k, v]) => ({ label: t(v.label), href: link({ status: k, q }), active: status === k, count: byStatus[k] ?? 0 })),
          ]}
        />
        <SearchForm defaultValue={q} placeholder={t("Ism, telefon, email yoki ariza raqami")} hidden={{ status }} submitLabel={t("Qidirish")} />
        {rows.length === 0 ? (
          <EmptyState title={q || status ? t("Hech narsa topilmadi") : t("Hali arizalar yoʻq")} text={t("Saytdagi «UZNBF’ga qoʻshiling» formasi orqali yuborilgan arizalar shu yerda chiqadi.")} />
        ) : (
          <Table>
            <thead>
              <tr>
                <th className={th}>{t("Arizachi")}</th>
                <th className={th}>{t("Turi")}</th>
                <th className={th}>{t("Hudud")}</th>
                <th className={th}>{t("Sana")}</th>
                <th className={th}>{t("Holati")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="hover:bg-ink-950/[0.02]">
                  <td className={td}>
                    <Link href={`/admin/applications/${a.id}`} className="font-semibold text-ink-950 hover:text-azure-700">
                      {a.name}
                    </Link>
                    <span className="block text-[12px] text-stone-600">
                      {a.reference} · {a.phone}
                    </span>
                  </td>
                  <td className={td}>{t(typeLabel[a.type])}</td>
                  <td className={td}>{regionName(a.region, lang)}</td>
                  <td className={`${td} whitespace-nowrap text-stone-600`}>{fmtDateTime(a.createdAt)}</td>
                  <td className={td}>
                    <Badge tone={appStatus[a.status].tone}>{t(appStatus[a.status].label)}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        <Pagination page={page} pages={Math.ceil(n / PER_PAGE)} hrefFor={(p) => link({ status, q, page: String(p) })} labels={{ prev: t("← Oldingi"), next: t("Keyingi →") }} />
      </Card>
    </>
  );
}
