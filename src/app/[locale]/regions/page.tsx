import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { UzbekistanMap } from "@/components/regions/UzbekistanMap";
import { mapLabels, toMapRegions } from "@/components/regions/mapData";
import { getRegions } from "@/lib/content";
import { resolveLocale } from "@/lib/page";
import { routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/regions">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.regions, title: t.pages.regions.title, description: t.pages.regions.lede });
}

export default async function RegionsPage({ params }: PageProps<"/[locale]/regions">) {
  const { locale, t } = await resolveLocale(params);
  const regions = await getRegions();
  return (
    <>
      <PageHero
        locale={locale}
        t={t}
        label={t.pages.regions.label}
        title={t.pages.regions.title}
        lede={t.home.regions.lede}
        crumbs={[{ name: t.nav.regions, path: routes.regions }]}
      />
      <section className="bg-ink-950 pb-[var(--section-y)]">
        <div className="shell">
          <Reveal className="border-t border-bone-50/10 pt-14">
            <UzbekistanMap regions={toMapRegions(regions, locale)} labels={mapLabels(t)} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
