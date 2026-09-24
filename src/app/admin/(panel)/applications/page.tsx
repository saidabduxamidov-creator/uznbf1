import Link from "next/link";
import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { appStatus, regionName, typeLabel } from "@/admin/labels";
import { Badge, Card, EmptyState, FilterTabs, fmtDateTime, PageHeader, Pagination, SearchForm, Table, td, th } from "@/admin/components/ui";

export const metadata = { title: "Arizalar" };
const PER_PAGE = 25;

export default async function ApplicationsPage({ searchParams }: PageProps<"/admin/applications">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" && sp.status in appStatus ? sp.status : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const db = await getDb();
  const t = schema.applications;

  const conds: SQL[] = [];
  if (status) conds.push(eq(t.status, status as never));
  if (q) conds.push(or(ilike(t.name, `%${q}%`), ilike(t.email, `%${q}%`), ilike(t.phone, `%${q}%`), ilike(t.reference, `%${q}%`))!);
  const where = conds.length ? and(...conds) : undefined;

  const [rows, [{ n }], counts] = await Promise.all([
    db.select().from(t).where(where).orderBy(desc(t.createdAt)).limit(PER_PAGE).offset((page - 1) * PER_PAGE),
    db.select({ n: count() }).from(t).where(where),
    db.select({ status: t.status, n: count() }).from(t).groupBy(t.status),
  ]);
  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const total = counts.reduce((s, c) => s + c.n, 0);
  const link = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]);
    return `/admin/applications${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <PageHeader title="Aʼzolik arizalari" description="Saytdagi forma orqali kelgan arizalar. Tasdiqlangan ariza avtomatik ravishda aʼzolar reyestriga qoʻshiladi." />
      <Card>
        <FilterTabs
          items={[
            { label: "Barchasi", href: link({ q }), active: !status, count: total },
            ...Object.entries(appStatus).map(([k, v]) => ({ label: v.label, href: link({ status: k, q }), active: status === k, count: byStatus[k] ?? 0 })),
          ]}
        />
        <SearchForm defaultValue={q} placeholder="Ism, telefon, email yoki ariza raqami" hidden={{ status }} />
        {rows.length === 0 ? (
          <EmptyState title={q || status ? "Hech narsa topilmadi" : "Hali arizalar yoʻq"} text="Saytdagi «UZNBF’ga qoʻshiling» formasi orqali yuborilgan arizalar shu yerda chiqadi." />
        ) : (
          <Table>
            <thead>
              <tr>
                <th className={th}>Arizachi</th>
                <th className={th}>Turi</th>
                <th className={th}>Hudud</th>
                <th className={th}>Sana</th>
                <th className={th}>Holati</th>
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
                  <td className={td}>{typeLabel[a.type]}</td>
                  <td className={td}>{regionName(a.region)}</td>
                  <td className={`${td} whitespace-nowrap text-stone-600`}>{fmtDateTime(a.createdAt)}</td>
                  <td className={td}>
                    <Badge tone={appStatus[a.status].tone}>{appStatus[a.status].label}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        <Pagination page={page} pages={Math.ceil(n / PER_PAGE)} hrefFor={(p) => link({ status, q, page: String(p) })} />
      </Card>
    </>
  );
}
