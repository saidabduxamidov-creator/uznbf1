import { features } from "@/lib/features";
import { PageHero } from "@/components/layout/PageHero";
import { CompetitionGroups } from "@/components/competitions/CompetitionGroups";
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

      <section className="bg-ink-900 pt-[var(--section-y)]">
        <div className="shell flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel>{p.listTitle}</SectionLabel>
            <h2 className="mt-6 t-display-lg">{p.listTitle}</h2>
          </div>
          {features.documents && <TextLink href={href(locale, routes.documents)}>{p.regulations}</TextLink>}
        </div>
        <div className="shell mt-16">
          <CompetitionGroups events={events} locale={locale} t={t} exclude={next?.slug} />
        </div>
      </section>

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
