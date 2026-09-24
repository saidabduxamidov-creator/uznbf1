import Link from "next/link";
import { and, count, desc, eq, isNull } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { actionLabel, appStatus, entityLabel, regionName, typeLabel } from "@/admin/labels";
import { Badge, button, Card, EmptyState, fmtDateTime, PageHeader } from "@/admin/components/ui";
import { getAdminLang, getT } from "@/admin/i18n/server";
import { requireUser } from "@/lib/server/auth";

export async function generateMetadata() {
  return { title: (await getT())("Bosh panel") };
}

export default async function Dashboard({ searchParams }: PageProps<"/admin">) {
  const user = await requireUser();
  const [t, lang] = await Promise.all([getT(), getAdminLang()]);
  const denied = (await searchParams).denied;
  const db = await getDb();
  const c = async (q: Promise<Array<{ n: number }>>) => (await q)[0].n;

  const [newApps, members, newMsgs, news, leadersPublished, recentApps, recentMsgs, activity] = await Promise.all([
    c(db.select({ n: count() }).from(schema.applications).where(eq(schema.applications.status, "new"))),
    c(db.select({ n: count() }).from(schema.members).where(eq(schema.members.status, "active"))),
    c(db.select({ n: count() }).from(schema.messages).where(eq(schema.messages.status, "new"))),
    c(db.select({ n: count() }).from(schema.news).where(and(eq(schema.news.published, true), isNull(schema.news.deletedAt)))),
    c(db.select({ n: count() }).from(schema.leaders).where(eq(schema.leaders.published, true))),
    db.select().from(schema.applications).orderBy(desc(schema.applications.createdAt)).limit(6),
    db.select().from(schema.messages).orderBy(desc(schema.messages.createdAt)).limit(5),
    db.select().from(schema.auditLog).orderBy(desc(schema.auditLog.createdAt)).limit(8),
  ]);

  const stats = [
    { label: t("Yangi arizalar"), value: newApps, href: "/admin/applications?status=new", accent: "bg-azure-500" },
    { label: t("Faol aʼzolar"), value: members, href: "/admin/members", accent: "bg-verdant-500" },
    { label: t("Oʻqilmagan xabarlar"), value: newMsgs, href: "/admin/messages?status=new", accent: "bg-[#f5b301]" },
    { label: t("Eʼlon qilingan yangiliklar"), value: news, href: "/admin/content/news", accent: "bg-ink-950" },
  ];

  return (
    <>
      <PageHeader
        title={t("Xush kelibsiz, {name}", { name: user.name.split(" ")[0] })}
        description={t("Federatsiya saytining boshqaruv paneli: arizalar, aʼzolar va sayt kontenti.")}
        actions={
          <>
            <Link href="/admin/content/news/new" className={button("primary")}>
              {t("+ Yangilik qoʻshish")}
            </Link>
            <Link href="/admin/content/competitions/new" className={button("secondary")}>
              {t("+ Musobaqa qoʻshish")}
            </Link>
          </>
        }
      />

      {denied && (
        <p className="mb-6 border border-crimson-500/30 bg-crimson-500/5 px-4 py-3 text-[14px] text-crimson-500">
          {t("Bu boʻlim faqat administratorlar uchun.")}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group relative overflow-hidden border border-ink-950/10 bg-white p-5 transition-colors hover:border-ink-950/30">
            <span aria-hidden className={`absolute inset-x-0 top-0 h-[3px] ${s.accent}`} />
            <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-600">{s.label}</p>
            <p className="mt-3 font-display text-5xl font-extrabold leading-none tabular">{s.value}</p>
          </Link>
        ))}
      </div>

      {leadersPublished < 5 && (
        <div className="mt-6 flex flex-col gap-3 border border-[#f5b301]/50 bg-[#f5b301]/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] text-[#6b4600]">
            <b>{t("Rahbariyat:")}</b> {t("5 lavozimdan {n} tasi eʼlon qilingan. Ism, portret va tarjimai holni kiriting.", { n: leadersPublished })}
          </p>
          <Link href="/admin/leadership" className={button("secondary")}>
            {t("Rahbariyatni toʻldirish →")}
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <Card title={t("Soʻnggi arizalar")} className="lg:col-span-3" actions={<Link href="/admin/applications" className="text-[13px] font-semibold text-azure-700">{t("Barchasi →")}</Link>}>
          {recentApps.length === 0 ? (
            <EmptyState title={t("Hali arizalar yoʻq")} text={t("Saytdagi aʼzolik formasi orqali yuborilgan arizalar shu yerda chiqadi.")} />
          ) : (
            <ul className="divide-y divide-ink-950/[0.06]">
              {recentApps.map((a) => (
                <li key={a.id}>
                  <Link href={`/admin/applications/${a.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-ink-950/[0.02]">
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold">{a.name}</span>
                      <span className="block text-[12px] text-stone-600">
                        {t(typeLabel[a.type])} · {regionName(a.region, lang)} · {fmtDateTime(a.createdAt)}
                      </span>
                    </span>
                    <Badge tone={appStatus[a.status].tone}>{t(appStatus[a.status].label)}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={t("Xabarlar")} className="lg:col-span-2" actions={<Link href="/admin/messages" className="text-[13px] font-semibold text-azure-700">{t("Barchasi →")}</Link>}>
          {recentMsgs.length === 0 ? (
            <EmptyState title={t("Xabarlar yoʻq")} />
          ) : (
            <ul className="divide-y divide-ink-950/[0.06]">
              {recentMsgs.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/messages/${m.id}`} className="block px-5 py-3.5 hover:bg-ink-950/[0.02]">
                    <span className="flex items-center gap-2 text-[14px] font-semibold">
                      {m.status === "new" && <span className="size-2 rounded-full bg-azure-500" />}
                      <span className="truncate">{m.name}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[12px] text-stone-600">{m.message}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title={t("Soʻnggi harakatlar")} className="mt-6" actions={<Link href="/admin/activity" className="text-[13px] font-semibold text-azure-700">{t("Jurnal →")}</Link>}>
        {activity.length === 0 ? (
          <EmptyState title={t("Hali harakatlar yoʻq")} />
        ) : (
          <ul className="divide-y divide-ink-950/[0.06] text-[14px]">
            {activity.map((a) => (
              <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-3">
                <span>
                  {lang === "ru" ? (
                    <>
                      <b>{a.userName ?? t("Tizim")}</b>: {t(actionLabel[a.action] ?? a.action)} — {t(entityLabel[a.entity] ?? a.entity)}
                    </>
                  ) : (
                    <>
                      <b>{a.userName ?? t("Tizim")}</b> {t(entityLabel[a.entity] ?? a.entity)} {t(actionLabel[a.action] ?? a.action)}
                    </>
                  )}
                  {a.summary && <span className="text-stone-600"> — {t(a.summary)}</span>}
                </span>
                <span className="text-[12px] text-stone-600">{fmtDateTime(a.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
