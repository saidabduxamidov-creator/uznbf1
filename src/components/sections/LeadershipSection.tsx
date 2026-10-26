import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Leader } from "@/content/types";
import { LeadershipShowcase } from "@/components/leadership/LeadershipShowcase";
import { TextLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

/** Homepage leadership: featured President + Vice President ×2, Head Coach, Head of Judges. */
export function LeadershipSection({ leaders, locale, t }: { leaders: Leader[]; locale: Locale; t: Dictionary }) {
  const s = t.home.leadership;
  return (
    <section id="leadership" className="anchor-section surface-light border-t border-ink-950/10 section-y">
      <div className="shell">
        <SectionIntro
          tone="light"
          label={s.label}
          title={s.title}
          lede={s.lede}
          action={
            <TextLink href={href(locale, routes.leadership)} tone="light">
              {s.cta}
            </TextLink>
          }
        />
        <div className="mt-8 sm:mt-16 lg:mt-24">
          <LeadershipShowcase leaders={leaders} locale={locale} t={t} />
        </div>
      </div>
    </section>
  );
}
