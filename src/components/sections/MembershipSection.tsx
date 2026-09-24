import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ProcessSteps } from "@/components/membership/ProcessSteps";
import { LineReveal, Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { GlobeMotif } from "@/components/ui/Motifs";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { href, routes } from "@/lib/paths";

export function MembershipSection({ locale, t }: { locale: Locale; t: Dictionary }) {
  const s = t.home.membership;
  return (
    <section className="relative overflow-hidden border-t border-bone-50/[0.06] bg-ink-900 section-y">
      <GlobeMotif className="absolute -left-60 top-10 w-[40rem] text-bone-50 opacity-[0.04]" />
      <div className="shell relative">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <SectionLabel>{s.label}</SectionLabel>
            <LineReveal lines={s.title} className="mt-8 t-display-xl" />
            <Reveal delay={0.1}>
              <p className="mt-10 max-w-xl t-lede text-bone-100/70">{s.lede}</p>
            </Reveal>
          </div>

          <Reveal delay={0.15} className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <ul className="divide-y divide-bone-50/10 border-y border-bone-50/10">
              {(["individual", "collective"] as const).map((k) => (
                <li key={k} className="py-6">
                  <h3 className="t-display-sm">{s.types[k].title}</h3>
                  <p className="mt-2 t-small text-bone-100/60">{s.types[k].text}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="mt-20 lg:mt-28">
          <ProcessSteps steps={s.steps} />
        </div>

        <Reveal className="mt-16 flex flex-col gap-8 border-t border-bone-50/10 pt-10 lg:mt-20 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-2xl t-small text-stone-400">{s.platformNote}</p>
          <ButtonLink href={href(locale, routes.membershipApply)}>{s.cta}</ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
