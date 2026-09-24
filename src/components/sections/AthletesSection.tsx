import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Athlete, Leader, Region } from "@/content/types";
import { HeadCoachLink } from "@/components/leadership/HeadCoachLink";
import { AthleteCard } from "@/components/athletes/AthleteCard";
import { Reveal } from "@/components/motion/Reveal";
import { TextLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

export function AthletesSection({
  athletes,
  regions,
  headCoach,
  locale,
  t,
}: {
  headCoach: Leader | null;
  athletes: Athlete[];
  regions: Region[];
  locale: Locale;
  t: Dictionary;
}) {
  const s = t.home.athletes;
  return (
    <section className="grain relative bg-ink-950 section-y">
      <div className="shell">
        <SectionIntro
          label={s.label}
          title={s.title}
          lede={s.lede}
          action={<TextLink href={href(locale, routes.athletes)}>{s.cta}</TextLink>}
        />
        {headCoach && (
          <Reveal className="mt-12">
            <HeadCoachLink coach={headCoach} locale={locale} t={t} />
          </Reveal>
        )}
      </div>
      <ul className="no-scrollbar shell mt-16 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 sm:gap-6 lg:mt-24 lg:grid lg:grid-cols-4 lg:gap-8 lg:overflow-visible">
        {athletes.slice(0, 4).map((a, i) => (
          <li key={a.slug} className="w-[74%] shrink-0 snap-start xs:w-[58%] sm:w-[42%] lg:w-auto">
            <Reveal delay={i * 0.08}>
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
    </section>
  );
}
