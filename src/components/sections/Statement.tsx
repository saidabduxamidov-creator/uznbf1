import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { MediaAsset } from "@/content/types";
import { LineReveal, MaskReveal, Reveal } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { Octagram } from "@/components/ui/Motifs";
import { SectionLabel } from "@/components/ui/SectionLabel";

const accents = ["bg-azure-500", "bg-crimson-500", "bg-verdant-500"];

/**
 * "More than a sport." With a photograph: editorial image composition.
 * Without: the three values of the sport as a typographic composition.
 */
export function Statement({ locale, t, photo }: { locale: Locale; t: Dictionary; photo: MediaAsset | null }) {
  const s = t.home.statement;
  return (
    <section className="grain relative overflow-hidden bg-ink-950 section-y">
      <Octagram className="pointer-events-none absolute -left-40 top-1/2 w-[36rem] -translate-y-1/2 text-bone-50 opacity-[0.04]" />
      <div className="shell relative">
        <SectionLabel>{s.label}</SectionLabel>
        <LineReveal lines={s.title} className="relative z-10 mt-8 t-display-2xl" />

        {photo ? (
          <div className="mt-12 grid gap-10 lg:-mt-16 lg:grid-cols-12 lg:gap-10">
            <MaskReveal className="lg:col-span-8 lg:col-start-5">
              <MediaFrame
                media={photo}
                locale={locale}
                patternId="statement-girih"
                sizes="(min-width: 1024px) 66vw, 100vw"
                className="aspect-[4/5] sm:aspect-[16/10] lg:aspect-[16/9]"
              />
            </MaskReveal>
            <Reveal className="lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:self-end">
              <p className="max-w-md t-lede text-bone-100/75">{s.text}</p>
            </Reveal>
          </div>
        ) : (
          <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-4">
              <p className="max-w-md t-lede text-bone-100/75">{s.text}</p>
            </Reveal>
            <ol className="grid border-t border-bone-50/10 lg:col-span-7 lg:col-start-6">
              {s.values.map((v, i) => (
                <li key={v} className="border-b border-bone-50/10">
                  <Reveal delay={i * 0.1} className="group flex items-center justify-between gap-6 py-6 lg:py-8">
                    <span className="flex items-center gap-6">
                      <span className="font-display text-sm font-bold text-stone-500 tabular">0{i + 1}</span>
                      <span className="t-display-lg text-bone-50/90 transition-colors duration-500 group-hover:text-bone-50">
                        {v}
                      </span>
                    </span>
                    <span aria-hidden className={`h-[3px] w-10 shrink-0 ${accents[i]} transition-[width] duration-500 group-hover:w-20`} />
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
