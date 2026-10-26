import Image from "next/image";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { MediaAsset, Partner } from "@/content/types";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { cn } from "@/lib/cn";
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
  // A single partner gets a wide card (logo beside its description) instead of a grid tile.
  const single = partners.length === 1;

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
          <ul className={cn("mt-8 grid gap-4 sm:mt-16 lg:mt-20", single ? "lg:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-4")}>
            {partners.map((p, i) => {
              const category = l(p.category, locale);
              const description = l(p.description ?? null, locale);
              const logo = (
                <span className={cn("flex flex-1 items-center justify-center px-8 py-8 sm:py-10", single ? "min-h-36 sm:min-h-56 md:min-h-72" : "min-h-36 sm:min-h-48")}>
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
              );
              const text = (
                <span className={cn("block", single ? "flex flex-col justify-center p-5 sm:p-10" : "border-t border-ink-950/10 px-6 py-5")}>
                  <span className={cn("block font-semibold leading-snug text-ink-950", single && "t-display-sm")}>{p.name}</span>
                  {category && <span className={cn("block t-small text-stone-600", single ? "mt-2" : "mt-1")}>{category}</span>}
                  {description && (
                    <span className={cn("block t-small text-ink-950/70", single ? "mt-4 max-w-prose t-body sm:mt-6" : "mt-4")}>{description}</span>
                  )}
                  {single && p.url && (
                    <span className="mt-5 inline-flex items-center gap-2 t-nav text-ink-950 transition-colors group-hover:text-azure-700 sm:mt-8">
                      {p.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                      <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  )}
                </span>
              );
              const number = <span className="tabular">{String(i + 1).padStart(2, "0")}</span>;
              const card = single ? (
                <span className="grid flex-1 md:grid-cols-2">
                  <span className="relative flex border-b border-ink-950/10 md:border-b-0 md:border-r">
                    <span className="absolute left-6 top-5 t-label text-stone-500">{number}</span>
                    {logo}
                  </span>
                  {text}
                </span>
              ) : (
                <>
                  <span className="flex items-center justify-between px-6 pt-5 t-label text-stone-500">
                    {number}
                    {p.url && (
                      <ArrowUpRight
                        size={18}
                        className="text-ink-950/40 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-azure-700"
                      />
                    )}
                  </span>
                  {logo}
                  {text}
                </>
              );
              return (
                <li key={p.slug} className={cn(single && "lg:col-span-2")}>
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
                  className="group flex h-full flex-col justify-between border border-dashed border-ink-950/25 p-5 sm:min-h-72 sm:p-6 transition-colors duration-300 hover:border-azure-600 hover:bg-azure-500/[0.04]"
                >
                  <span
                    aria-hidden
                    className="grid size-11 place-items-center border border-ink-950/15 text-xl leading-none text-ink-950/60 transition-colors group-hover:border-azure-600 group-hover:text-azure-700"
                  >
                    +
                  </span>
                  <span className="mt-5 block sm:mt-10">
                    <span className="block t-display-sm">{s.inviteTitle}</span>
                    <span className="mt-3 block t-small text-ink-950/65">{s.inviteText}</span>
                  </span>
                  <span className="mt-5 inline-flex items-center gap-2 t-nav text-ink-950 transition-colors group-hover:text-azure-700 sm:mt-8">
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
