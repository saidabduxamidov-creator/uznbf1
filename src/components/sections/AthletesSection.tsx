import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Athlete, Leader, Region } from "@/content/types";
import { AthleteCard } from "@/components/athletes/AthleteCard";
import { HeadCoachLink } from "@/components/leadership/HeadCoachLink";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

export function AthletesSection({
  athletes,
  regions,
  headCoach,
  locale,
  t,
}: {
  athletes: Athlete[];
  regions: Region[];
  headCoach: Leader | null;
  locale: Locale;
  t: Dictionary;
}) {
  const s = t.home.athletes;
  const coach = headCoach && !headCoach.placeholder ? headCoach : null;
  const slots: (Athlete | null)[] = Array.from({ length: 4 }, (_, i) => athletes[i] ?? null);

  return (
    <section id="athletes" className="anchor-section grain relative bg-ink-950 section-y">
      <div className="shell">
        <SectionIntro
          label={s.label}
          title={s.title}
          lede={s.lede}
          action={athletes.length > 0 ? <TextLink href={href(locale, routes.athletes)}>{s.cta}</TextLink> : undefined}
        />
        {coach && (
          <Reveal className="mt-12">
            <HeadCoachLink coach={coach} locale={locale} t={t} />
          </Reveal>
        )}
      </div>

      {/* Four cards: real athletes first, empty slots until the roster is filled in the admin panel. */}
      <ul className="no-scrollbar shell mt-16 flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-5 overflow-x-auto pb-2 sm:gap-6 lg:mt-24 lg:grid lg:grid-cols-4 lg:gap-8 lg:overflow-visible">
        {slots.map((a, i) => (
          <li key={a?.slug ?? `slot-${i}`} className="w-[74%] shrink-0 snap-start xs:w-[58%] sm:w-[42%] lg:w-auto">
            <Reveal delay={i * 0.08}>
              <AthleteCard
                athlete={a}
                index={i + 1}
                region={a ? (regions.find((r) => r.slug === a.regionSlug) ?? null) : null}
                locale={locale}
                t={t}
              />
            </Reveal>
          </li>
        ))}
      </ul>

      {athletes.length === 0 && (
        <div className="shell mt-14 lg:mt-20">
          <Reveal className="grid gap-8 border-t border-bone-50/10 pt-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <h3 className="t-display-sm">{s.emptyTitle}</h3>
              <p className="mt-3 max-w-xl t-body text-bone-100/65">{s.emptyText}</p>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end">
              <ButtonLink href={href(locale, routes.membershipApply)}>{s.emptyCta}</ButtonLink>
            </div>
          </Reveal>
        </div>
      )}
    </section>
  );
}
