import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Region } from "@/content/types";
import { Reveal } from "@/components/motion/Reveal";
import { UzbekistanMap } from "@/components/regions/UzbekistanMap";
import { mapLabels, toMapRegions } from "@/components/regions/mapData";
import { TextLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

export function RegionsSection({ regions, locale, t }: { regions: Region[]; locale: Locale; t: Dictionary }) {
  const s = t.home.regions;
  return (
    <section id="regions" className="anchor-section grain relative overflow-hidden bg-ink-950 section-y">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: "radial-gradient(50% 50% at 35% 55%, rgba(25,167,203,0.07), transparent 70%)" }}
      />
      <div className="shell relative">
        <SectionIntro
          label={s.label}
          title={s.title}
          lede={s.lede}
          action={<TextLink href={href(locale, routes.regions)}>{s.cta}</TextLink>}
        />
        <Reveal className="mt-8 sm:mt-16 lg:mt-20">
          <UzbekistanMap regions={toMapRegions(regions, locale)} labels={mapLabels(t)} />
        </Reveal>
      </div>
    </section>
  );
}
