import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Partner } from "@/content/types";
import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { TextLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

export function PartnersSection({ partners, locale, t }: { partners: Partner[]; locale: Locale; t: Dictionary }) {
  const s = t.home.partners;
  return (
    <section className="border-t border-ink-950/10 bg-bone-50 text-ink-950 [color-scheme:light] section-y">
      <div className="shell">
        <SectionIntro
          tone="light"
          label={s.label}
          title={s.title}
          lede={s.lede}
          size="lg"
          action={
            <TextLink href={href(locale, `${routes.contact}?topic=partnership`)} tone="light">
              {s.cta}
            </TextLink>
          }
        />
        <Reveal className="mt-16 lg:mt-20">
          <ul className="grid grid-cols-2 gap-px bg-ink-950/10 sm:grid-cols-3 lg:grid-cols-6">
            {partners.map((p, i) => (
              <li key={p.slug} className="grid aspect-[3/2] place-items-center bg-bone-50 p-6">
                {p.logo ? (
                  <a href={p.url ?? undefined} target="_blank" rel="noopener noreferrer" className="relative h-full w-full">
                    <Image src={p.logo.src} alt={p.logo.alt[locale]} fill sizes="200px" className="object-contain grayscale transition hover:grayscale-0" />
                  </a>
                ) : (
                  <span className="flex flex-col items-center gap-2 text-ink-950/25">
                    <span aria-hidden className="grid size-9 place-items-center border border-dashed border-current font-display text-xs font-bold">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[0.62rem] font-medium uppercase tracking-[0.2em]">{s.slot}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
