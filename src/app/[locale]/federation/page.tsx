import Link from "next/link";
import { organization } from "@/content/organization";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRight, DocumentIcon } from "@/components/ui/icons";
import { Octagram } from "@/components/ui/Motifs";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { resolveLocale } from "@/lib/page";
import { href, routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/federation">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.federation, title: t.pages.federation.title, description: t.pages.federation.lede });
}

export default async function FederationPage({ params }: PageProps<"/[locale]/federation">) {
  const { locale, t } = await resolveLocale(params);
  const p = t.pages.federation;

  const pending = <span className="text-stone-600">{t.common.pendingCharter}</span>;

  return (
    <>
      <PageHero
        locale={locale}
        t={t}
        label={p.label}
        title={p.title}
        lede={p.lede}
        crumbs={[{ name: t.nav.federation, path: routes.federation }]}
      />

      {/* Official identity */}
      <section className="surface-light section-y">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <SectionLabel tone="light">{p.identityTitle}</SectionLabel>
            <p className="mt-8 font-display text-[clamp(5rem,14vw,11rem)] font-extrabold leading-[0.8] tabular">
              {organization.established}
            </p>
            <p className="mt-4 t-label text-stone-600">{p.established}</p>
          </div>
          <dl className="divide-y divide-ink-950/10 border-y border-ink-950/10 lg:col-span-7 lg:col-start-6">
            <div className="grid gap-3 py-7 sm:grid-cols-3 sm:gap-6">
              <dt className="t-label text-stone-600">{p.names}</dt>
              <dd className="space-y-4 sm:col-span-2">
                {(["uz", "ru", "en"] as const).map((l) => (
                  <p key={l} lang={l} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="w-7 shrink-0 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-azure-700">{l}</span>
                    <span className="text-lg text-ink-950">{organization.officialName[l]}</span>
                    {!organization.officialNameVerified[l] && (
                      <span className="text-[0.66rem] uppercase tracking-[0.14em] text-stone-600">({t.common.pendingCharter})</span>
                    )}
                  </p>
                ))}
                <p className="flex items-baseline gap-3">
                  <span className="w-7 shrink-0" />
                  <span className="font-display text-2xl font-extrabold tracking-[0.04em]">{organization.shortName}</span>
                </p>
              </dd>
            </div>
            <div className="grid gap-3 py-7 sm:grid-cols-3 sm:gap-6">
              <dt className="t-label text-stone-600">{p.legalForm}</dt>
              <dd className="text-lg sm:col-span-2">{organization.legalForm?.[locale] ?? pending}</dd>
            </div>
            <div className="grid gap-3 py-7 sm:grid-cols-3 sm:gap-6">
              <dt className="t-label text-stone-600">{p.address}</dt>
              <dd className="text-lg sm:col-span-2">{organization.address?.[locale] ?? pending}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Mission */}
      <section className="bg-ink-900 section-y">
        <div className="shell">
          <SectionIntro label={p.missionTitle} title={t.home.mission.title} lede={t.home.mission.lede} />
          <ol className="mt-16 grid gap-px bg-bone-50/10 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4">
            {t.home.mission.principles.map((pr, i) => (
              <li key={pr.title} className="bg-ink-900">
                <Reveal delay={i * 0.08} className="flex h-full flex-col py-8 sm:p-8 lg:min-h-72">
                  <span className="font-display text-sm font-bold tracking-[0.2em] text-azure-400 tabular">0{i + 1}</span>
                  <h3 className="mt-auto pt-12 t-display-sm">{pr.title}</h3>
                  <p className="mt-3 t-small text-bone-100/60">{pr.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Activities */}
      <section className="surface-light section-y">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <SectionLabel tone="light">{p.activitiesTitle}</SectionLabel>
            <p className="mt-8 max-w-sm t-lede text-ink-950/70">{p.activitiesLede}</p>
          </div>
          <ul className="border-t border-ink-950/15 lg:col-span-8">
            {p.activities.map((a, i) => (
              <li key={a} className="border-b border-ink-950/15">
                <Reveal delay={i * 0.05} className="flex items-baseline gap-6 py-5 lg:py-6">
                  <span className="w-8 font-display text-sm font-bold text-stone-500 tabular">0{i + 1}</span>
                  <span className="t-display-md">{a}</span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Structure */}
      <section className="bg-ink-950 section-y">
        <div className="shell">
          <SectionIntro label={t.nav.federation} title={p.structureTitle} lede={p.structureText} size="lg" />
          <div className="mt-16 grid gap-4 md:grid-cols-2">
            {(
              [
                [p.structureLeadership, routes.leadership, t.pages.leadership.lede],
                [p.structureRegions, routes.regions, t.pages.regions.lede],
              ] as const
            ).map(([title, path, text]) => (
              <Link
                key={path}
                href={href(locale, path)}
                className="group relative flex min-h-64 flex-col justify-between overflow-hidden border border-bone-50/10 p-8 transition-colors duration-500 hover:border-azure-500/60 lg:p-10"
              >
                <Octagram className="absolute -right-10 -top-10 w-48 text-bone-50 opacity-[0.06] transition-transform duration-1000 group-hover:rotate-45" />
                <p className="max-w-sm t-small text-bone-100/60">{text}</p>
                <span className="mt-12 flex items-end justify-between gap-6">
                  <span className="t-display-md">{title}</span>
                  <ArrowRight className="mb-2 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Charter */}
      <section className="surface-light section-y">
        <div className="shell">
        <div className="grid items-center gap-10 border border-ink-950/15 p-8 sm:p-12 lg:grid-cols-12 lg:p-16">
          <DocumentIcon size={56} className="text-azure-700 lg:col-span-1" />
          <div className="lg:col-span-7">
            <h2 className="t-display-lg">{p.charterTitle}</h2>
            <p className="mt-5 max-w-xl t-body text-ink-950/70">{p.charterText}</p>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <ButtonLink href={href(locale, routes.documents)} tone="light">
              {p.charterCta}
            </ButtonLink>
          </div>
        </div>
        </div>
      </section>
    </>
  );
}
