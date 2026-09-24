import Link from "next/link";
import { and, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { memberStatus, regionName, roleLabel, typeLabel } from "@/admin/labels";
import { memberNumber, regionOptions } from "@/admin/memberFields";
import { Badge, button, Card, EmptyState, FilterTabs, fmtDate, inputClass, PageHeader, Pagination, Table, td, th } from "@/admin/components/ui";
import { getAdminLang, getT } from "@/admin/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("Aʼzolar reyestri") };
}
const PER_PAGE = 30;

export default async function MembersPage({ searchParams }: PageProps<"/admin/members">) {
  const sp = await searchParams;
  const [t, lang] = await Promise.all([getT(), getAdminLang()]);
  const status = typeof sp.status === "string" && sp.status in memberStatus ? sp.status : undefined;
  const region = typeof sp.region === "string" ? sp.region : "";
  const type = sp.type === "individual" || sp.type === "collective" ? sp.type : "";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const db = await getDb();
  const tb = schema.members;

  const conds: SQL[] = [];
  if (status) conds.push(eq(tb.status, status as never));
  if (region) conds.push(eq(tb.region, region));
  if (type) conds.push(eq(tb.type, type));
  if (q) {
    const num = Number(q.replace(/\D/g, ""));
    conds.push(
      or(ilike(tb.name, `%${q}%`), ilike(tb.email, `%${q}%`), ilike(tb.phone, `%${q}%`), ilike(tb.club, `%${q}%`), ...(num ? [eq(tb.number, num)] : []))!,
    );
  }
  const where = conds.length ? and(...conds) : undefined;
  const [rows, [{ n }], counts] = await Promise.all([
    db.select().from(tb).where(where).orderBy(desc(tb.number)).limit(PER_PAGE).offset((page - 1) * PER_PAGE),
    db.select({ n: count() }).from(tb).where(where),
    db.select({ status: tb.status, n: sql<number>`count(*)::int` }).from(tb).groupBy(tb.status),
  ]);
  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const total = counts.reduce((s, c) => s + c.n, 0);
  const params = (p: Record<string, string | undefined>) =>
    new URLSearchParams(Object.entries({ status, region, type, q, ...p }).filter(([, v]) => v) as [string, string][]);
  const link = (p: Record<string, string | undefined>) => {
    const u = params(p);
    return `/admin/members${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title={t("Aʼzolar reyestri")}
        description={t("Federatsiya aʼzolari. Arizani tasdiqlaganda aʼzo avtomatik qoʻshiladi, shuningdek qoʻlda ham qoʻshish mumkin.")}
        actions={
          <>
            <a href={`/admin/members/export?${params({})}`} className={button("secondary")}>
              ⬇ Excel (CSV)
            </a>
            <Link href="/admin/members/new" className={button("primary")}>
              {t("+ Aʼzo qoʻshish")}
            </Link>
          </>
        }
      />
      <Card>
        <FilterTabs
          items={[
            { label: t("Barchasi"), href: link({ status: undefined, page: undefined }), active: !status, count: total },
            ...Object.entries(memberStatus).map(([k, v]) => ({ label: t(v.label), href: link({ status: k, page: undefined }), active: status === k, count: byStatus[k] ?? 0 })),
          ]}
        />
        <form className="grid gap-2 p-3 sm:grid-cols-[1fr_200px_160px_auto]">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder={t("Ism, telefon, email, klub yoki aʼzo raqami")} className={`${inputClass} h-10 py-0`} aria-label={t("Qidirish")} />
          <select name="region" defaultValue={region} className={`${inputClass} h-10 py-0`} aria-label={t("Hudud")}>
            <option value="">{t("Barcha hududlar")}</option>
            {regionOptions.map((r) => (
              <option key={r.value} value={r.value}>
                {t(r.label)}
              </option>
            ))}
          </select>
          <select name="type" defaultValue={type} className={`${inputClass} h-10 py-0`} aria-label={t("Turi")}>
            <option value="">{t("Barcha turlar")}</option>
            <option value="individual">{t("Jismoniy")}</option>
            <option value="collective">{t("Jamoaviy")}</option>
          </select>
          <button className={button("secondary")}>{t("Filtrlash")}</button>
        </form>
        {rows.length === 0 ? (
          <EmptyState
            title={q || region || type || status ? t("Hech narsa topilmadi") : t("Reyestr hozircha boʻsh")}
            text={t("Arizalar boʻlimida arizani tasdiqlang yoki aʼzoni qoʻlda qoʻshing.")}
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <th className={th}>{t("Raqam")}</th>
                <th className={th}>{t("Aʼzo")}</th>
                <th className={th}>{t("Hudud")}</th>
                <th className={th}>{t("Roli")}</th>
                <th className={th}>{t("Aʼzo boʻlgan")}</th>
                <th className={th}>{t("Holati")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className="hover:bg-ink-950/[0.02]">
                  <td className={`${td} whitespace-nowrap font-mono text-[13px]`}>{memberNumber(m.number)}</td>
                  <td className={td}>
                    <Link href={`/admin/members/${m.id}`} className="font-semibold hover:text-azure-700">
                      {m.name}
                    </Link>
                    <span className="block text-[12px] text-stone-600">
                      {t(typeLabel[m.type])} · {m.phone ?? m.email ?? "—"}
                    </span>
                  </td>
                  <td className={td}>{regionName(m.region, lang)}</td>
                  <td className={td}>{m.role && roleLabel[m.role] ? t(roleLabel[m.role]) : "—"}</td>
                  <td className={`${td} whitespace-nowrap text-stone-600`}>{fmtDate(m.joinedAt)}</td>
                  <td className={td}>
                    <Badge tone={memberStatus[m.status].tone}>{t(memberStatus[m.status].label)}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        <Pagination page={page} pages={Math.ceil(n / PER_PAGE)} hrefFor={(p) => link({ page: String(p) })} labels={{ prev: t("← Oldingi"), next: t("Keyingi →") }} />
      </Card>
    </>
  );
}
