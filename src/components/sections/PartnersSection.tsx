import Image from "next/image";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { MediaAsset, Partner } from "@/content/types";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { l } from "@/lib/content";
import { href, routes } from "@/lib/paths";

/**
 * Optical logo size: logos of different shapes (a wide wordmark, a tall
 * crest) get the same visual area instead of the same box, so none of them
 * dominates the row. Falls back to a neutral box when the size is unknown.
 */
function logoBox(logo: MediaAsset) {
  if (!logo.width || !logo.height) return { width: "9rem", height: "4.5rem" };
  const aspect = logo.width / logo.height;
  const width = Math.min(6.4 * Math.sqrt(aspect), 15);
  const height = Math.min(width / aspect, 5.8);
  return { width: `${(height * aspect).toFixed(2)}rem`, height: `${height.toFixed(2)}rem` };
}

const cardClass =
  "group flex h-full flex-col border border-ink-950/10 bg-white transition duration-300 ease-out hover:-translate-y-1 hover:border-ink-950/25 hover:shadow-[0_22px_44px_-28px_rgba(8,8,8,0.45)]";

export function PartnersSection({ partners, locale, t }: { partners: Partner[]; locale: Locale; t: Dictionary }) {
  const s = t.home.partners;
  const partnerHref = href(locale, `${routes.contact}?topic=partnership`);

  return (
    <section id="partners" className="anchor-section border-t border-ink-950/10 bg-bone-50 text-ink-950 [color-scheme:light] section-y">
      <div className="shell">
        <SectionIntro
          tone="light"
          label={s.label}
          title={s.title}
          lede={partners.length ? s.lede : s.emptyText}
          size="lg"
          action={
            partners.length ? undefined : (
              <ButtonLink href={partnerHref} tone="light">
                {s.cta}
              </ButtonLink>
            )
          }
        />

        {partners.length > 0 && (
          <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:mt-20 xl:grid-cols-4">
            {partners.map((p, i) => {
              const category = l(p.category, locale);
              const card = (
                <>
                  <span className="flex items-center justify-between px-6 pt-5 t-label text-stone-500">
                    <span className="tabular">{String(i + 1).padStart(2, "0")}</span>
                    {p.url && (
                      <ArrowUpRight
                        size={18}
                        className="text-ink-950/40 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-azure-700"
                      />
                    )}
                  </span>
                  <span className="flex min-h-48 flex-1 items-center justify-center px-8 py-10">
                    {p.logo ? (
                      <span className="relative block max-w-full shrink" style={logoBox(p.logo)}>
                        <Image
                          src={p.logo.src}
                          alt={p.logo.alt[locale] || p.name || ""}
                          fill
                          sizes="260px"
                          className="object-contain transition duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      </span>
                    ) : (
                      <span className="t-display-sm text-ink-950/70">{p.name}</span>
                    )}
                  </span>
                  <span className="block border-t border-ink-950/10 px-6 py-5">
                    <span className="block font-semibold leading-snug text-ink-950">{p.name}</span>
                    {category && <span className="mt-1 block t-small text-stone-600">{category}</span>}
                  </span>
                </>
              );
              return (
                <li key={p.slug}>
                  <Reveal delay={i * 0.07} className="h-full">
                    {p.url ? (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cardClass}
                        aria-label={`${p.name ?? ""}${category ? ` — ${category}` : ""}. ${s.visit}`}
                      >
                        {card}
                      </a>
                    ) : (
                      <div className={cardClass}>{card}</div>
                    )}
                  </Reveal>
                </li>
              );
            })}

            {/* Invitation to become a partner: keeps the row balanced and doubles as the call to action. */}
            <li>
              <Reveal delay={partners.length * 0.07} className="h-full">
                <a
                  href={partnerHref}
                  className="group flex h-full min-h-72 flex-col justify-between border border-dashed border-ink-950/25 p-6 transition-colors duration-300 hover:border-azure-600 hover:bg-azure-500/[0.04]"
                >
                  <span
                    aria-hidden
                    className="grid size-11 place-items-center border border-ink-950/15 text-xl leading-none text-ink-950/60 transition-colors group-hover:border-azure-600 group-hover:text-azure-700"
                  >
                    +
                  </span>
                  <span className="mt-10 block">
                    <span className="block t-display-sm">{s.inviteTitle}</span>
                    <span className="mt-3 block t-small text-ink-950/65">{s.inviteText}</span>
                  </span>
                  <span className="mt-8 inline-flex items-center gap-2 t-nav text-ink-950 transition-colors group-hover:text-azure-700">
                    {s.cta}
                    <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </a>
              </Reveal>
            </li>
          </ul>
        )}
      </div>
    </section>
  );
}
