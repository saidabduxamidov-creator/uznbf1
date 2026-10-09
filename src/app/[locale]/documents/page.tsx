import { notFound } from "next/navigation";
import { features } from "@/lib/features";
import { localeLabel } from "@/i18n/config";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { Chip } from "@/components/ui/Chip";
import { DocumentIcon, DownloadIcon } from "@/components/ui/icons";
import { getDocuments, l } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { resolveLocale } from "@/lib/page";
import { routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/cn";

export async function generateMetadata({ params }: PageProps<"/[locale]/documents">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.documents, title: t.pages.documents.title, description: t.pages.documents.lede });
}

export default async function DocumentsPage({ params }: PageProps<"/[locale]/documents">) {
  if (!features.documents) notFound();
  const { locale, t } = await resolveLocale(params);
  const p = t.pages.documents;
  const docs = await getDocuments();

  return (
    <>
      <PageHero
        locale={locale}
        t={t}
        label={p.label}
        title={p.title}
        lede={p.lede}
        crumbs={[{ name: t.nav.documents, path: routes.documents }]}
      />
      <section className="surface-light section-y">
        <div className="shell">
          <ul className="border-t border-ink-950/15">
            {docs.map((d, i) => {
              const charter = d.kind === "charter";
              return (
                <li key={d.slug} id={d.slug} className="scroll-mt-32 border-b border-ink-950/15">
                  <Reveal delay={i * 0.04}>
                    <article
                      className={cn(
                        "grid gap-6 py-8 md:grid-cols-12 md:items-center md:gap-8 lg:py-10",
                        charter && "md:py-14",
                      )}
                    >
                      <div className="flex items-start gap-5 md:col-span-7">
                        <DocumentIcon size={charter ? 40 : 28} className={cn("mt-1 shrink-0", charter ? "text-azure-700" : "text-stone-500")} />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            {charter && (
                              <span className="inline-flex h-7 items-center bg-ink-950 px-2.5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-bone-50">
                                {p.charterBadge}
                              </span>
                            )}
                            {d.official && <Chip tone="outline" className="text-ink-950/70">{t.common.official}</Chip>}
                          </div>
                          <h2 className={cn("mt-4", charter ? "t-display-lg" : "t-display-sm")}>{l(d.title, locale)}</h2>
                          <p className="mt-3 max-w-xl t-small text-ink-950/65">{l(d.description, locale)}</p>
                        </div>
                      </div>
                      <dl className="grid grid-cols-2 gap-4 t-small md:col-span-3">
                        {d.file && d.languages.length > 0 && (
                          <div>
                            <dt className="t-label text-stone-600">{t.common.languages}</dt>
                            <dd className="mt-1.5">{d.languages.map((x) => localeLabel[x].short).join(" · ")}</dd>
                          </div>
                        )}
                        {d.date && (
                          <div>
                            <dt className="t-label text-stone-600">{t.common.date}</dt>
                            <dd className="mt-1.5">{formatDate(d.date, locale)}</dd>
                          </div>
                        )}
                      </dl>
                      <div className="md:col-span-2 md:justify-self-end">
                        {d.file ? (
                          <a
                            href={`${d.file}?download=1`}
                            className="inline-flex h-11 items-center gap-3 border border-ink-950 px-4 t-nav font-semibold transition-colors hover:bg-ink-950 hover:text-bone-50"
                          >
                            <DownloadIcon size={16} />
                            {t.common.download} {d.format}
                          </a>
                        ) : (
                          <span className="inline-flex h-11 items-center border border-ink-950/15 px-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-stone-600">
                            {p.soon}
                          </span>
                        )}
                      </div>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ul>
          <p className="mt-8 t-small text-stone-600">{p.note}</p>
        </div>
      </section>
    </>
  );
}
