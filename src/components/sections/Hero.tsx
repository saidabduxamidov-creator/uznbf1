import Image from "next/image";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { media } from "@/content/media";
import { organization } from "@/content/organization";
import { Parallax } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { FlagRule } from "@/components/ui/FlagRule";
import { GlobeMotif } from "@/components/ui/Motifs";
import { href, routes } from "@/lib/paths";

const periodColor = ["text-azure-500", "text-crimson-500", "text-verdant-500"];

/**
 * Homepage hero. Animations are CSS-driven so the headline (LCP element)
 * paints immediately without waiting for hydration.
 */
export function Hero({ locale, t }: { locale: Locale; t: Dictionary }) {
  const h = t.hero;
  const photo = media.hero;

  return (
    <section className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink-950 text-bone-50">
      {/* ---------- Visual layer ---------- */}
      <div aria-hidden className="absolute inset-0 -z-10">
        {photo ? (
          <>
            <Image
              src={photo.src}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover animate-fade-in"
              style={{ objectPosition: photo.focus ?? "60% 30%" }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/70 to-ink-950/10" />
          </>
        ) : (
          <>
            {/* Stage light */}
            <div
              className="absolute inset-0 animate-fade-in [animation-duration:2.4s]"
              style={{
                background:
                  "radial-gradient(55% 60% at 72% 8%, rgba(243,240,234,0.13), transparent 70%), radial-gradient(40% 45% at 92% 70%, rgba(25,167,203,0.10), transparent 70%), radial-gradient(35% 40% at 55% 95%, rgba(30,181,58,0.05), transparent 70%)",
              }}
            />
            <div
              className="absolute inset-0 opacity-70"
              style={{
                background:
                  "conic-gradient(from 188deg at 70% -12%, transparent 0deg, rgba(243,240,234,0.07) 8deg, transparent 20deg, transparent 330deg)",
              }}
            />
            {/* Emblem geometry: globe + eight-pointed star */}
            <Parallax
              distance={70}
              className="absolute right-[-58vw] top-[8%] w-[125vw] sm:right-[-40vw] sm:w-[95vw] lg:right-[-14vw] lg:top-1/2 lg:w-[min(64vw,118vh)] lg:-translate-y-1/2"
            >
              <div className="relative animate-fade-in [animation-delay:300ms] [animation-duration:2.6s]">
                <GlobeMotif className="w-full text-bone-50 opacity-[0.13]" />
                              </div>
            </Parallax>
          </>
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-950 to-transparent" />
      </div>

      {/* ---------- Content ---------- */}
      <div className="shell flex flex-1 flex-col pt-[118px] lg:pt-[150px]">
        <p className="flex items-center gap-3 t-label text-stone-300 animate-fade-up [animation-delay:100ms]">
          <span aria-hidden className="h-px w-8 bg-azure-500" />
          {h.eyebrow}
        </p>

        <div className="mt-auto pb-10 pt-16 lg:pb-14">
          <h1 className="t-display-2xl">
            {h.lines.map((line, i) => {
              const word = line.replace(/\.$/, "");
              return (
                <span key={i} className="block overflow-hidden pb-[0.04em]">
                  <span className="block animate-line-up" style={{ animationDelay: `${180 + i * 110}ms` }}>
                    {word}
                    <span className={periodColor[i]}>.</span>
                  </span>
                </span>
              );
            })}
          </h1>

          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-end">
            <p className="max-w-xl t-lede text-bone-100/80 animate-fade-up [animation-delay:650ms] lg:col-span-6 xl:col-span-5">
              {h.lede}
            </p>
            <div className="flex flex-col gap-3 animate-fade-up [animation-delay:800ms] xs:flex-row lg:col-span-6 lg:justify-end xl:col-span-7">
              <ButtonLink href={href(locale, routes.membershipApply)}>{h.ctaPrimary}</ButtonLink>
              <ButtonLink href={href(locale, routes.competitions)} variant="secondary" arrow={false}>
                {h.ctaSecondary}
              </ButtonLink>
            </div>
          </div>
        </div>

        {/* Base strip */}
        <div className="flex items-center justify-between gap-6 border-t border-bone-50/10 py-5 t-label text-stone-400 animate-fade-in [animation-delay:1s]">
          <span className="tabular">
            {t.common.established} {organization.established}
          </span>
          <FlagRule className="hidden w-32 sm:flex" />
          <a href="#federation" className="group flex items-center gap-3 transition-colors hover:text-bone-50">
            {h.scroll}
            <span aria-hidden className="relative block h-7 w-px overflow-hidden bg-bone-50/15">
              <span className="absolute inset-x-0 top-0 h-3 bg-bone-50 animate-drift" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
