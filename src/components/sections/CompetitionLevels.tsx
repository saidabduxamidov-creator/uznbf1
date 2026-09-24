import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { competitionLevels } from "@/content/competitions";
import { Reveal } from "@/components/motion/Reveal";
import { TextLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

/** Competition structure — the four kinds of Federation events, as an editorial rail. */
export function CompetitionLevels({ locale, t, intro = true }: { locale: Locale; t: Dictionary; intro?: boolean }) {
  const s = t.home.competitions;
  return (
    <section className="bg-ink-900 section-y">
      <div className="shell">
        {intro && (
          <SectionIntro
            label={s.label}
            title={s.title}
            lede={s.lede}
            action={<TextLink href={href(locale, routes.competitions)}>{s.cta}</TextLink>}
          />
        )}
      </div>

      <div className={intro ? "mt-16 lg:mt-24" : ""}>
        <ul className="no-scrollbar shell flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 sm:gap-6 lg:grid lg:grid-cols-4 lg:overflow-visible">
          {competitionLevels.map(({ level, index }, i) => (
            <li key={level} className="w-[78%] shrink-0 snap-start xs:w-[60%] sm:w-[44%] lg:w-auto">
              <Reveal delay={i * 0.08} className="group h-full">
                <article className="flex h-full flex-col">
                  <MediaFrame
                    media={null}
                    locale={locale}
                    patternId={`level-${level}`}
                    index={index}
                    caption={t.common.imagePending}
                    sizes="(min-width: 1024px) 25vw, 70vw"
                    className="aspect-[4/5] transition-transform duration-700 ease-out group-hover:scale-[0.985]"
                  />
                  <div className="mt-6 flex items-center justify-between gap-4">
                    <Chip tone="muted" dot>
                      {t.status.tba}
                    </Chip>
                  </div>
                  <h3 className="mt-5 t-display-sm">{t.levels[level].title}</h3>
                  <p className="mt-3 t-small text-stone-400">{t.levels[level].text}</p>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
