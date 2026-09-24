import Link from "next/link";
import { setEntityPublished } from "@/admin/actions/content";
import { ActionButton } from "@/admin/components/Actions";
import { Badge, button, Card, EmptyState, fmtDate, fmtDateTime, PageHeader, Table, td, th } from "@/admin/components/ui";
import { listRows, resolveEntity, titleFor } from "../shared";

export default async function EntityListPage({ params }: PageProps<"/admin/content/[entity]">) {
  const { entity } = await params;
  const config = resolveEntity(entity);
  const rows = await listRows(config.key);

  return (
    <>
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <Link href={`/admin/content/${config.key}/new`} className={button("primary")}>
            + {config.singular} qoʻshish
          </Link>
        }
      />
      <Card>
        {rows.length === 0 ? (
          <EmptyState
            title="Hozircha hech narsa yoʻq"
            text="Birinchi yozuvni qoʻshing. «Saytda koʻrsatilsin» yoqilmaguncha u faqat shu yerda koʻrinadi."
            action={
              <Link href={`/admin/content/${config.key}/new`} className={button("primary")}>
                + {config.singular} qoʻshish
              </Link>
            }
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <th className={th}>Nomi</th>
                {config.key === "news" && <th className={th}>Sana</th>}
                {config.key === "competitions" && <th className={th}>Boshlanishi</th>}
                <th className={th}>Holati</th>
                <th className={th}>Yangilangan</th>
                <th className={th} />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-ink-950/[0.02]">
                  <td className={td}>
                    <Link href={`/admin/content/${config.key}/${r.id}`} className="font-semibold hover:text-azure-700">
                      {titleFor(config.key, r.data)}
                    </Link>
                    {r.featured && <span className="ml-2 text-[11px] font-bold uppercase text-azure-700">★ Bosh sahifada</span>}
                  </td>
                  {config.key === "news" && <td className={`${td} whitespace-nowrap`}>{fmtDate(r.date)}</td>}
                  {config.key === "competitions" && <td className={`${td} whitespace-nowrap`}>{fmtDate(r.startDate)}</td>}
                  <td className={td}>{r.published ? <Badge tone="green">Saytda</Badge> : <Badge>Qoralama</Badge>}</td>
                  <td className={`${td} whitespace-nowrap text-stone-600`}>{fmtDateTime(r.updatedAt)}</td>
                  <td className={`${td} text-right`}>
                    <ActionButton action={setEntityPublished.bind(null, config.key, r.id, !r.published)} variant="ghost" className="h-8">
                      {r.published ? "Yashirish" : "Eʼlon qilish"}
                    </ActionButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
