import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { media } from "@/content/media";
import { LineReveal, MaskReveal, Reveal } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { SectionLabel } from "@/components/ui/SectionLabel";

export function Statement({ locale, t }: { locale: Locale; t: Dictionary }) {
  const s = t.home.statement;
  return (
    <section className="grain relative overflow-hidden bg-ink-950 section-y">
      <div className="shell relative">
        <SectionLabel>{s.label}</SectionLabel>
        <LineReveal
          lines={s.title}
          className="relative z-10 mt-8 t-display-2xl"
        />

        <div className="mt-12 grid gap-10 lg:-mt-16 lg:grid-cols-12 lg:gap-10">
          <MaskReveal className="lg:col-span-8 lg:col-start-5">
            <MediaFrame
                media={media.statement}
                locale={locale}
                patternId="statement-girih"
                caption={`${s.caption} — ${t.common.imagePending}`}
                sizes="(min-width: 1024px) 66vw, 100vw"
                className="aspect-[4/5] sm:aspect-[16/10] lg:aspect-[16/9]"
              />
          </MaskReveal>
          <Reveal className="lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:self-end">
            <p className="max-w-md t-lede text-bone-100/75">{s.text}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
