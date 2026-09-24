import type { Dictionary } from "@/i18n/dictionaries";
import { Reveal } from "@/components/motion/Reveal";
import { CommunityIcon, InformationIcon, InitiativeIcon, ParticipateIcon } from "@/components/ui/icons";
import { SectionIntro } from "@/components/ui/SectionIntro";

const icons = [ParticipateIcon, CommunityIcon, InitiativeIcon, InformationIcon];

export function BenefitsSection({ t, headingAs = "h2" }: { t: Dictionary; headingAs?: "h2" }) {
  const s = t.home.benefits;
  return (
    <section className="surface-light section-y">
      <div className="shell">
        <SectionIntro tone="light" label={s.label} title={s.title} lede={s.lede} size="lg" as={headingAs} />
        <ul className="mt-16 grid gap-px bg-ink-950/10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {s.items.map((item, i) => {
            const Icon = icons[i];
            return (
              <li key={item.title} className="bg-bone-100">
                <Reveal delay={i * 0.08} className="group flex h-full flex-col py-8 sm:p-8 lg:min-h-80">
                  <Icon size={32} className="text-ink-950 transition-colors duration-300 group-hover:text-azure-700" />
                  <h3 className="mt-auto pt-14 t-display-sm">{item.title}</h3>
                  <p className="mt-3 t-small text-ink-950/60">{item.text}</p>
                </Reveal>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 t-small text-stone-600">{s.note}</p>
      </div>
    </section>
  );
}
