import { notFound } from "next/navigation";
import { athletes as allAthletes } from "@/content/athletes";
import { PageHeroCrumbsOnly } from "@/components/layout/PageHeroCrumbsOnly";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { TemplateChip } from "@/components/ui/Chip";
import { Portrait } from "@/components/ui/Portrait";
import { TemplateNotice } from "@/components/ui/TemplateNotice";
import { getAthlete, getRegion, l } from "@/lib/content";
import { resolveLocale } from "@/lib/page";
import { href, routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return allAthletes.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/athletes/[slug]">) {
  const { locale, t } = await resolveLocale(params);
  const { slug } = await params;
  const a = await getAthlete(slug);
  if (!a) return {};
  return buildMetadata({
    locale,
    path: `${routes.athletes}/${slug}`,
    title: l(a.name, locale) ?? t.home.athletes.profile,
    description: t.pages.athletes.lede,
    noindex: a.placeholder,
  });
}

export default async function AthletePage({ params }: PageProps<"/[locale]/athletes/[slug]">) {
  const { locale, t } = await resolveLocale(params);
  const { slug } = await params;
  const athlete = await getAthlete(slug);
  if (!athlete) notFound();
  const region = athlete.regionSlug ? await getRegion(athlete.regionSlug) : null;
  const p = t.pages.athletes;
  const name = l(athlete.name, locale) ?? t.home.athletes.nameTba;

  const facts: Array<[string, string | null]> = [
    [p.category, l(athlete.category, locale)],
    [p.region, region ? l(region.name, locale) : null],
    [p.coach, l(athlete.coach, locale)],
  ];

  return (
    <>
      <section className="grain relative overflow-hidden bg-ink-950 pb-16 pt-[120px] lg:pb-24 lg:pt-[150px]">
        <div className="shell">
          <PageHeroCrumbsOnly
            locale={locale}
            t={t}
            crumbs={[
              { name: t.nav.athletes, path: routes.athletes },
              { name, path: `${routes.athletes}/${slug}` },
            ]}
          />
          <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:items-end lg:gap-12">
            <Portrait
              media={athlete.portrait}
              locale={locale}
              tone="dark"
              label={t.common.portraitPending}
              priority
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="aspect-[3/4] w-full animate-fade-in lg:col-span-5"
            />
            <div className="lg:col-span-7 lg:pb-4">
              <div className="flex items-center gap-3 animate-fade-up">
                <p className="flex items-center gap-3 t-label text-azure-400">
                  <span aria-hidden className="h-px w-6 bg-azure-500" />
                  {t.home.athletes.profile}
                </p>
                {athlete.placeholder && <TemplateChip label={t.common.template} className="text-stone-400" />}
              </div>
              <h1 className="mt-6 t-display-xl [overflow-wrap:anywhere]">
                <span className="block overflow-hidden pb-[0.05em]">
                  <span className="block animate-line-up [animation-delay:120ms]">{name}</span>
                </span>
              </h1>
              <dl className="mt-10 grid grid-cols-1 gap-px bg-bone-50/10 xs:grid-cols-3">
                {facts.map(([k, v]) => (
                  <div key={k} className="bg-ink-950 py-4 xs:pr-4">
                    <dt className="t-label text-stone-500">{k}</dt>
                    <dd className={`mt-2 text-lg ${v ? "text-bone-50" : "text-stone-500"}`}>{v ?? "—"}</dd>
                  </div>
                ))}
              </dl>
              {athlete.placeholder && <TemplateNotice text={t.common.templateNotice} className="mt-10 max-w-xl" />}
            </div>
          </div>
        </div>
      </section>

      <section className="surface-light section-y">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-5">
            <h2 className="t-display-md">{p.bio}</h2>
            <div className="mt-6 space-y-5 t-lede text-ink-950/70">
              {(l(athlete.bio, locale) ?? [p.empty]).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-6 lg:col-start-7">
            <h2 className="t-display-md">{p.results}</h2>
            {athlete.results.length === 0 ? (
              <p className="mt-6 border-y border-ink-950/10 py-8 t-body text-ink-950/60">{p.noResults}</p>
            ) : (
              <table className="mt-6 w-full text-left t-small">
                <tbody className="divide-y divide-ink-950/10 border-y border-ink-950/10">
                  {athlete.results.map((r, i) => (
                    <tr key={i}>
                      <td className="py-4 pr-4 tabular text-stone-600">{r.year}</td>
                      <td className="py-4 pr-4">{l(r.competition, locale)}</td>
                      <td className="py-4 pr-4 text-ink-950/60">{l(r.category, locale)}</td>
                      <td className="py-4 text-right font-semibold">{l(r.placing, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <ButtonLink href={href(locale, routes.athletes)} tone="light" variant="secondary" arrow={false} className="mt-10">
              {t.nav.athletes}
            </ButtonLink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
