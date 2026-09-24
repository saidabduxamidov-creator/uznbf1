import Image from "next/image";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { brand } from "@/content/organization";
import type { MediaAsset } from "@/content/types";
import { Parallax } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { FlagRule } from "@/components/ui/FlagRule";
import { GlobeMotif } from "@/components/ui/Motifs";
import { href, routes } from "@/lib/paths";

const periodColor = ["text-azure-500", "text-crimson-500", "text-verdant-500"];

/**
 * Homepage hero. With a hero photograph (Admin → Sozlamalar) it becomes a
 * full-bleed photographic hero; without one it shows the official emblem as
 * a lit centrepiece. Animations are CSS-driven so the headline (LCP) paints
 * without waiting for hydration.
 */
export function Hero({ locale, t, photo }: { locale: Locale; t: Dictionary; photo: MediaAsset | null }) {
  const h = t.hero;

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
            <div
              className="absolute inset-0 animate-fade-in [animation-duration:2.4s]"
              style={{
                background:
                  "radial-gradient(45% 55% at 76% 42%, rgba(243,240,234,0.12), transparent 70%), radial-gradient(40% 45% at 92% 80%, rgba(25,167,203,0.10), transparent 70%), radial-gradient(35% 40% at 55% 100%, rgba(30,181,58,0.05), transparent 70%)",
              }}
            />
            <Parallax
              distance={60}
              className="absolute right-[-58vw] top-[8%] w-[125vw] sm:right-[-40vw] sm:w-[95vw] lg:right-[-10vw] lg:top-1/2 lg:w-[min(62vw,112vh)] lg:-translate-y-1/2"
            >
              <div className="relative animate-fade-in [animation-delay:300ms] [animation-duration:2.6s]">
                <GlobeMotif className="w-full text-bone-50 opacity-[0.10]" />
              </div>
            </Parallax>
          </>
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-950 to-transparent" />
      </div>

      {/* Official emblem centrepiece (desktop, no hero photo) */}
      {!photo && (
        <div
          aria-hidden
          className="pointer-events-none absolute right-[6vw] top-1/2 hidden -translate-y-[58%] animate-fade-in [animation-delay:450ms] [animation-duration:1.8s] lg:block xl:right-[9vw]"
        >
          <div className="relative size-[min(30vw,54vh)]">
            <span className="absolute -inset-[14%] rounded-full border border-bone-50/[0.07]" />
            <span className="absolute -inset-[30%] rounded-full border border-bone-50/[0.04]" />
            <span className="absolute -inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(243,240,234,0.16),transparent)] blur-2xl" />
            <Image
              src="/brand/uznbf-emblem.png"
              alt=""
              fill
              priority
              sizes="30vw"
              className="rounded-full shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)] ring-1 ring-bone-50/15"
            />
          </div>
        </div>
      )}

      {/* ---------- Content ---------- */}
      <div className="shell relative flex flex-1 flex-col pt-[118px] lg:pt-[150px]">
        <p className="flex items-center gap-3 t-label text-stone-300 animate-fade-up [animation-delay:100ms]">
          <span aria-hidden className="h-px w-8 bg-azure-500" />
          {h.eyebrow}
        </p>

        <div className="mt-auto pb-10 pt-16 lg:pb-14">
          <h1 className={photo ? "t-display-2xl" : "t-display-2xl lg:text-[length:min(9.2vw,10.5rem)]"}>
            {h.lines.map((line, i) => {
              const word = line.replace(/\.$/, "");
              return (
                <span key={i} className="block overflow-hidden pt-[0.12em] -mt-[0.12em] pb-[0.04em]">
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

        <div className="flex items-center justify-between gap-6 border-t border-bone-50/10 py-5 t-label text-stone-400 animate-fade-in [animation-delay:1s]">
          <span className="tabular">
            {t.common.established} {brand.established}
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
