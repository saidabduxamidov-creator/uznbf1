import Link from "next/link";
import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { msgStatus, topicLabel } from "@/admin/labels";
import { Badge, Card, EmptyState, FilterTabs, fmtDateTime, PageHeader, Pagination, SearchForm, Table, td, th } from "@/admin/components/ui";
import { getT } from "@/admin/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("Xabarlar") };
}
const PER_PAGE = 25;

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  const sp = await searchParams;
  const t = await getT();
  const status = typeof sp.status === "string" && sp.status in msgStatus ? sp.status : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const db = await getDb();
  const tb = schema.messages;
  const conds: SQL[] = [];
  if (status) conds.push(eq(tb.status, status as never));
  else conds.push(or(eq(tb.status, "new"), eq(tb.status, "read"))!);
  if (q) conds.push(or(ilike(tb.name, `%${q}%`), ilike(tb.email, `%${q}%`), ilike(tb.message, `%${q}%`))!);
  const where = and(...conds);
  const [rows, [{ n }], counts] = await Promise.all([
    db.select().from(tb).where(where).orderBy(desc(tb.createdAt)).limit(PER_PAGE).offset((page - 1) * PER_PAGE),
    db.select({ n: count() }).from(tb).where(where),
    db.select({ status: tb.status, n: count() }).from(tb).groupBy(tb.status),
  ]);
  const by = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const link = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]);
    return `/admin/messages${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <PageHeader title={t("Xabarlar")} description={t("Saytdagi «Aloqa» formasi orqali kelgan murojaatlar.")} />
      <Card>
        <FilterTabs
          items={[
            { label: t("Kiruvchi"), href: link({ q }), active: !status, count: (by.new ?? 0) + (by.read ?? 0) },
            { label: t("Yangi"), href: link({ status: "new", q }), active: status === "new", count: by.new ?? 0 },
            { label: t("Arxiv"), href: link({ status: "archived", q }), active: status === "archived", count: by.archived ?? 0 },
          ]}
        />
        <SearchForm defaultValue={q} placeholder={t("Ism, email yoki matn")} hidden={{ status }} submitLabel={t("Qidirish")} />
        {rows.length === 0 ? (
          <EmptyState title={t("Xabarlar yoʻq")} />
        ) : (
          <Table>
            <thead>
              <tr>
                <th className={th}>{t("Kimdan")}</th>
                <th className={th}>{t("Mavzu")}</th>
                <th className={th}>{t("Sana")}</th>
                <th className={th}>{t("Holati")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className="hover:bg-ink-950/[0.02]">
                  <td className={td}>
                    <Link href={`/admin/messages/${m.id}`} className={`hover:text-azure-700 ${m.status === "new" ? "font-bold" : "font-medium"}`}>
                      {m.name}
                    </Link>
                    <span className="block max-w-md truncate text-[12px] text-stone-600">{m.message}</span>
                  </td>
                  <td className={td}>{topicLabel[m.topic] ? t(topicLabel[m.topic]) : m.topic}</td>
                  <td className={`${td} whitespace-nowrap text-stone-600`}>{fmtDateTime(m.createdAt)}</td>
                  <td className={td}>
                    <Badge tone={msgStatus[m.status].tone}>{t(msgStatus[m.status].label)}</Badge>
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
