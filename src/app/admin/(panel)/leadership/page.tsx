/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import type { Leader } from "@/content/types";
import { Badge, Card, PageHeader } from "@/admin/components/ui";
import { getAdminLang, getT } from "@/admin/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("Rahbariyat") };
}

export default async function LeadershipAdmin() {
  const [t, lang] = await Promise.all([getT(), getAdminLang()]);
  const db = await getDb();
  const rows = await db.select().from(schema.leaders).orderBy(asc(schema.leaders.sortOrder));
  return (
    <>
      <PageHeader
        title={t("Rahbariyat")}
        description={t("Federatsiyaning 5 ta rasmiy lavozimi. Har birini oching, ism, portret va tarjimai holni kiriting, soʻng «Saytda eʼlon qilish»ni yoqing.")}
      />
      <div className="grid gap-3">
        {rows.map((r) => {
          const d = r.data as Leader;
          return (
            <Link key={r.slug} href={`/admin/leadership/${r.slug}`} className="group">
              <Card className="flex flex-wrap items-center gap-x-5 gap-y-3 p-4 transition-colors group-hover:border-ink-950/30 sm:flex-nowrap">
                <div className="h-20 w-16 shrink-0 overflow-hidden bg-ink-950">
                  {d.portrait ? (
                    <img src={d.portrait.src} alt="" className="h-full w-full object-cover" style={{ objectPosition: d.portrait.focus ?? "50% 25%" }} />
                  ) : (
                    <span className="grid h-full place-items-center font-display text-2xl font-bold text-white/30">0{r.sortOrder}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1 basis-40">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-azure-700">{d.title?.[lang] || d.title?.uz}</p>
                  <p className="mt-1 truncate text-[17px] font-semibold">{d.name?.[lang] || d.name?.uz || <span className="text-stone-500">{t("Ism kiritilmagan")}</span>}</p>
                  <p className="mt-0.5 text-[13px] text-stone-600">
                    {[d.portrait ? t("Portret ✓") : t("Portret yoʻq"), d.shortBio?.uz ? t("Tarjimai hol ✓") : t("Tarjimai hol yoʻq")].join(" · ")}
                  </p>
                </div>
                {r.published ? <Badge tone="green">{t("Eʼlon qilingan")}</Badge> : <Badge tone="amber">{t("Tez orada")}</Badge>}
                <span className="hidden text-stone-500 transition-transform group-hover:translate-x-1 sm:inline">→</span>
              </Card>
            </Link>
          );
        })}
      </div>
    </>
  );
}
