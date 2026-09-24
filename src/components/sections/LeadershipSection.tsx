import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Leader } from "@/content/types";
import { LeadershipGrid } from "@/components/leadership/LeaderCards";
import { Reveal } from "@/components/motion/Reveal";
import { TextLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

export function LeadershipSection({ leaders, locale, t }: { leaders: Leader[]; locale: Locale; t: Dictionary }) {
  const s = t.home.leadership;
  return (
    <section className="surface-light section-y">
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
        <Reveal className="mt-16 lg:mt-24">
          <LeadershipGrid leaders={leaders} locale={locale} t={t} />
        </Reveal>
      </div>
    </section>
  );
}
