import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Competition } from "@/content/types";
import { EventFacts } from "@/components/competitions/EventFacts";
import { statusTone } from "@/components/competitions/EventCard";
import { LineReveal, Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Octagram } from "@/components/ui/Motifs";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { l } from "@/lib/content";
import { href, routes } from "@/lib/paths";

/**
 * "Next competition" panel. Shows the next real event when one is published;
 * otherwise an honest "to be announced" state with the same structure.
 */
export function NextCompetition({
  event,
  locale,
  t,
}: {
  event: Competition | null;
  locale: Locale;
  t: Dictionary;
}) {
  const s = t.home.next;
  const title = event ? (l(event.name, locale) ?? s.emptyTitle) : s.emptyTitle;

  return (
    <section className="bg-ink-900 pt-[var(--section-y)]">
      <div className="shell">
        <SectionLabel>{s.label}</SectionLabel>

        <div className="relative mt-10 overflow-hidden border border-bone-50/10 bg-ink-900">
          <Octagram className="absolute -right-24 -top-24 w-[28rem] text-bone-50 opacity-[0.05]" />
          <div
            aria-hidden
            className="absolute inset-0"
            style={{ background: "radial-gradient(60% 80% at 100% 0%, rgba(25,167,203,0.08), transparent 70%)" }}
          />

          <div className="relative grid lg:grid-cols-12">
            <div className="flex flex-col p-6 sm:p-10 lg:col-span-7 lg:p-14">
              <div className="flex flex-wrap items-center gap-3">
                <p className="t-label text-stone-400">{s.title}</p>
                <Chip tone={event ? statusTone(event.status) : "muted"} dot>
                  {event ? t.status[event.status] : t.status.tba}
                </Chip>
              </div>
              <LineReveal as="h2" lines={[title]} className="mt-8 max-w-[18ch] t-display-lg" />
              <Reveal delay={0.1}>
                <p className="mt-8 max-w-lg t-body text-bone-100/65">
                  {event ? (l(event.summary, locale) ?? s.emptyText) : s.emptyText}
                </p>
              </Reveal>
              <div className="mt-12 flex flex-col gap-3 xs:flex-row lg:mt-auto lg:pt-14">
                {event ? (
                  <>
                    {event.status === "registration-open" && event.registrationUrl ? (
                      <ButtonLink href={event.registrationUrl}>{s.register}</ButtonLink>
                    ) : null}
                    <ButtonLink
                      href={href(locale, `${routes.competitions}/${event.slug}`)}
                      variant={event.status === "registration-open" ? "secondary" : "primary"}
                    >
                      {s.view}
                    </ButtonLink>
                  </>
                ) : (
                  <>
                    <ButtonLink href={href(locale, routes.competitions)}>{s.calendar}</ButtonLink>
                    <ButtonLink href={href(locale, routes.membershipApply)} variant="secondary" arrow={false}>
                      {t.nav.join}
                    </ButtonLink>
                  </>
                )}
              </div>
            </div>
            <div className="border-t border-bone-50/10 p-6 sm:p-10 lg:col-span-5 lg:border-l lg:border-t-0 lg:p-14">
              <EventFacts event={event} locale={locale} t={t} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
