import { PageHero } from "@/components/layout/PageHero";
import { AthleteCard } from "@/components/athletes/AthleteCard";
import { HeadCoachLink } from "@/components/leadership/HeadCoachLink";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { getAthletes, getLeaderByRole, getRegions } from "@/lib/content";
import { resolveLocale } from "@/lib/page";
import { href, routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/athletes">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.athletes, title: t.pages.athletes.title, description: t.pages.athletes.lede });
}

export default async function AthletesPage({ params }: PageProps<"/[locale]/athletes">) {
  const { locale, t } = await resolveLocale(params);
  const p = t.pages.athletes;
  const [athletes, regions, headCoach] = await Promise.all([getAthletes(), getRegions(), getLeaderByRole("head-coach")]);
  const coach = headCoach && !headCoach.placeholder ? headCoach : null;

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
        {coach && <HeadCoachLink coach={coach} locale={locale} t={t} />}
      </PageHero>
      <section className="bg-ink-950 pb-[var(--section-y)]">
        <div className="shell">
          <h2 className="sr-only">{p.title}</h2>
          {athletes.length === 0 ? (
            <Reveal className="grid gap-10 border-y border-bone-50/10 py-12 lg:grid-cols-12 lg:items-center lg:py-16">
              <div className="lg:col-span-7">
                <p className="t-display-md">{t.home.athletes.emptyTitle}</p>
                <p className="mt-5 max-w-xl t-body text-bone-100/65">{t.home.athletes.emptyText}</p>
              </div>
              <div className="lg:col-span-5 lg:justify-self-end">
                <ButtonLink href={href(locale, routes.membershipApply)}>{t.home.athletes.emptyCta}</ButtonLink>
              </div>
            </Reveal>
          ) : (
            <ul className="grid gap-x-6 gap-y-16 border-t border-bone-50/10 pt-14 xs:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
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
          )}
        </div>
      </section>
    </>
  );
}
