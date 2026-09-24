import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Reveal } from "@/components/motion/Reveal";
import { TextLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

export function EducationSection({ locale, t, intro = true }: { locale: Locale; t: Dictionary; intro?: boolean }) {
  const s = t.home.education;
  return (
    <section className="surface-light section-y">
      <div className="shell">
        {intro && (
          <SectionIntro
            tone="light"
            label={s.label}
            title={s.title}
            lede={s.lede}
            action={
              <TextLink href={href(locale, routes.education)} tone="light">
                {s.cta}
              </TextLink>
            }
          />
        )}
        <ol className={`grid border-t border-ink-950/15 sm:grid-cols-2 lg:grid-cols-4 ${intro ? "mt-16 lg:mt-24" : ""}`}>
          {s.items.map((item, i) => (
            <li
              key={item.title}
              className="border-b border-ink-950/15 sm:odd:border-r lg:border-b-0 lg:border-r lg:last:border-r-0"
            >
              <Reveal delay={i * 0.08} className="group flex h-full flex-col py-8 sm:px-6 lg:min-h-[22rem] lg:px-8 lg:py-10">
                <span className="font-display text-[4.5rem] font-extrabold leading-none text-ink-950/10 transition-colors duration-500 group-hover:text-azure-700/40 tabular">
                  0{i + 1}
                </span>
                <h3 className="mt-auto pt-10 t-display-sm">{item.title}</h3>
                <p className="mt-3 t-small text-ink-950/60">{item.text}</p>
                <span className="mt-6 t-label text-stone-600">{t.status.tba}</span>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
