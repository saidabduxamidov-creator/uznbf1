import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Competition } from "@/content/types";
import { EventFacts } from "@/components/competitions/EventFacts";
import { statusTone } from "@/components/competitions/EventCard";
import { LineReveal, Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Octagram } from "@/components/ui/Motifs";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { l } from "@/lib/content";
import { href, routes, type RouteKey } from "@/lib/paths";

/** Featured / next competition. Without one, a clear "calendar coming soon" panel. */
export function NextCompetition({ event, locale, t }: { event: Competition | null; locale: Locale; t: Dictionary }) {
  const s = t.home.next;

  return (
    <section id="competitions" className="anchor-section bg-ink-900 pt-[var(--section-y)]">
      <div className="shell">
        <SectionLabel>{s.label}</SectionLabel>

        <div className="relative mt-6 overflow-hidden border sm:mt-10 border-bone-50/10">
          <Octagram className="absolute -right-24 -top-24 w-[28rem] text-bone-50 opacity-[0.05]" />
          <div
            aria-hidden
            className="absolute inset-0"
            style={{ background: "radial-gradient(60% 80% at 100% 0%, rgba(25,167,203,0.10), transparent 70%)" }}
          />

          {event ? (
            <div className="relative grid lg:grid-cols-12">
              <div className="flex flex-col p-5 sm:p-10 lg:col-span-7 lg:p-14">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="t-label text-stone-400">{s.title}</p>
                  <Chip tone={statusTone(event.status)} dot>
                    {t.status[event.status]}
                  </Chip>
                </div>
                <LineReveal as="h2" lines={[l(event.name, locale) ?? s.title]} className="mt-5 max-w-[18ch] t-display-lg sm:mt-8" />
                {event.summary && (
                  <Reveal delay={0.1}>
                    <p className="mt-4 max-w-lg t-small text-bone-100/65 sm:mt-8 sm:t-body">{l(event.summary, locale)}</p>
                  </Reveal>
                )}
                <div className="mt-6 flex flex-col gap-3 xs:flex-row sm:mt-12 lg:mt-auto lg:pt-14">
                  {event.status === "registration-open" && event.registrationUrl && (
                    <ButtonLink href={event.registrationUrl}>{s.register}</ButtonLink>
                  )}
                  <ButtonLink
                    href={href(locale, `${routes.competitions}/${event.slug}`)}
                    variant={event.status === "registration-open" && event.registrationUrl ? "secondary" : "primary"}
                  >
                    {s.view}
                  </ButtonLink>
                </div>
              </div>
              <div className="border-t border-bone-50/10 p-5 sm:p-10 lg:col-span-5 lg:border-l lg:border-t-0 lg:p-12">
                {event.image && (
                  <MediaFrame
                    media={event.image}
                    locale={locale}
                    patternId={`featured-${event.slug}`}
                    sizes="(min-width: 1024px) 35vw, 100vw"
                    className="mb-5 aspect-[16/9] border border-bone-50/10 sm:mb-8 lg:mb-10"
                  />
                )}
                <EventFacts event={event} locale={locale} t={t} layout="sidebar" />
              </div>
            </div>
          ) : (
            <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:items-end lg:p-14">
              <div className="lg:col-span-8">
                <LineReveal as="h2" lines={[s.emptyTitle]} className="max-w-[18ch] t-display-lg" />
                <Reveal delay={0.1}>
                  <p className="mt-6 max-w-xl t-lede text-bone-100/65">{s.emptyText}</p>
                </Reveal>
              </div>
              <Reveal delay={0.15} className="flex flex-col gap-3 xs:flex-row lg:col-span-4 lg:justify-end">
                <ButtonLink href={href(locale, routes[s.emptyCtaRoute as RouteKey] ?? routes.membershipApply)}>{s.emptyCta}</ButtonLink>
              </Reveal>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
