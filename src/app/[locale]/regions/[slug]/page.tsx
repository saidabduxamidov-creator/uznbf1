import { notFound } from "next/navigation";
import { UZ_MAP_PATHS, UZ_MAP_VIEWBOX } from "@/content/geo/uzbekistan-map";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { getRegion, getRegions, l } from "@/lib/content";
import { resolveLocale } from "@/lib/page";
import { href, routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";
import Link from "next/link";

export async function generateMetadata({ params }: PageProps<"/[locale]/regions/[slug]">) {
  const { locale, t } = await resolveLocale(params);
  const { slug } = await params;
  const region = await getRegion(slug);
  if (!region) return {};
  return buildMetadata({
    locale,
    path: `${routes.regions}/${slug}`,
    title: `${l(region.name, locale)} — ${t.pages.regions.branchTitle}`,
    description: t.pages.regions.lede,
  });
}

export default async function RegionPage({ params }: PageProps<"/[locale]/regions/[slug]">) {
  const { locale, t } = await resolveLocale(params);
  const { slug } = await params;
  const region = await getRegion(slug);
  if (!region) notFound();
  const all = await getRegions();
  const p = t.pages.regions;
  const b = region.branch;

  const stats: Array<[string, string | number | null]> = [
    [t.home.regions.representative, b ? l(b.representative, locale) : null],
    [p.clubsTitle, b?.clubs ?? null],
    [p.athletesTitle, b?.athletes ?? null],
    [p.eventsTitle, b?.events ?? null],
  ];

  return (
    <>
      <PageHero
        locale={locale}
        t={t}
        label={`${t.home.regions.center}: ${l(region.center, locale)}`}
        title={l(region.name, locale)}
        crumbs={[
          { name: t.nav.regions, path: routes.regions },
          { name: l(region.name, locale), path: `${routes.regions}/${slug}` },
        ]}
        size="lg"
      >
        {b && (
          <Chip tone="verdant" dot>
            {p.branchTitle}
          </Chip>
        )}
      </PageHero>

      <section className="bg-ink-900 section-y">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-6">
            <svg viewBox={UZ_MAP_VIEWBOX} className="h-auto w-full" role="img" aria-label={l(region.name, locale)}>
              {UZ_MAP_PATHS.map(({ id, d }) => (
                <path
                  key={id}
                  d={d}
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={id === slug ? 1.5 : 0.7}
                  className={
                    id === slug
                      ? "fill-azure-500/40 stroke-azure-400"
                      : id === "aral-sea"
                        ? "fill-azure-500/5 stroke-azure-500/20"
                        : "fill-ink-700 stroke-bone-50/20"
                  }
                />
              ))}
            </svg>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5 lg:col-start-8">
            <h2 className="t-display-md">{p.branchTitle}</h2>
            {b ? (
              <>
                <dl className="mt-8 grid grid-cols-2 gap-px bg-bone-50/10">
                  {stats
                    .filter(([, v]) => v != null && v !== "")
                    .map(([k, v]) => (
                      <div key={k} className="bg-ink-900 py-5 pr-4">
                        <dt className="t-label text-stone-500">{k}</dt>
                        <dd className="mt-2 text-2xl text-bone-50 tabular">{v}</dd>
                      </div>
                    ))}
                </dl>
                {(b.contact?.phone || b.contact?.email) && (
                  <div className="mt-8 border-t border-bone-50/10 pt-8">
                    <h3 className="t-label text-stone-400">{p.contactTitle}</h3>
                    <p className="mt-3 space-y-1 t-body text-bone-100/80">
                      {b.contact?.phone && <a className="block hover:text-azure-400" href={`tel:${b.contact.phone.replace(/\s/g, "")}`}>{b.contact.phone}</a>}
                      {b.contact?.email && <a className="block hover:text-azure-400" href={`mailto:${b.contact.email}`}>{b.contact.email}</a>}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <p className="mt-5 max-w-md t-body text-bone-100/65">{p.notEstablished}</p>
            )}
            <ButtonLink href={href(locale, routes.membershipApply)} className="mt-10">
              {p.joinCta}
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      <section className="bg-ink-950 section-y">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="t-display-md">{p.listTitle}</h2>
            <TextLink href={href(locale, routes.regions)}>{t.nav.regions}</TextLink>
          </div>
          <ul className="mt-10 grid border-t border-bone-50/10 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {all.map((r) => (
              <li key={r.slug} className="border-b border-bone-50/10">
                <Link
                  href={href(locale, `${routes.regions}/${r.slug}`)}
                  aria-current={r.slug === slug ? "page" : undefined}
                  className={`block py-4 pr-4 transition-colors ${r.slug === slug ? "text-azure-400" : "text-bone-100/75 hover:text-bone-50"}`}
                >
                  {l(r.name, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
