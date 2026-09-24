import { notFound } from "next/navigation";
import { competitions as allCompetitions } from "@/content/competitions";
import { PageHeroCrumbsOnly } from "@/components/layout/PageHeroCrumbsOnly";
import { EventFacts } from "@/components/competitions/EventFacts";
import { statusTone } from "@/components/competitions/EventCard";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Chip, TemplateChip } from "@/components/ui/Chip";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { TemplateNotice } from "@/components/ui/TemplateNotice";
import { getCompetition, l } from "@/lib/content";
import { resolveLocale } from "@/lib/page";
import { absoluteUrl, href, routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/layout/JsonLd";
import { organizationSchema } from "@/lib/structured-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return allCompetitions.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/competitions/[slug]">) {
  const { locale, t } = await resolveLocale(params);
  const { slug } = await params;
  const event = await getCompetition(slug);
  if (!event) return {};
  return buildMetadata({
    locale,
    path: `${routes.competitions}/${slug}`,
    title: l(event.name, locale) ?? t.pages.competitions.title,
    description: l(event.summary, locale) ?? t.pages.competitions.lede,
    noindex: event.placeholder,
  });
}

export default async function CompetitionPage({ params }: PageProps<"/[locale]/competitions/[slug]">) {
  const { locale, t } = await resolveLocale(params);
  const { slug } = await params;
  const event = await getCompetition(slug);
  if (!event) notFound();
  const p = t.pages.competitions;
  const name = l(event.name, locale) ?? t.common.tba;
  const categories = l(event.categories, locale) ?? [];

  return (
    <>
      {!event.placeholder && event.startDate && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "SportsEvent",
            name,
            startDate: event.startDate,
            ...(event.endDate ? { endDate: event.endDate } : {}),
            url: absoluteUrl(`/${locale}${routes.competitions}/${slug}`),
            ...(event.venue
              ? { location: { "@type": "Place", name: l(event.venue, locale), address: l(event.city, locale) } }
              : {}),
            organizer: organizationSchema(locale),
          }}
        />
      )}
      <section className="grain relative overflow-hidden bg-ink-950 pb-16 pt-[120px] lg:pb-24 lg:pt-[150px]">
        <div className="shell">
          <PageHeroCrumbsOnly
            locale={locale}
            t={t}
            crumbs={[
              { name: t.nav.competitions, path: routes.competitions },
              { name, path: `${routes.competitions}/${slug}` },
            ]}
          />
          <div className="mt-14 flex flex-wrap items-center gap-2 animate-fade-up lg:mt-20">
            <Chip tone={statusTone(event.status)} dot>
              {t.status[event.status]}
            </Chip>
            <Chip tone="muted">{t.levels[event.level].title}</Chip>
            {event.placeholder && <TemplateChip label={t.common.template} className="text-stone-400" />}
          </div>
          <h1 className="mt-8 max-w-[18ch] t-display-xl [overflow-wrap:anywhere]">
            <span className="block overflow-hidden pb-[0.05em]">
              <span className="block animate-line-up [animation-delay:120ms]">{name}</span>
            </span>
          </h1>
          {event.summary && (
            <p className="mt-8 max-w-2xl t-lede text-bone-100/70 animate-fade-up [animation-delay:300ms]">
              {l(event.summary, locale)}
            </p>
          )}
          {event.placeholder && <TemplateNotice text={t.common.templateNotice} className="mt-10 max-w-2xl" />}
        </div>
      </section>

      <section className="bg-ink-900 section-y">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <MediaFrame
              media={event.image}
              locale={locale}
              patternId="event-hero"
              caption={t.common.imagePending}
              priority
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="aspect-[16/10]"
            />
            <Reveal className="mt-14">
              <h2 className="t-display-md">{p.about}</h2>
              <div className="mt-6 space-y-5 t-lede text-bone-100/70">
                {(l(event.body, locale) ?? []).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </Reveal>
            {categories.length > 0 && (
              <Reveal className="mt-14">
                <h2 className="t-display-md">{p.categories}</h2>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {categories.map((c, i) => (
                    <li key={i}>
                      <Chip tone="outline" className="h-9 px-4 text-bone-100">
                        {c}
                      </Chip>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="lg:sticky lg:top-28">
              <h2 className="t-label text-stone-400">{p.details}</h2>
              <EventFacts event={event} locale={locale} t={t} layout="sidebar" className="mt-5" />
              <div className="mt-8 border-t border-bone-50/10 pt-8">
                <h2 className="t-label text-stone-400">{p.registration}</h2>
                {event.status === "registration-open" && event.registrationUrl ? (
                  <ButtonLink href={event.registrationUrl} className="mt-5 w-full">
                    {t.home.next.register}
                  </ButtonLink>
                ) : (
                  <p className="mt-4 t-small text-bone-100/60">{p.registrationClosed}</p>
                )}
                <ButtonLink href={href(locale, routes.documents)} variant="secondary" arrow={false} className="mt-3 w-full">
                  {p.regulations}
                </ButtonLink>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
