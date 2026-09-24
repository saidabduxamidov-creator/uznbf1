import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { MediaAsset } from "@/content/types";
import Image from "next/image";
import { LineReveal, Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { GlobeMotif, Octagram } from "@/components/ui/Motifs";
import { href, routes } from "@/lib/paths";

export function FinalCta({ locale, t, photo }: { locale: Locale; t: Dictionary; photo: MediaAsset | null }) {
  const s = t.home.final;
  return (
    <section className="grain relative isolate overflow-hidden bg-ink-950 py-[clamp(6rem,14vw,13rem)]">
      <div aria-hidden className="absolute inset-0 -z-10">
        {photo ? (
          <>
            <Image src={photo.src} alt="" fill sizes="100vw" className="object-cover opacity-50" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/60 to-ink-950/40" />
          </>
        ) : (
          <>
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(50% 60% at 50% 110%, rgba(25,167,203,0.18), transparent 70%), radial-gradient(40% 50% at 50% -10%, rgba(243,240,234,0.08), transparent 70%)",
              }}
            />
            <GlobeMotif className="absolute left-1/2 top-[55%] w-[min(140vw,72rem)] -translate-x-1/2 text-bone-50 opacity-[0.06]" />
            <Octagram className="absolute left-1/2 top-[6%] w-16 -translate-x-1/2 text-bone-50 opacity-20" />
          </>
        )}
      </div>

      <div className="shell text-center">
        <LineReveal lines={s.title} className="mx-auto t-display-2xl" />
        <Reveal delay={0.2}>
          <ul className="mx-auto mt-12 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-2 t-display-sm text-bone-50/40">
            {s.roles.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <div className="mt-14 flex flex-col justify-center gap-3 xs:flex-row">
            <ButtonLink href={href(locale, routes.membershipApply)}>{s.ctaPrimary}</ButtonLink>
            <ButtonLink href={href(locale, routes.competitions)} variant="secondary" arrow={false}>
              {s.ctaSecondary}
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
