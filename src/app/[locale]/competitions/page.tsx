import { PageHero } from "@/components/layout/PageHero";
import { EventCard } from "@/components/competitions/EventCard";
import { Reveal } from "@/components/motion/Reveal";
import { CompetitionLevels } from "@/components/sections/CompetitionLevels";
import { NextCompetition } from "@/components/sections/NextCompetition";
import { TextLink } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { getCompetitions, getNextCompetition } from "@/lib/content";
import { resolveLocale } from "@/lib/page";
import { href, routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/competitions">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.competitions, title: t.pages.competitions.title, description: t.pages.competitions.lede });
}

export default async function CompetitionsPage({ params }: PageProps<"/[locale]/competitions">) {
  const { locale, t } = await resolveLocale(params);
  const p = t.pages.competitions;
  const [events, next] = await Promise.all([getCompetitions(), getNextCompetition()]);

  return (
    <>
      <PageHero
        locale={locale}
        t={t}
        label={p.label}
        title={p.title}
        lede={p.lede}
        crumbs={[{ name: t.nav.competitions, path: routes.competitions }]}
      />
      <NextCompetition event={next} locale={locale} t={t} />

      {events.length > 0 && (
      <section className="bg-ink-900 pt-[var(--section-y)]">
        <div className="shell flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel>{p.listTitle}</SectionLabel>
            <h2 className="mt-6 t-display-lg">{p.listTitle}</h2>
          </div>
          <TextLink href={href(locale, routes.documents)}>{p.regulations}</TextLink>
        </div>
        <div className="shell mt-12">
          {events.length === 0 ? (
            <p className="border-y border-bone-50/10 py-10 t-lede text-stone-400">{p.empty}</p>
          ) : (
            <ul className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {events.map((e, i) => (
                <li key={e.slug}>
                  <Reveal delay={i * 0.06}>
                    <EventCard event={e} locale={locale} t={t} />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      )}

      <section className="bg-ink-900 pt-[var(--section-y)]">
        <div className="shell">
          <SectionLabel>{p.levelsTitle}</SectionLabel>
          <h2 className="mt-6 t-display-lg">{p.levelsTitle}</h2>
        </div>
      </section>
      <CompetitionLevels locale={locale} t={t} intro={false} />
    </>
  );
}
