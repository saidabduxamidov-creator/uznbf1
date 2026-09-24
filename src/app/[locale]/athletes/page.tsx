import { PageHero } from "@/components/layout/PageHero";
import { AthleteCard } from "@/components/athletes/AthleteCard";
import { Reveal } from "@/components/motion/Reveal";
import { getAthletes, getLeaderByRole, getRegions } from "@/lib/content";
import { HeadCoachLink } from "@/components/leadership/HeadCoachLink";
import { resolveLocale } from "@/lib/page";
import { routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/athletes">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.athletes, title: t.pages.athletes.title, description: t.pages.athletes.lede });
}

export default async function AthletesPage({ params }: PageProps<"/[locale]/athletes">) {
  const { locale, t } = await resolveLocale(params);
  const p = t.pages.athletes;
  const [athletes, regions, headCoach] = await Promise.all([getAthletes(), getRegions(), getLeaderByRole("head-coach")]);
  const published = athletes.filter((a) => !a.placeholder);

  return (
    <>
      <PageHero
        locale={locale}
        t={t}
        label={p.label}
        title={p.title}
        lede={p.lede}
        crumbs={[{ name: t.nav.athletes, path: routes.athletes }]}
      >
        {headCoach && <HeadCoachLink coach={headCoach} locale={locale} t={t} />}
      </PageHero>
      <section className="bg-ink-950 pb-[var(--section-y)]">
        <div className="shell">
          {/* Filters become active once real profiles exist (categories / regions come from data). */}
          <div className="flex flex-col gap-4 border-y border-bone-50/10 py-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="t-label text-stone-400">
              {published.length > 0 ? `${published.length}` : p.empty}
            </p>
            <div className="flex flex-wrap gap-2" aria-hidden={published.length === 0}>
              {[p.filterCategory, p.filterRegion].map((f) => (
                <span
                  key={f}
                  className="inline-flex h-9 items-center gap-2 border border-bone-50/10 px-4 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-stone-500"
                >
                  {f}: {t.common.all}
                </span>
              ))}
            </div>
          </div>
          <h2 className="sr-only">{p.title}</h2>
          <ul className="mt-14 grid gap-x-6 gap-y-16 xs:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
            {athletes.map((a, i) => (
              <li key={a.slug}>
                <Reveal delay={(i % 4) * 0.06}>
                  <AthleteCard
                    athlete={a}
                    index={i + 1}
                    region={regions.find((r) => r.slug === a.regionSlug) ?? null}
                    locale={locale}
                    t={t}
                  />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
