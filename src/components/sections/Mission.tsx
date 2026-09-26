import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { LineReveal, Reveal } from "@/components/motion/Reveal";
import { TextLink } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { href, routes } from "@/lib/paths";

export function Mission({ locale, t }: { locale: Locale; t: Dictionary }) {
  const s = t.home.mission;
  return (
    <section id="federation" className="anchor-section surface-light section-y">
      <div className="shell">
        <SectionLabel tone="light">{s.label}</SectionLabel>
        <LineReveal lines={s.title} className="mt-8 max-w-[16ch] t-display-xl lg:max-w-none" />

        <div className="mt-16 grid gap-14 lg:mt-24 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-4">
            <p className="t-lede text-ink-950/75">{s.lede}</p>
            <TextLink href={href(locale, routes.federation)} tone="light" className="mt-10">
              {s.cta}
            </TextLink>
          </Reveal>

          <ol className="grid gap-px bg-ink-950/10 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {s.principles.map((p, i) => (
              <li key={p.title} className="bg-bone-100">
                <Reveal delay={i * 0.08} className="flex h-full flex-col py-8 sm:p-8 lg:min-h-64 lg:p-10">
                  <span className="font-display text-sm font-bold tracking-[0.2em] text-azure-700 tabular">
                    0{i + 1}
                  </span>
                  <div className="pt-6 lg:pt-10">
                    <h3 className="t-display-sm">{p.title}</h3>
                    <p className="mt-4 max-w-sm t-body text-ink-950/65">{p.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
