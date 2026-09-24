import Image from "next/image";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Partner } from "@/content/types";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

export function PartnersSection({ partners, locale, t }: { partners: Partner[]; locale: Locale; t: Dictionary }) {
  const s = t.home.partners;
  const partnerHref = href(locale, `${routes.contact}?topic=partnership`);
  return (
    <section className="border-t border-ink-950/10 bg-bone-50 text-ink-950 [color-scheme:light] section-y">
      <div className="shell">
        <SectionIntro
          tone="light"
          label={s.label}
          title={s.title}
          lede={partners.length ? s.lede : s.emptyText}
          size="lg"
          action={
            partners.length ? (
              <TextLink href={partnerHref} tone="light">
                {s.cta}
              </TextLink>
            ) : (
              <ButtonLink href={partnerHref} tone="light">
                {s.cta}
              </ButtonLink>
            )
          }
        />
        {partners.length > 0 && (
          <Reveal className="mt-16 lg:mt-20">
            <ul className="grid grid-cols-2 gap-px bg-ink-950/10 sm:grid-cols-3 lg:grid-cols-6">
              {partners.map((p) => {
                const logo = p.logo ? (
                  <Image
                    src={p.logo.src}
                    alt={p.logo.alt[locale] || p.name || ""}
                    fill
                    sizes="200px"
                    className="object-contain p-6 grayscale transition duration-500 hover:grayscale-0"
                  />
                ) : (
                  <span className="t-display-sm text-ink-950/70">{p.name}</span>
                );
                return (
                  <li key={p.slug} className="relative grid aspect-[3/2] place-items-center bg-bone-50 text-center">
                    {p.url ? (
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="relative grid h-full w-full place-items-center" aria-label={p.name ?? undefined}>
                        {logo}
                      </a>
                    ) : (
                      logo
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}
