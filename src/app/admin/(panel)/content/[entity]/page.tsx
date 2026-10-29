import Image from "next/image";
import Link from "next/link";
import { deleteEntityForever, duplicateEntity, restoreEntity, setEntityPublished, trashEntity } from "@/admin/actions/content";
import { ActionButton } from "@/admin/components/Actions";
import { Badge, button, Card, EmptyState, FilterTabs, fmtDate, fmtDateTime, PageHeader, Pagination, SearchForm, Table, td, th } from "@/admin/components/ui";
import { getT } from "@/admin/i18n/server";
import { requireUser } from "@/lib/server/auth";
import { listRows, PER_PAGE, resolveEntity, thumbField, titleFor, TRASH_DAYS, type ListTab } from "../shared";

const TABS: ListTab[] = ["all", "published", "drafts", "trash"];

export async function generateMetadata({ params }: PageProps<"/admin/content/[entity]">) {
  const config = resolveEntity((await params).entity);
  return { title: (await getT())(config.title) };
}

export default async function EntityListPage({ params, searchParams }: PageProps<"/admin/content/[entity]">) {
  const user = await requireUser();
  const t = await getT();
  const config = resolveEntity((await params).entity);
  const sp = await searchParams;
  const tab = (TABS as string[]).includes(sp.tab as string) ? (sp.tab as ListTab) : "all";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const { rows, total, counts } = await listRows(config.key, { tab, q, page });

  const base = `/admin/content/${config.key}`;
  const link = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]);
    return `${base}${u.size ? `?${u}` : ""}`;
  };
  const tabLabels: Record<ListTab, string> = { all: t("Barchasi"), published: t("Saytda"), drafts: t("Qoralamalar"), trash: t("Savat") };
  const thumb = thumbField[config.key];
  const canCopy = config.key === "news" || config.key === "competitions";
  const untitled = t("(nomsiz)");
  const addButton = (
    <Link href={`${base}/new`} className={button("primary")}>
      + {t("{x} qoʻshish", { x: t(config.singular) })}
    </Link>
  );

  return (
    <>
      <PageHeader title={t(config.title)} description={t(config.description)} actions={addButton} />
      <Card>
        <FilterTabs
          items={TABS.map((k) => ({
            label: tabLabels[k],
            href: link({ tab: k === "all" ? undefined : k, q }),
            active: tab === k,
            count: counts[k],
          }))}
        />
        <SearchForm defaultValue={q} placeholder={t("Nomi yoki havola boʻyicha qidirish")} hidden={{ tab: tab === "all" ? undefined : tab }} submitLabel={t("Qidirish")} />
        {tab === "trash" && rows.length > 0 && (
          <p className="border-t border-ink-950/[0.06] bg-[#f5b301]/10 px-4 py-2.5 text-[13px] text-[#6b4600]">
            {t("Savatdagi yozuvlar saytda koʻrinmaydi va {n} kundan keyin butunlay oʻchiriladi.", { n: TRASH_DAYS })}
          </p>
        )}
        {rows.length === 0 ? (
          <EmptyState
            title={q ? t("Hech narsa topilmadi") : tab === "trash" ? t("Savat boʻsh") : t("Hozircha hech narsa yoʻq")}
            text={q || tab === "trash" ? undefined : t("Birinchi yozuvni qoʻshing. «Saytda koʻrsatilsin» yoqilmaguncha u faqat shu yerda koʻrinadi.")}
            action={q || tab === "trash" ? undefined : addButton}
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <th className={th}>{t("Nomi")}</th>
                {(config.key === "news" || config.key === "videos") && <th className={th}>{t("Sana")}</th>}
                {config.key === "competitions" && <th className={th}>{t("Boshlanishi")}</th>}
                <th className={th}>{t("Holati")}</th>
                <th className={th}>{tab === "trash" ? t("Oʻchirilgan") : t("Yangilangan")}</th>
                <th className={th} />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const title = titleFor(config.key, r.data, untitled);
                const img = thumb ? (r.data?.[thumb] as { src?: string; focus?: string } | null) : null;
                return (
                  <tr key={r.id} className="hover:bg-ink-950/[0.02]">
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        {thumb && (
                          <span className="relative block h-11 w-14 shrink-0 overflow-hidden bg-ink-950/[0.06]">
                            {img?.src &&
                              (config.key === "partners" ? (
                                // Logos are shown whole, never cropped.
                                <Image src={img.src} alt="" fill sizes="56px" className="bg-white object-contain p-1" />
                              ) : (
                                <Image src={img.src} alt="" fill sizes="56px" unoptimized={/^https?:\/\//.test(img.src)} className="object-cover" style={{ objectPosition: img.focus }} />
                              ))}
                          </span>
                        )}
                        <span className="min-w-0">
                          <Link href={`${base}/${r.id}`} className="block font-semibold hover:text-azure-700">
                            {title}
                          </Link>
                          {r.featured && <span className="text-[11px] font-bold uppercase text-azure-700">★ {t("Bosh sahifada")}</span>}
                        </span>
                      </div>
                    </td>
                    {(config.key === "news" || config.key === "videos") && <td className={`${td} whitespace-nowrap`}>{fmtDate(r.date)}</td>}
                    {config.key === "competitions" && <td className={`${td} whitespace-nowrap`}>{fmtDate(r.startDate)}</td>}
                    <td className={td}>{r.deletedAt ? <Badge tone="red">{t("Savatda")}</Badge> : r.published ? <Badge tone="green">{t("Saytda")}</Badge> : <Badge>{t("Qoralama")}</Badge>}</td>
                    <td className={`${td} whitespace-nowrap text-stone-600`}>{fmtDateTime(r.deletedAt ?? r.updatedAt)}</td>
                    <td className={`${td} text-right`}>
                      <div className="flex justify-end gap-1">
                        {r.deletedAt ? (
                          <>
                            <ActionButton action={restoreEntity.bind(null, config.key, r.id)} variant="ghost" className="h-8">
                              {t("Qaytarish")}
                            </ActionButton>
                            {user.role === "admin" && (
                              <ActionButton
                                action={deleteEntityForever.bind(null, config.key, r.id)}
                                variant="ghost"
                                className="h-8 text-crimson-500"
                                confirm={t("«{title}» butunlay oʻchirilsinmi? Bu amalni qaytarib boʻlmaydi.", { title })}
                              >
                                {t("Butunlay oʻchirish")}
                              </ActionButton>
                            )}
                          </>
                        ) : (
                          <>
                            <ActionButton action={setEntityPublished.bind(null, config.key, r.id, !r.published)} variant="ghost" className="h-8">
                              {r.published ? t("Yashirish") : t("Eʼlon qilish")}
                            </ActionButton>
                            {canCopy && (
                              <ActionButton action={duplicateEntity.bind(null, config.key, r.id)} variant="ghost" className="h-8" redirectTo={`${base}/{id}`}>
                                {t("Nusxa")}
                              </ActionButton>
                            )}
                            <ActionButton
                              action={trashEntity.bind(null, config.key, r.id)}
                              variant="ghost"
                              className="h-8 text-crimson-500"
                              confirm={t("«{title}» savatga oʻtkazilsinmi?", { title })}
                            >
                              {t("Oʻchirish")}
                            </ActionButton>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
        <Pagination
          page={page}
          pages={Math.ceil(total / PER_PAGE)}
          hrefFor={(p) => link({ tab: tab === "all" ? undefined : tab, q, page: String(p) })}
          labels={{ prev: t("← Oldingi"), next: t("Keyingi →") }}
        />
      </Card>
    </>
  );
}
