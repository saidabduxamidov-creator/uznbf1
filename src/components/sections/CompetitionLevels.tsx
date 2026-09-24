import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { competitionLevels } from "@/content/competitions";
import { Reveal } from "@/components/motion/Reveal";
import { TextLink } from "@/components/ui/Button";
import { Octagram } from "@/components/ui/Motifs";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

const accent = ["bg-azure-500", "bg-bone-50", "bg-verdant-500", "bg-crimson-500"];

/** The four kinds of Federation events, as tall editorial tiles. */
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
        <ul className={`grid gap-px bg-bone-50/10 sm:grid-cols-2 lg:grid-cols-4 ${intro ? "mt-16 lg:mt-24" : ""}`}>
          {competitionLevels.map(({ level, index }, i) => (
            <li key={level} className="bg-ink-900">
              <Reveal delay={i * 0.08} className="group relative flex h-full min-h-72 flex-col overflow-hidden p-7 lg:min-h-[26rem] lg:p-9">
                <Octagram className="absolute -right-12 -top-12 w-44 text-bone-50 opacity-[0.05] transition-transform duration-[1.4s] ease-out group-hover:rotate-45" />
                <span className="font-display text-[5rem] font-extrabold leading-none text-bone-50/10 transition-colors duration-500 group-hover:text-bone-50/20 tabular">
                  {index}
                </span>
                <div className="mt-auto pt-10">
                  <span aria-hidden className={`block h-[3px] w-8 ${accent[i]} transition-[width] duration-500 group-hover:w-16`} />
                  <h3 className="mt-6 t-display-sm">{t.levels[level].title}</h3>
                  <p className="mt-3 t-small text-stone-400">{t.levels[level].text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
