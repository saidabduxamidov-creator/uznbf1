import Link from "next/link";
import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { msgStatus, topicLabel } from "@/admin/labels";
import { Badge, Card, EmptyState, FilterTabs, fmtDateTime, PageHeader, Pagination, SearchForm, Table, td, th } from "@/admin/components/ui";

export const metadata = { title: "Xabarlar" };
const PER_PAGE = 25;

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" && sp.status in msgStatus ? sp.status : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const db = await getDb();
  const t = schema.messages;
  const conds: SQL[] = [];
  if (status) conds.push(eq(t.status, status as never));
  else conds.push(or(eq(t.status, "new"), eq(t.status, "read"))!);
  if (q) conds.push(or(ilike(t.name, `%${q}%`), ilike(t.email, `%${q}%`), ilike(t.message, `%${q}%`))!);
  const where = and(...conds);
  const [rows, [{ n }], counts] = await Promise.all([
    db.select().from(t).where(where).orderBy(desc(t.createdAt)).limit(PER_PAGE).offset((page - 1) * PER_PAGE),
    db.select({ n: count() }).from(t).where(where),
    db.select({ status: t.status, n: count() }).from(t).groupBy(t.status),
  ]);
  const by = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const link = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]);
    return `/admin/messages${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <PageHeader title="Xabarlar" description="Saytdagi «Aloqa» formasi orqali kelgan murojaatlar." />
      <Card>
        <FilterTabs
          items={[
            { label: "Kiruvchi", href: link({ q }), active: !status, count: (by.new ?? 0) + (by.read ?? 0) },
            { label: "Yangi", href: link({ status: "new", q }), active: status === "new", count: by.new ?? 0 },
            { label: "Arxiv", href: link({ status: "archived", q }), active: status === "archived", count: by.archived ?? 0 },
          ]}
        />
        <SearchForm defaultValue={q} placeholder="Ism, email yoki matn" hidden={{ status }} />
        {rows.length === 0 ? (
          <EmptyState title="Xabarlar yoʻq" />
        ) : (
          <Table>
            <thead>
              <tr>
                <th className={th}>Kimdan</th>
                <th className={th}>Mavzu</th>
                <th className={th}>Sana</th>
                <th className={th}>Holati</th>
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
                  <td className={td}>{topicLabel[m.topic] ?? m.topic}</td>
                  <td className={`${td} whitespace-nowrap text-stone-600`}>{fmtDateTime(m.createdAt)}</td>
                  <td className={td}>
                    <Badge tone={msgStatus[m.status].tone}>{msgStatus[m.status].label}</Badge>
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
