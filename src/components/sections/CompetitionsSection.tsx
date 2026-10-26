import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Competition } from "@/content/types";
import { CompetitionGroups } from "@/components/competitions/CompetitionGroups";
import { TextLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

/** Homepage competitions: global events first, then local ones. */
export function CompetitionsSection({
  events,
  featured,
  locale,
  t,
}: {
  events: Competition[];
  /** Slug of the event shown in the "Next competition" block, not repeated here. */
  featured?: string | null;
  locale: Locale;
  t: Dictionary;
}) {
  const s = t.home.competitions;
  return (
    <section className="bg-ink-900 section-y">
      <div className="shell">
        <SectionIntro
          label={s.label}
          title={s.title}
          lede={s.lede}
          action={<TextLink href={href(locale, routes.competitions)}>{s.cta}</TextLink>}
        />
        <div className="mt-10 sm:mt-16 lg:mt-24">
          <CompetitionGroups events={events} locale={locale} t={t} limit={3} exclude={featured} rail />
        </div>
      </div>
    </section>
  );
}
