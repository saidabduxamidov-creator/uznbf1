import { listMedia, type MediaFilter } from "@/admin/actions/upload";
import { Card, FilterTabs, PageHeader, Pagination, SearchForm } from "@/admin/components/ui";
import { getT } from "@/admin/i18n/server";
import { entityLabel } from "@/admin/labels";
import { getMediaUsage } from "@/lib/server/media";
import { MediaLibrary } from "./MediaLibrary";

const FILTERS: MediaFilter[] = ["all", "image", "document", "unused"];

export async function generateMetadata() {
  return { title: (await getT())("Fayllar kutubxonasi") };
}

export default async function MediaPage({ searchParams }: PageProps<"/admin/media">) {
  const t = await getT();
  const sp = await searchParams;
  const filter = (FILTERS as string[]).includes(sp.filter as string) ? (sp.filter as MediaFilter) : "all";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const [{ items, total, perPage }, usage] = await Promise.all([listMedia({ q, page, filter }), getMediaUsage()]);

  const link = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]);
    return `/admin/media${u.size ? `?${u}` : ""}`;
  };
  const labels: Record<MediaFilter, string> = { all: t("Barchasi"), image: t("Rasmlar"), document: t("Hujjatlar (PDF)"), unused: t("Ishlatilmagan") };

  return (
    <>
      <PageHeader
        title={t("Fayllar kutubxonasi")}
        description={t("Saytga yuklangan barcha rasm va hujjatlar. Rasmni bir marta yuklab, istalgan yangilik yoki sahifada qayta ishlatishingiz mumkin.")}
      />
      <Card>
        <FilterTabs items={FILTERS.map((f) => ({ label: labels[f], href: link({ filter: f === "all" ? undefined : f, q }), active: filter === f }))} />
        <SearchForm defaultValue={q} placeholder={t("Fayl nomi boʻyicha qidirish")} hidden={{ filter: filter === "all" ? undefined : filter }} submitLabel={t("Qidirish")} />
        <MediaLibrary
          items={items.map((m) => ({
            ...m,
            usage: (usage.get(m.id) ?? []).map((u) => ({
              href: u.href,
              label: `${t(entityLabel[u.entity] ?? u.entity)}${u.title ? `: ${t(u.title)}` : ""}${u.trashed ? ` (${t("savatda")})` : ""}`,
            })),
          }))}
          empty={q || filter !== "all" ? t("Hech narsa topilmadi") : t("Kutubxona hozircha boʻsh. Birinchi faylni yuklang.")}
        />
        <Pagination
          page={page}
          pages={Math.ceil(total / perPage)}
          hrefFor={(p) => link({ filter: filter === "all" ? undefined : filter, q, page: String(p) })}
          labels={{ prev: t("← Oldingi"), next: t("Keyingi →") }}
        />
      </Card>
    </>
  );
}
